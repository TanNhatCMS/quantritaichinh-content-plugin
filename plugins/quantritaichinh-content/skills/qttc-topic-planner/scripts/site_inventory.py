#!/usr/bin/env python3
"""Build a bounded inventory of public pages on one website.

Designed for quantritaichinh.vn topic de-duplication. It follows same-host
HTML links only, honors robots.txt, waits between requests, and never logs in
or attempts to bypass access controls.
"""

from __future__ import annotations

import argparse
import csv
import ipaddress
import json
import re
import socket
import sys
import time
import heapq
import itertools
from html.parser import HTMLParser
from pathlib import Path
from urllib.error import HTTPError, URLError
from urllib.parse import parse_qsl, urlencode, urljoin, urlparse, urlunparse
from urllib.request import HTTPRedirectHandler, Request, build_opener
from urllib.robotparser import RobotFileParser

DEFAULT_UA = "QuanTriTaiChinhContent/0.1 (+https://quantritaichinh.vn)"
SKIP_EXTENSIONS = {".jpg", ".jpeg", ".png", ".gif", ".webp", ".svg", ".pdf", ".zip", ".rar", ".css", ".js", ".ico", ".mp4", ".mp3"}
SKIP_PATH_PARTS = ("/administrator", "/component/mailto", "/login", "/logout", "/register")


def validate_public_url(url: str) -> None:
    parsed = urlparse(url)
    if parsed.scheme not in {"http", "https"} or not parsed.hostname:
        raise ValueError("URL phải là http/https và có tên miền")
    if parsed.username or parsed.password:
        raise ValueError("Không chấp nhận URL chứa thông tin đăng nhập")
    host = parsed.hostname
    infos = socket.getaddrinfo(host, parsed.port or (443 if parsed.scheme == "https" else 80), proto=socket.IPPROTO_TCP)
    for info in infos:
        ip = ipaddress.ip_address(info[4][0])
        if not ip.is_global and ip not in ipaddress.ip_network("198.18.0.0/15"):  # fake-IP DNS range used by some proxies
            raise ValueError(f"Từ chối địa chỉ không công khai: {host} -> {ip}")


class SafeRedirectHandler(HTTPRedirectHandler):
    def redirect_request(self, req, fp, code, msg, headers, newurl):  # noqa: ANN001
        validate_public_url(newurl)
        return super().redirect_request(req, fp, code, msg, headers, newurl)


def normalized_host(host: str | None) -> str:
    return (host or "").lower().removeprefix("www.")


def normalize_url(url: str) -> str:
    parsed = urlparse(url)
    query = urlencode([(k, v) for k, v in parse_qsl(parsed.query, keep_blank_values=True) if k.lower() not in {"utm_source", "utm_medium", "utm_campaign", "fbclid", "gclid"}])
    path = re.sub(r"/{2,}", "/", parsed.path or "/")
    return urlunparse((parsed.scheme.lower(), parsed.netloc.lower(), path, "", query, ""))


def should_skip(url: str, root_host: str) -> bool:
    parsed = urlparse(url)
    if normalized_host(parsed.hostname) != root_host:
        return True
    if Path(parsed.path.lower()).suffix in SKIP_EXTENSIONS:
        return True
    return any(part in parsed.path.lower() for part in SKIP_PATH_PARTS)


