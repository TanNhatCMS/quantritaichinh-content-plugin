#!/usr/bin/env node
// Build a bounded inventory of public pages on one website.
// Designed for quantritaichinh.vn topic de-duplication. It follows same-host
// HTML links only, honors robots.txt, waits between requests, and never logs in
// or attempts to bypass access controls.
import { lookup } from "node:dns/promises";
import { mkdirSync, writeFileSync } from "node:fs";
import { dirname, extname } from "node:path";

const DEFAULT_UA = "QuanTriTaiChinhContent/0.1 (+https://quantritaichinh.vn)";
const SKIP_EXTENSIONS = new Set([".jpg", ".jpeg", ".png", ".gif", ".webp", ".svg", ".pdf", ".zip", ".rar", ".css", ".js", ".ico", ".mp4", ".mp3"]);
const SKIP_PATH_PARTS = ["/administrator", "/component/mailto", "/login", "/logout", "/register"];

function ipv4ToInt(ip) {
  return ip.split(".").reduce((acc, part) => ((acc << 8) | Number(part)) >>> 0, 0);
}
function inV4(ip, base, bits) {
  const mask = bits === 0 ? 0 : (0xffffffff << (32 - bits)) >>> 0;
  return (ipv4ToInt(ip) & mask) === (ipv4ToInt(base) & mask);
}
function isGlobalIp(ip) {
  if (ip.includes(":")) {
    const lower = ip.toLowerCase();
    if (lower.startsWith("::ffff:")) return isGlobalIp(lower.slice(7));
    if (lower === "::" || lower === "::1") return false;
    const first = parseInt(lower.split(":")[0] || "0", 16);
    if ((first & 0xfe00) === 0xfc00) return false;
    if ((first & 0xffc0) === 0xfe80) return false;
    if ((first & 0xff00) === 0xff00) return false;
    if (lower.startsWith("2001:db8:") || lower.startsWith("2001:2:")) return false;
    if (lower.startsWith("2001:10:") || lower.startsWith("2001:20:")) return false;
    if (lower.startsWith("64:ff9b:1:") || lower.startsWith("5f00:")) return false;
    return (first & 0xe000) === 0x2000;
  }
  const nonGlobal = [
    ["0.0.0.0", 8], ["10.0.0.0", 8], ["100.64.0.0", 10], ["127.0.0.0", 8],
    ["169.254.0.0", 16], ["172.16.0.0", 12], ["192.0.0.0", 29], ["192.0.0.170", 31],
    ["192.0.2.0", 24], ["192.168.0.0", 16], ["198.51.100.0", 24],
    ["203.0.113.0", 24], ["224.0.0.0", 4], ["240.0.0.0", 4],
  ];
  return !nonGlobal.some(([base, bits]) => inV4(ip, base, bits));
}

async function validatePublicUrl(url) {
  let parsed;
  try { parsed = new URL(url); } catch { throw new Error("URL phải là http/https và có tên miền"); }
  if (!["http:", "https:"].includes(parsed.protocol) || !parsed.hostname) {
    throw new Error("URL phải là http/https và có tên miền");
  }
  if (parsed.username || parsed.password) {
    throw new Error("Không chấp nhận URL chứa thông tin đăng nhập");
  }
  const host = parsed.hostname.replace(/^\[|\]$/g, "");
  const infos = await lookup(host, { all: true, verbatim: true });
  for (const info of infos) {
    const ip = info.address;
    const fakeIp = !ip.includes(":") && inV4(ip, "198.18.0.0", 15); // fake-IP DNS range used by some proxies
    if (!isGlobalIp(ip) && !fakeIp) {
      throw new Error(`Từ chối địa chỉ không công khai: ${host} -> ${ip}`);
    }
  }
}

async function readLimited(response, limit) {
  const chunks = [];
  let total = 0;
  for await (const chunk of response.body) {
    total += chunk.length;
    if (total > limit) {
      chunks.push(chunk.subarray(0, chunk.length - (total - limit)));
      await response.body.cancel().catch(() => {});
      break;
    }
    chunks.push(chunk);
  }
  return Buffer.concat(chunks);
}

