#!/usr/bin/env python3
"""Fetch one public source URL with robots, size and SSRF safeguards.

The tool is intentionally narrow: one GET request, no login, no JavaScript,
no captcha/paywall bypass, and no bulk crawling.
"""

from __future__ import annotations

import argparse
import hashlib
import ipaddress
import json
import re
import socket
import sys
from datetime import datetime, timezone
from html.parser import HTMLParser
from pathlib import Path
from urllib.error import HTTPError, URLError
from urllib.parse import unquote, urlparse
from urllib.request import HTTPRedirectHandler, Request, build_opener
from urllib.robotparser import RobotFileParser

DEFAULT_UA = "QuanTriTaiChinhContent/0.1 (+https://quantritaichinh.vn)"


def validate_public_url(url: str) -> None:
    parsed = urlparse(url)
    if parsed.scheme not in {"http", "https"} or not parsed.hostname:
        raise ValueError("URL phải là http/https và có tên miền")
    if parsed.username or parsed.password:
        raise ValueError("Không chấp nhận URL chứa thông tin đăng nhập")
    host = parsed.hostname
    try:
        infos = socket.getaddrinfo(host, parsed.port or (443 if parsed.scheme == "https" else 80), proto=socket.IPPROTO_TCP)
    except socket.gaierror as exc:
        raise ValueError(f"Không phân giải được tên miền {host}: {exc}") from exc
    for info in infos:
        ip = ipaddress.ip_address(info[4][0])
        if not ip.is_global and ip not in ipaddress.ip_network("198.18.0.0/15"):  # fake-IP DNS range used by some proxies
            raise ValueError(f"Từ chối địa chỉ không công khai: {host} -> {ip}")


class SafeRedirectHandler(HTTPRedirectHandler):
    def redirect_request(self, req, fp, code, msg, headers, newurl):  # noqa: ANN001
        validate_public_url(newurl)
        return super().redirect_request(req, fp, code, msg, headers, newurl)


def robots_allowed(url: str, user_agent: str, timeout: float) -> tuple[bool, str]:
    parsed = urlparse(url)
    robots_url = f"{parsed.scheme}://{parsed.netloc}/robots.txt"
    validate_public_url(robots_url)
    request = Request(robots_url, headers={"User-Agent": user_agent})
    opener = build_opener(SafeRedirectHandler())
    try:
        with opener.open(request, timeout=timeout) as response:
            status = response.status
            body = response.read(512_001)
            if len(body) > 512_000:
                return False, robots_url
    except HTTPError as exc:
        if exc.code in {404, 410}:
            return True, robots_url
        return False, robots_url
    except (URLError, TimeoutError):
        return False, robots_url
    if status >= 500:
        return False, robots_url
    parser = RobotFileParser()
    parser.set_url(robots_url)
    parser.parse(body.decode("utf-8", errors="replace").splitlines())
    return parser.can_fetch(user_agent, url), robots_url


class TextExtractor(HTMLParser):
    def __init__(self) -> None:
        super().__init__(convert_charrefs=True)
        self.title_parts: list[str] = []
        self.text_parts: list[str] = []
        self.description = ""
        self._in_title = False
        self._skip_depth = 0

    def handle_starttag(self, tag: str, attrs: list[tuple[str, str | None]]) -> None:
        attr = dict(attrs)
        if tag == "title":
            self._in_title = True
        if tag in {"script", "style", "noscript", "svg"}:
            self._skip_depth += 1
        if tag == "meta" and (attr.get("name") or "").lower() == "description":
            self.description = attr.get("content") or ""
        if tag in {"p", "div", "section", "article", "li", "tr", "h1", "h2", "h3", "h4", "br"}:
            self.text_parts.append("\n")

    def handle_endtag(self, tag: str) -> None:
        if tag == "title":
            self._in_title = False
        if tag in {"script", "style", "noscript", "svg"} and self._skip_depth:
            self._skip_depth -= 1

    def handle_data(self, data: str) -> None:
        text = data.strip()
        if not text or self._skip_depth:
            return
        if self._in_title:
            self.title_parts.append(text)
        self.text_parts.append(text)

    @property
    def title(self) -> str:
        return " ".join(self.title_parts).strip()

    @property
    def text(self) -> str:
        lines = [re.sub(r"\s+", " ", line).strip() for line in "".join(self.text_parts).splitlines()]
        return "\n".join(line for line in lines if line)