class PageParser(HTMLParser):
    def __init__(self) -> None:
        super().__init__(convert_charrefs=True)
        self.links: list[tuple[str, str]] = []
        self._current_href: str | None = None
        self._current_link_parts: list[str] = []
        self._h1_done = False
        self.title_parts: list[str] = []
        self.h1_parts: list[str] = []
        self.text_parts: list[str] = []
        self._in_title = False
        self._in_h1 = False
        self._skip_depth = 0

    def handle_starttag(self, tag: str, attrs: list[tuple[str, str | None]]) -> None:
        attr = dict(attrs)
        if tag == "a" and attr.get("href"):
            self._current_href = attr["href"]
            self._current_link_parts = []
        if tag == "title":
            self._in_title = True
        if tag == "h1" and not self._h1_done:
            self._in_h1 = True
        if tag in {"script", "style", "noscript", "svg"}:
            self._skip_depth += 1

    def handle_endtag(self, tag: str) -> None:
        if tag == "a" and self._current_href:
            self.links.append((self._current_href, " ".join(self._current_link_parts).strip()))
            self._current_href = None
            self._current_link_parts = []
        if tag == "title":
            self._in_title = False
        if tag == "h1" and self._in_h1:
            self._in_h1 = False
            self._h1_done = True
        if tag in {"script", "style", "noscript", "svg"} and self._skip_depth:
            self._skip_depth -= 1

    def handle_data(self, data: str) -> None:
        text = re.sub(r"\s+", " ", data).strip()
        if not text or self._skip_depth:
            return
        if self._in_title:
            self.title_parts.append(text)
        if self._in_h1:
            self.h1_parts.append(text)
        if self._current_href:
            self._current_link_parts.append(text)
        if len(" ".join(self.text_parts)) < 20_000:
            self.text_parts.append(text)

    @property
    def title(self) -> str:
        return " ".join(self.title_parts).strip()

    @property
    def h1(self) -> str:
        return " ".join(self.h1_parts).strip()

    @property
    def date_text(self) -> str:
        text = " ".join(self.text_parts)
        match = re.search(r"\b\d{1,2}/\d{1,2}/\d{4}\b", text)
        if match:
            return match.group(0)
        match = re.search(r"\b\d{1,2}\s+Tháng\s+\d{1,2}\s+\d{4}\b", text, re.I)
        return match.group(0) if match else ""


class RobotsCache:
    def __init__(self, user_agent: str, timeout: float) -> None:
        self.user_agent = user_agent
        self.timeout = timeout
        self.cache: dict[str, RobotFileParser | None] = {}

    def allowed(self, url: str) -> bool:
        parsed = urlparse(url)
        origin = f"{parsed.scheme}://{parsed.netloc}"
        if origin not in self.cache:
            robots_url = origin + "/robots.txt"
            parser: RobotFileParser | None = RobotFileParser()
            parser.set_url(robots_url)
            try:
                validate_public_url(robots_url)
                request = Request(robots_url, headers={"User-Agent": self.user_agent})
                with build_opener(SafeRedirectHandler()).open(request, timeout=self.timeout) as response:
                    body = response.read(512_001)
                if len(body) > 512_000:
                    parser = None
                else:
                    parser.parse(body.decode("utf-8", errors="replace").splitlines())
            except HTTPError as exc:
                if exc.code not in {404, 410}:
                    parser = None
                else:
                    parser.parse([])
            except Exception:
                parser = None
            self.cache[origin] = parser
        parser = self.cache[origin]
        return bool(parser and parser.can_fetch(self.user_agent, url))


def is_article_likely(url: str) -> bool:
    path = urlparse(url).path.lower()
    return bool(path.endswith(".html") and re.search(r"/\d+-", path))