async function safeFetch(url, { headers, timeout }) {
  let current = url;
  for (let redirects = 0; ; redirects++) {
    await validatePublicUrl(current);
    const response = await fetch(current, {
      headers, redirect: "manual", signal: AbortSignal.timeout(timeout * 1000),
    });
    if ([301, 302, 303, 307, 308].includes(response.status) && response.headers.get("location")) {
      if (redirects >= 10) throw new Error("HTTP Error 302: The HTTP server returned a redirect error that would lead to an infinite loop.");
      const next = new URL(response.headers.get("location"), current).href;
      await response.body?.cancel().catch(() => {});
      await validatePublicUrl(next);
      current = next;
      continue;
    }
    return { response, finalUrl: current };
  }
}

function normalizedHost(host) {
  return (host ?? "").toLowerCase().replace(/^www\./, "");
}

function normalizeUrl(url) {
  const parsed = new URL(url);
  const params = new URLSearchParams();
  for (const [k, v] of parsed.searchParams) {
    if (!["utm_source", "utm_medium", "utm_campaign", "fbclid", "gclid"].includes(k.toLowerCase())) {
      params.append(k, v);
    }
  }
  const path = (parsed.pathname || "/").replace(/\/{2,}/g, "/");
  const query = params.toString();
  return `${parsed.protocol.toLowerCase()}//${parsed.host.toLowerCase()}${path}${query ? `?${query}` : ""}`;
}

function shouldSkip(url, rootHost) {
  const parsed = new URL(url);
  if (normalizedHost(parsed.hostname) !== rootHost) return true;
  if (SKIP_EXTENSIONS.has(extname(parsed.pathname.toLowerCase()))) return true;
  return SKIP_PATH_PARTS.some((part) => parsed.pathname.toLowerCase().includes(part));
}