def safe_filename(url: str, content_type: str, digest: str) -> str:
    name = Path(unquote(urlparse(url).path)).name or "index"
    name = re.sub(r"[^A-Za-z0-9._-]+", "-", name).strip(".-") or "index"
    if "." not in name:
        ext = ".html" if "html" in content_type else ".txt" if content_type.startswith("text/") else ".bin"
        name += ext
    stem, dot, suffix = name.rpartition(".")
    return f"{stem}-{digest[:12]}.{suffix}" if dot else f"{name}-{digest[:12]}"


def decode_body(body: bytes, content_type: str) -> str:
    match = re.search(r"charset=([A-Za-z0-9._-]+)", content_type, re.I)
    charset = match.group(1) if match else "utf-8"
    try:
        return body.decode(charset)
    except (LookupError, UnicodeDecodeError):
        return body.decode("utf-8", errors="replace")


def fetch(url: str, output_dir: Path, max_bytes: int, timeout: float, user_agent: str) -> dict:
    validate_public_url(url)
    allowed, robots_url = robots_allowed(url, user_agent, timeout)
    if not allowed:
        raise PermissionError(f"robots.txt không cho phép hoặc không kiểm tra được: {robots_url}")

    request = Request(url, headers={"User-Agent": user_agent, "Accept": "text/html,application/pdf,text/plain;q=0.9,*/*;q=0.5"})
    opener = build_opener(SafeRedirectHandler())
    with opener.open(request, timeout=timeout) as response:
        final_url = response.geturl()
        validate_public_url(final_url)
        content_type = response.headers.get_content_type()
        body = response.read(max_bytes + 1)
        status = response.status
    if len(body) > max_bytes:
        raise ValueError(f"Nội dung vượt giới hạn {max_bytes} byte")

    digest = hashlib.sha256(body).hexdigest()
    output_dir.mkdir(parents=True, exist_ok=True)
    filename = safe_filename(final_url, content_type, digest)
    raw_path = output_dir / filename
    raw_path.write_bytes(body)

    title = ""
    description = ""
    text_path = None
    if content_type == "text/html":
        extractor = TextExtractor()
        extractor.feed(decode_body(body, content_type))
        title, description = extractor.title, extractor.description
        text_path = output_dir / f"{raw_path.stem}.txt"
        text_path.write_text(extractor.text + "\n", encoding="utf-8")
    elif content_type.startswith("text/"):
        text_path = output_dir / f"{raw_path.stem}.txt"
        text_path.write_text(decode_body(body, content_type), encoding="utf-8")

    metadata = {
        "requested_url": url,
        "final_url": final_url,
        "status": status,
        "content_type": content_type,
        "bytes": len(body),
        "sha256": digest,
        "fetched_at": datetime.now(timezone.utc).isoformat(),
        "robots_url": robots_url,
        "robots_allowed": True,
        "title": title,
        "description": description,
        "raw_file": str(raw_path),
        "text_file": str(text_path) if text_path else None,
    }
    metadata_path = output_dir / f"{raw_path.stem}.metadata.json"
    metadata_path.write_text(json.dumps(metadata, ensure_ascii=False, indent=2) + "\n", encoding="utf-8")
    metadata["metadata_file"] = str(metadata_path)
    return metadata


def main() -> int:
    parser = argparse.ArgumentParser(description="Tải một nguồn công khai và lưu siêu dữ liệu kiểm chứng")
    parser.add_argument("url")
    parser.add_argument("--output-dir", type=Path, default=Path("sources"))
    parser.add_argument("--max-bytes", type=int, default=5_000_000)
    parser.add_argument("--timeout", type=float, default=20.0)
    parser.add_argument("--user-agent", default=DEFAULT_UA)
    args = parser.parse_args()
    if args.max_bytes <= 0 or args.max_bytes > 25_000_000:
        parser.error("--max-bytes phải trong khoảng 1..25000000")
    try:
        result = fetch(args.url, args.output_dir, args.max_bytes, args.timeout, args.user_agent)
    except Exception as exc:  # CLI boundary: report one concise error.
        print(json.dumps({"ok": False, "error": str(exc)}, ensure_ascii=False), file=sys.stderr)
        return 1
    print(json.dumps({"ok": True, **result}, ensure_ascii=False, indent=2))
    return 0


if __name__ == "__main__":
    raise SystemExit(main())