def crawl(start_url: str, max_pages: int, max_depth: int, delay: float, timeout: float, user_agent: str) -> list[dict]:
    validate_public_url(start_url)
    root_host = normalized_host(urlparse(start_url).hostname)
    robots = RobotsCache(user_agent, timeout)
    opener = build_opener(SafeRedirectHandler())
    counter = itertools.count()
    queue: list[tuple[int, int, int, str, str, str]] = []
    heapq.heappush(queue, (0, 0, next(counter), normalize_url(start_url), "", ""))
    seen = {normalize_url(start_url)}
    rows: list[dict] = []

    while queue and len(rows) < max_pages:
        _, depth, _, url, source_url, link_text = heapq.heappop(queue)
        if should_skip(url, root_host) or not robots.allowed(url):
            continue
        if rows:
            time.sleep(delay)
        request = Request(url, headers={"User-Agent": user_agent, "Accept": "text/html;q=0.9,*/*;q=0.5"})
        try:
            with opener.open(request, timeout=timeout) as response:
                final_url = normalize_url(response.geturl())
                validate_public_url(final_url)
                content_type = response.headers.get_content_type()
                body = response.read(2_000_001)
                status = response.status
        except Exception as exc:
            rows.append({"url": url, "title": "", "h1": "", "date_text": "", "depth": depth, "source_url": source_url, "link_text": link_text, "is_article_likely": is_article_likely(url), "status": "", "content_type": "", "error": str(exc)})
            continue
        if len(body) > 2_000_000 or content_type != "text/html":
            rows.append({"url": final_url, "title": "", "h1": "", "date_text": "", "depth": depth, "source_url": source_url, "link_text": link_text, "is_article_likely": is_article_likely(final_url), "status": status, "content_type": content_type, "error": "Bỏ qua nội dung không phải HTML hoặc quá lớn"})
            continue

        parser = PageParser()
        parser.feed(body.decode("utf-8", errors="replace"))
        rows.append({"url": final_url, "title": parser.title, "h1": parser.h1, "date_text": parser.date_text, "depth": depth, "source_url": source_url, "link_text": link_text, "is_article_likely": is_article_likely(final_url), "status": status, "content_type": content_type, "error": ""})

        if depth >= max_depth:
            continue
        for href, anchor_text in parser.links:
            candidate = normalize_url(urljoin(final_url, href))
            if candidate in seen or should_skip(candidate, root_host):
                continue
            seen.add(candidate)
            priority = 0 if is_article_likely(candidate) else 1
            heapq.heappush(queue, (priority, depth + 1, next(counter), candidate, final_url, anchor_text))
    return rows


def main() -> int:
    parser = argparse.ArgumentParser(description="Cào danh mục trang công khai trong giới hạn để kiểm tra trùng chủ đề")
    parser.add_argument("--start-url", default="https://quantritaichinh.vn")
    parser.add_argument("--max-pages", type=int, default=80)
    parser.add_argument("--max-depth", type=int, default=3)
    parser.add_argument("--delay", type=float, default=1.0)
    parser.add_argument("--timeout", type=float, default=20.0)
    parser.add_argument("--user-agent", default=DEFAULT_UA)
    parser.add_argument("--output", type=Path, default=Path("inventory.csv"))
    args = parser.parse_args()
    if not 1 <= args.max_pages <= 1000:
        parser.error("--max-pages phải trong khoảng 1..1000")
    if not 0 <= args.max_depth <= 6:
        parser.error("--max-depth phải trong khoảng 0..6")
    if args.delay < 0.2:
        parser.error("--delay tối thiểu 0.2 giây để tránh gây tải cho trang nguồn")

    try:
        rows = crawl(args.start_url, args.max_pages, args.max_depth, args.delay, args.timeout, args.user_agent)
    except Exception as exc:
        print(json.dumps({"ok": False, "error": str(exc)}, ensure_ascii=False), file=sys.stderr)
        return 1

    args.output.parent.mkdir(parents=True, exist_ok=True)
    if args.output.suffix.lower() == ".json":
        args.output.write_text(json.dumps(rows, ensure_ascii=False, indent=2) + "\n", encoding="utf-8")
    else:
        fields = ["url", "title", "h1", "date_text", "depth", "source_url", "link_text", "is_article_likely", "status", "content_type", "error"]
        with args.output.open("w", newline="", encoding="utf-8") as handle:
            writer = csv.DictWriter(handle, fieldnames=fields)
            writer.writeheader()
            writer.writerows(rows)
    print(json.dumps({"ok": True, "pages": len(rows), "articles_likely": sum(1 for r in rows if r["is_article_likely"]), "output": str(args.output)}, ensure_ascii=False))
    return 0


if __name__ == "__main__":
    raise SystemExit(main())