const NAMED_ENTITIES = {"AElig": "Æ", "Aacute": "Á", "Acirc": "Â", "Agrave": "À", "Alpha": "Α", "Aring": "Å", "Atilde": "Ã", "Auml": "Ä", "Beta": "Β", "Ccedil": "Ç", "Chi": "Χ", "Dagger": "‡", "Delta": "Δ", "ETH": "Ð", "Eacute": "É", "Ecirc": "Ê", "Egrave": "È", "Epsilon": "Ε", "Eta": "Η", "Euml": "Ë", "Gamma": "Γ", "Iacute": "Í", "Icirc": "Î", "Igrave": "Ì", "Iota": "Ι", "Iuml": "Ï", "Kappa": "Κ", "Lambda": "Λ", "Mu": "Μ", "Ntilde": "Ñ", "Nu": "Ν", "OElig": "Œ", "Oacute": "Ó", "Ocirc": "Ô", "Ograve": "Ò", "Omega": "Ω", "Omicron": "Ο", "Oslash": "Ø", "Otilde": "Õ", "Ouml": "Ö", "Phi": "Φ", "Pi": "Π", "Prime": "″", "Psi": "Ψ", "Rho": "Ρ", "Scaron": "Š", "Sigma": "Σ", "THORN": "Þ", "Tau": "Τ", "Theta": "Θ", "Uacute": "Ú", "Ucirc": "Û", "Ugrave": "Ù", "Upsilon": "Υ", "Uuml": "Ü", "Xi": "Ξ", "Yacute": "Ý", "Yuml": "Ÿ", "Zeta": "Ζ", "aacute": "á", "acirc": "â", "acute": "´", "aelig": "æ", "agrave": "à", "alefsym": "ℵ", "alpha": "α", "amp": "&", "and": "∧", "ang": "∠", "aring": "å", "asymp": "≈", "atilde": "ã", "auml": "ä", "bdquo": "„", "beta": "β", "brvbar": "¦", "bull": "•", "cap": "∩", "ccedil": "ç", "cedil": "¸", "cent": "¢", "chi": "χ", "circ": "ˆ", "clubs": "♣", "cong": "≅", "copy": "©", "crarr": "↵", "cup": "∪", "curren": "¤", "dArr": "⇓", "dagger": "†", "darr": "↓", "deg": "°", "delta": "δ", "diams": "♦", "divide": "÷", "eacute": "é", "ecirc": "ê", "egrave": "è", "empty": "∅", "emsp": " ", "ensp": " ", "epsilon": "ε", "equiv": "≡", "eta": "η", "eth": "ð", "euml": "ë", "euro": "€", "exist": "∃", "fnof": "ƒ", "forall": "∀", "frac12": "½", "frac14": "¼", "frac34": "¾", "frasl": "⁄", "gamma": "γ", "ge": "≥", "gt": ">", "hArr": "⇔", "harr": "↔", "hearts": "♥", "hellip": "…", "iacute": "í", "icirc": "î", "iexcl": "¡", "igrave": "ì", "image": "ℑ", "infin": "∞", "int": "∫", "iota": "ι", "iquest": "¿", "isin": "∈", "iuml": "ï", "kappa": "κ", "lArr": "⇐", "lambda": "λ", "lang": "〈", "laquo": "«", "larr": "←", "lceil": "⌈", "ldquo": "“", "le": "≤", "lfloor": "⌊", "lowast": "∗", "loz": "◊", "lrm": "‎", "lsaquo": "‹", "lsquo": "‘", "lt": "<", "macr": "¯", "mdash": "—", "micro": "µ", "middot": "·", "minus": "−", "mu": "μ", "nabla": "∇", "nbsp": " ", "ndash": "–", "ne": "≠", "ni": "∋", "not": "¬", "notin": "∉", "nsub": "⊄", "ntilde": "ñ", "nu": "ν", "oacute": "ó", "ocirc": "ô", "oelig": "œ", "ograve": "ò", "oline": "‾", "omega": "ω", "omicron": "ο", "oplus": "⊕", "or": "∨", "ordf": "ª", "ordm": "º", "oslash": "ø", "otilde": "õ", "otimes": "⊗", "ouml": "ö", "para": "¶", "part": "∂", "permil": "‰", "perp": "⊥", "phi": "φ", "pi": "π", "piv": "ϖ", "plusmn": "±", "pound": "£", "prime": "′", "prod": "∏", "prop": "∝", "psi": "ψ", "quot": "\"", "rArr": "⇒", "radic": "√", "rang": "〉", "raquo": "»", "rarr": "→", "rceil": "⌉", "rdquo": "”", "real": "ℜ", "reg": "®", "rfloor": "⌋", "rho": "ρ", "rlm": "‏", "rsaquo": "›", "rsquo": "’", "sbquo": "‚", "scaron": "š", "sdot": "⋅", "sect": "§", "shy": "­", "sigma": "σ", "sigmaf": "ς", "sim": "∼", "spades": "♠", "sub": "⊂", "sube": "⊆", "sum": "∑", "sup": "⊃", "sup1": "¹", "sup2": "²", "sup3": "³", "supe": "⊇", "szlig": "ß", "tau": "τ", "there4": "∴", "theta": "θ", "thetasym": "ϑ", "thinsp": " ", "thorn": "þ", "tilde": "˜", "times": "×", "trade": "™", "uArr": "⇑", "uacute": "ú", "uarr": "↑", "ucirc": "û", "ugrave": "ù", "uml": "¨", "upsih": "ϒ", "upsilon": "υ", "uuml": "ü", "weierp": "℘", "xi": "ξ", "yacute": "ý", "yen": "¥", "yuml": "ÿ", "zeta": "ζ", "zwj": "‍", "zwnj": "‌"};
function decodeEntities(text) {
  return text.replace(/&(#x[0-9a-fA-F]+|#\d+|[a-zA-Z][a-zA-Z0-9]+);/g, (whole, entity) => {
    if (entity.startsWith("#x") || entity.startsWith("#X")) return String.fromCodePoint(parseInt(entity.slice(2), 16));
    if (entity.startsWith("#")) return String.fromCodePoint(parseInt(entity.slice(1), 10));
    return NAMED_ENTITIES[entity.toLowerCase()] ?? whole;
  });
}

function parseAttrs(attrText) {
  const attrs = {};
  for (const m of attrText.matchAll(/([a-zA-Z-]+)(?:\s*=\s*(?:"([^"]*)"|'([^']*)'|([^\s>]+)))?/g)) {
    attrs[m[1].toLowerCase()] = decodeEntities(m[2] ?? m[3] ?? m[4] ?? "");
  }
  return attrs;
}

class PageParser {
  constructor() {
    this.links = [];
    this.currentHref = null;
    this.currentLinkParts = [];
    this.h1Done = false;
    this.titleParts = [];
    this.h1Parts = [];
    this.textParts = [];
    this.inTitle = false;
    this.inH1 = false;
    this.skipDepth = 0;
  }
  feed(html) {
    const tokenRe = /<!--[\s\S]*?-->|<![^>]*>|<(\/?)([a-zA-Z][a-zA-Z0-9-]*)((?:\s+[^<>]*?)?)(\/?)>|([^<]+)/g;
    for (const m of html.matchAll(tokenRe)) {
      if (m[5] !== undefined) { this.handleData(decodeEntities(m[5])); continue; }
      if (m[2] === undefined) continue; // HTML comment
      const tag = m[2].toLowerCase();
      if (m[1] === "/") this.handleEndTag(tag);
      else this.handleStartTag(tag, parseAttrs(m[3] ?? ""));
    }
  }
  handleStartTag(tag, attr) {
    if (tag === "a" && attr.href) {
      this.currentHref = attr.href;
      this.currentLinkParts = [];
    }
    if (tag === "title") this.inTitle = true;
    if (tag === "h1" && !this.h1Done) this.inH1 = true;
    if (["script", "style", "noscript", "svg"].includes(tag)) this.skipDepth += 1;
  }
  handleEndTag(tag) {
    if (tag === "a" && this.currentHref) {
      this.links.push([this.currentHref, this.currentLinkParts.join(" ").trim()]);
      this.currentHref = null;
      this.currentLinkParts = [];
    }
    if (tag === "title") this.inTitle = false;
    if (tag === "h1" && this.inH1) {
      this.inH1 = false;
      this.h1Done = true;
    }
    if (["script", "style", "noscript", "svg"].includes(tag) && this.skipDepth) this.skipDepth -= 1;
  }
  handleData(data) {
    const text = data.replace(/\s+/g, " ").trim();
    if (!text || this.skipDepth) return;
    if (this.inTitle) this.titleParts.push(text);
    if (this.inH1) this.h1Parts.push(text);
    if (this.currentHref) this.currentLinkParts.push(text);
    if (this.textParts.join(" ").length < 20_000) this.textParts.push(text);
  }
  get title() { return this.titleParts.join(" ").trim(); }
  get h1() { return this.h1Parts.join(" ").trim(); }
  get dateText() {
    const text = this.textParts.join(" ");
    let match = text.match(/\b\d{1,2}\/\d{1,2}\/\d{4}\b/);
    if (match) return match[0];
    match = text.match(/\b\d{1,2}\s+Tháng\s+\d{1,2}\s+\d{4}\b/i);
    return match ? match[0] : "";
  }
}

function parseRobots(body) {
  const groups = [];
  let current = null;
  for (const rawLine of body.split(/\r?\n/)) {
    const line = rawLine.replace(/#.*$/, "").trim();
    if (!line) continue;
    const idx = line.indexOf(":");
    if (idx < 0) continue;
    const field = line.slice(0, idx).trim().toLowerCase();
    const value = line.slice(idx + 1).trim();
    if (field === "user-agent") {
      if (!current || current.rules.length) { current = { agents: [], rules: [] }; groups.push(current); }
      current.agents.push(value.toLowerCase());
    } else if (current && (field === "allow" || field === "disallow")) {
      current.rules.push({ allow: field === "allow", path: value });
    }
  }
  return groups;
}

function robotsCanFetch(groups, userAgent, url) {
  const ua = userAgent.toLowerCase();
  let best = null;
  for (const group of groups) {
    for (const agent of group.agents) {
      if (agent === "*" || ua.includes(agent)) {
        const specificity = agent === "*" ? 0 : agent.length;
        if (!best || specificity > best.specificity) best = { specificity, rules: group.rules };
      }
    }
  }
  if (!best) return true;
  const parsed = new URL(url);
  const target = parsed.pathname + (parsed.search || "");
  let decision = null;
  for (const rule of best.rules) {
    if (!rule.path) continue;
    let pattern = rule.path;
    const anchored = pattern.endsWith("$");
    if (anchored) pattern = pattern.slice(0, -1);
    const regex = new RegExp("^" + pattern.split("*").map((s) => s.replace(/[.*+?^${}()|[\]\\]/g, "\\$&")).join(".*") + (anchored ? "$" : ""));
    if (regex.test(target)) {
      const length = rule.path.length;
      if (!decision || length > decision.length || (length === decision.length && rule.allow)) {
        decision = { length, allow: rule.allow };
      }
    }
  }
  return decision ? decision.allow : true;
}

class RobotsCache {
  constructor(userAgent, timeout) {
    this.userAgent = userAgent;
    this.timeout = timeout;
    this.cache = new Map();
  }
  async allowed(url) {
    const parsed = new URL(url);
    const origin = `${parsed.protocol}//${parsed.host}`;
    if (!this.cache.has(origin)) {
      const robotsUrl = origin + "/robots.txt";
      let groups = null;
      try {
        await validatePublicUrl(robotsUrl);
        const { response } = await safeFetch(robotsUrl, {
          headers: { "User-Agent": this.userAgent }, timeout: this.timeout,
        });
        if (response.status === 404 || response.status === 410) {
          groups = [];
        } else if (response.status >= 400) {
          groups = null;
        } else {
          const body = await readLimited(response, 512_001);
          groups = body.length > 512_000 ? null : parseRobots(body.toString("utf-8"));
        }
      } catch {
        groups = null;
      }
      this.cache.set(origin, groups);
    }
    const groups = this.cache.get(origin);
    return Boolean(groups && robotsCanFetch(groups, this.userAgent, url));
  }
}

function isArticleLikely(url) {
  const path = new URL(url).pathname.toLowerCase();
  return path.endsWith(".html") && /\/\d+-/.test(path);
}

const sleep = (seconds) => new Promise((resolve) => setTimeout(resolve, seconds * 1000));

async function crawl(startUrl, maxPages, maxDepth, delay, timeout, userAgent) {
  await validatePublicUrl(startUrl);
  const rootHost = normalizedHost(new URL(startUrl).hostname);
  const robots = new RobotsCache(userAgent, timeout);
  let counter = 0;
  const queue = [];
  const push = (item) => {
    queue.push(item);
    queue.sort((a, b) => a[0] - b[0] || a[1] - b[1] || a[2] - b[2]);
  };
  push([0, 0, counter++, normalizeUrl(startUrl), "", ""]);
  const seen = new Set([normalizeUrl(startUrl)]);
  const rows = [];

  while (queue.length && rows.length < maxPages) {
    const [, depth, , url, sourceUrl, linkText] = queue.shift();
    if (shouldSkip(url, rootHost) || !(await robots.allowed(url))) continue;
    if (rows.length) await sleep(delay);
    let finalUrl, contentType, body, status;
    try {
      const result = await safeFetch(url, {
        headers: { "User-Agent": userAgent, Accept: "text/html;q=0.9,*/*;q=0.5" }, timeout,
      });
      finalUrl = normalizeUrl(result.finalUrl);
      await validatePublicUrl(finalUrl);
      status = result.response.status;
      if (status >= 400) throw new Error(`HTTP Error ${status}: ${result.response.statusText}`);
      contentType = (result.response.headers.get("content-type") ?? "text/plain")
        .split(";")[0].trim().toLowerCase() || "text/plain";
      body = await readLimited(result.response, 2_000_001);
    } catch (exc) {
      rows.push({ url, title: "", h1: "", date_text: "", depth, source_url: sourceUrl, link_text: linkText, is_article_likely: isArticleLikely(url), status: "", content_type: "", error: exc.message });
      continue;
    }
    if (body.length > 2_000_000 || contentType !== "text/html") {
      rows.push({ url: finalUrl, title: "", h1: "", date_text: "", depth, source_url: sourceUrl, link_text: linkText, is_article_likely: isArticleLikely(finalUrl), status, content_type: contentType, error: "Bỏ qua nội dung không phải HTML hoặc quá lớn" });
      continue;
    }

    const parser = new PageParser();
    parser.feed(body.toString("utf-8"));
    rows.push({ url: finalUrl, title: parser.title, h1: parser.h1, date_text: parser.dateText, depth, source_url: sourceUrl, link_text: linkText, is_article_likely: isArticleLikely(finalUrl), status, content_type: contentType, error: "" });

    if (depth >= maxDepth) continue;
    for (const [href, anchorText] of parser.links) {
      let candidate;
      try { candidate = normalizeUrl(new URL(href, finalUrl).href); } catch { continue; }
      if (seen.has(candidate) || shouldSkip(candidate, rootHost)) continue;
      seen.add(candidate);
      const priority = isArticleLikely(candidate) ? 0 : 1;
      push([priority, depth + 1, counter++, candidate, finalUrl, anchorText]);
    }
  }
  return rows;
}

function csvEscape(value) {
  const text = typeof value === "boolean" ? (value ? "True" : "False") : String(value ?? "");
  return /[",\r\n]/.test(text) ? `"${text.replace(/"/g, '""')}"` : text;
}

const HELP = `usage: site_inventory.mjs [-h] [--start-url START_URL] [--max-pages MAX_PAGES]
                          [--max-depth MAX_DEPTH] [--delay DELAY]
                          [--timeout TIMEOUT] [--user-agent USER_AGENT]
                          [--output OUTPUT]

Cào danh mục trang công khai trong giới hạn để kiểm tra trùng chủ đề

options:
  -h, --help            show this help message and exit
  --start-url START_URL
  --max-pages MAX_PAGES
  --max-depth MAX_DEPTH
  --delay DELAY
  --timeout TIMEOUT
  --user-agent USER_AGENT
  --output OUTPUT`;

async function main(argv) {
  if (argv.includes("-h") || argv.includes("--help")) { console.log(HELP); return 0; }
  const opts = {
    startUrl: "https://quantritaichinh.vn", maxPages: 80, maxDepth: 3,
    delay: 1.0, timeout: 20.0, userAgent: DEFAULT_UA, output: "inventory.csv",
  };
  const flags = {
    "--start-url": ["startUrl", String], "--max-pages": ["maxPages", Number],
    "--max-depth": ["maxDepth", Number], "--delay": ["delay", Number],
    "--timeout": ["timeout", Number], "--user-agent": ["userAgent", String],
    "--output": ["output", String],
  };
  for (let i = 0; i < argv.length; i++) {
    let arg = argv[i];
    let inlineValue = null;
    if (arg.startsWith("--") && arg.includes("=")) {
      const idx = arg.indexOf("=");
      inlineValue = arg.slice(idx + 1);
      arg = arg.slice(0, idx);
    }
    if (!(arg in flags)) {
      console.error(`site_inventory.mjs: error: unrecognized arguments: ${argv[i]}`);
      return 2;
    }
    const value = inlineValue ?? argv[++i];
    if (value === undefined) {
      console.error(`site_inventory.mjs: error: argument ${arg}: expected one argument`);
      return 2;
    }
    const [key, convert] = flags[arg];
    opts[key] = convert(value);
  }
  const usageError = (message) => {
    console.error(`usage: site_inventory.mjs [-h] [--start-url START_URL] [--max-pages MAX_PAGES] [--max-depth MAX_DEPTH] [--delay DELAY] [--timeout TIMEOUT] [--user-agent USER_AGENT] [--output OUTPUT]\nsite_inventory.mjs: error: ${message}`);
    return 2;
  };
  if (!Number.isInteger(opts.maxPages) || opts.maxPages < 1 || opts.maxPages > 1000) {
    return usageError("--max-pages phải trong khoảng 1..1000");
  }
  if (!Number.isInteger(opts.maxDepth) || opts.maxDepth < 0 || opts.maxDepth > 6) {
    return usageError("--max-depth phải trong khoảng 0..6");
  }
  if (!(opts.delay >= 0.2)) {
    return usageError("--delay tối thiểu 0.2 giây để tránh gây tải cho trang nguồn");
  }

  let rows;
  try {
    rows = await crawl(opts.startUrl, opts.maxPages, opts.maxDepth, opts.delay, opts.timeout, opts.userAgent);
  } catch (exc) {
    console.error(JSON.stringify({ ok: false, error: exc.message }));
    return 1;
  }

  mkdirSync(dirname(opts.output) || ".", { recursive: true });
  if (opts.output.toLowerCase().endsWith(".json")) {
    writeFileSync(opts.output, JSON.stringify(rows, null, 2) + "\n", "utf-8");
  } else {
    const fields = ["url", "title", "h1", "date_text", "depth", "source_url", "link_text", "is_article_likely", "status", "content_type", "error"];
    const lines = [fields.join(",")];
    for (const row of rows) lines.push(fields.map((f) => csvEscape(row[f])).join(","));
    writeFileSync(opts.output, lines.join("\r\n") + "\r\n", "utf-8");
  }
  console.log(JSON.stringify({
    ok: true, pages: rows.length,
    articles_likely: rows.filter((r) => r.is_article_likely).length,
    output: opts.output,
  }));
  return 0;
}

process.exitCode = await main(process.argv.slice(2));
