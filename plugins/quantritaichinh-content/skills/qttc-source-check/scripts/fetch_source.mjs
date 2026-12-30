#!/usr/bin/env node
// Fetch one public source URL with robots, size and SSRF safeguards.
// The tool is intentionally narrow: one GET request, no login, no JavaScript,
// no captcha/paywall bypass, and no bulk crawling.
import { createHash } from "node:crypto";
import { lookup } from "node:dns/promises";
import { mkdirSync, writeFileSync } from "node:fs";
import { basename, dirname, extname, join } from "node:path";

const DEFAULT_UA = "QuanTriTaiChinhContent/0.1 (+https://quantritaichinh.vn)";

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
    if ((first & 0xfe00) === 0xfc00) return false; // unique local fc00::/7
    if ((first & 0xffc0) === 0xfe80) return false; // link local fe80::/10
    if ((first & 0xff00) === 0xff00) return false; // multicast ff00::/8
    if (lower.startsWith("2001:db8:")) return false; // documentation
    if (lower.startsWith("2001:2:")) return false; // benchmarking
    if (lower.startsWith("2001:10:") || lower.startsWith("2001:20:")) return false; // ORCHID/deprecated
    if (lower.startsWith("64:ff9b:1:")) return false; // local-use NAT64
    if (lower.startsWith("5f00:")) return false; // SRv6 SIDs
    return (first & 0xe000) === 0x2000; // global unicast 2000::/3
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
  let infos;
  try {
    infos = await lookup(host, { all: true, verbatim: true });
  } catch (exc) {
    throw new Error(`Không phân giải được tên miền ${host}: ${exc.message}`);
  }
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

async function robotsAllowed(url, userAgent, timeout) {
  const parsed = new URL(url);
  const robotsUrl = `${parsed.protocol}//${parsed.host}/robots.txt`;
  await validatePublicUrl(robotsUrl);
  let response;
  try {
    ({ response } = await safeFetch(robotsUrl, { headers: { "User-Agent": userAgent }, timeout }));
  } catch {
    return [false, robotsUrl];
  }
  const status = response.status;
  if (status === 404 || status === 410) return [true, robotsUrl];
  if (status >= 400) return [false, robotsUrl];
  const body = await readLimited(response, 512_001);
  if (body.length > 512_000) return [false, robotsUrl];
  const groups = parseRobots(body.toString("utf-8"));
  return [robotsCanFetch(groups, userAgent, url), robotsUrl];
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

class TextExtractor {
  constructor() {
    this.titleParts = [];
    this.textParts = [];
    this.description = "";
    this.inTitle = false;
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
    if (tag === "title") this.inTitle = true;
    if (["script", "style", "noscript", "svg"].includes(tag)) this.skipDepth += 1;
    if (tag === "meta" && (attr.name ?? "").toLowerCase() === "description") {
      this.description = attr.content ?? "";
    }
    if (["p", "div", "section", "article", "li", "tr", "h1", "h2", "h3", "h4", "br"].includes(tag)) {
      this.textParts.push("\n");
    }
  }
  handleEndTag(tag) {
    if (tag === "title") this.inTitle = false;
    if (["script", "style", "noscript", "svg"].includes(tag) && this.skipDepth) this.skipDepth -= 1;
  }
  handleData(data) {
    const text = data.trim();
    if (!text || this.skipDepth) return;
    if (this.inTitle) this.titleParts.push(text);
    this.textParts.push(text);
  }
  get title() { return this.titleParts.join(" ").trim(); }
  get text() {
    return this.textParts.join("").split("\n")
      .map((line) => line.replace(/\s+/g, " ").trim()).filter(Boolean).join("\n");
  }
}

function safeFilename(url, contentType, digest) {
  let name = basename(decodeURIComponent(new URL(url).pathname)) || "index";
  name = name.replace(/[^A-Za-z0-9._-]+/g, "-").replace(/^[.-]+|[.-]+$/g, "") || "index";
  if (!name.includes(".")) {
    name += contentType.includes("html") ? ".html" : contentType.startsWith("text/") ? ".txt" : ".bin";
  }
  const dot = name.lastIndexOf(".");
  return dot > 0 ? `${name.slice(0, dot)}-${digest.slice(0, 12)}.${name.slice(dot + 1)}` : `${name}-${digest.slice(0, 12)}`;
}

function decodeBody(body, contentTypeHeader) {
  const match = /charset=([A-Za-z0-9._-]+)/i.exec(contentTypeHeader ?? "");
  const charset = match ? match[1] : "utf-8";
  try {
    return new TextDecoder(charset).decode(body);
  } catch {
    return new TextDecoder("utf-8").decode(body);
  }
}

async function fetchSource(url, outputDir, maxBytes, timeout, userAgent) {
  await validatePublicUrl(url);
  const [allowed, robotsUrl] = await robotsAllowed(url, userAgent, timeout);
  if (!allowed) {
    throw new Error(`robots.txt không cho phép hoặc không kiểm tra được: ${robotsUrl}`);
  }
  const { response, finalUrl } = await safeFetch(url, {
    headers: { "User-Agent": userAgent, Accept: "text/html,application/pdf,text/plain;q=0.9,*/*;q=0.5" },
    timeout,
  });
  await validatePublicUrl(finalUrl);
  const status = response.status;
  if (status >= 400) throw new Error(`HTTP Error ${status}: ${response.statusText}`);
  const contentTypeHeader = response.headers.get("content-type") ?? "text/plain";
  const contentType = contentTypeHeader.split(";")[0].trim().toLowerCase() || "text/plain";
  const body = await readLimited(response, maxBytes + 1);
  if (body.length > maxBytes) throw new Error(`Nội dung vượt giới hạn ${maxBytes} byte`);

  const digest = createHash("sha256").update(body).digest("hex");
  mkdirSync(outputDir, { recursive: true });
  const filename = safeFilename(finalUrl, contentType, digest);
  const rawPath = join(outputDir, filename);
  writeFileSync(rawPath, body);
  const stem = filename.slice(0, filename.length - extname(filename).length);

  let title = "";
  let description = "";
  let textPath = null;
  if (contentType === "text/html") {
    const extractor = new TextExtractor();
    extractor.feed(decodeBody(body, contentTypeHeader));
    title = extractor.title;
    description = extractor.description;
    textPath = join(outputDir, `${stem}.txt`);
    writeFileSync(textPath, extractor.text + "\n", "utf-8");
  } else if (contentType.startsWith("text/")) {
    textPath = join(outputDir, `${stem}.txt`);
    writeFileSync(textPath, decodeBody(body, contentTypeHeader), "utf-8");
  }

  const metadata = {
    requested_url: url,
    final_url: finalUrl,
    status,
    content_type: contentType,
    bytes: body.length,
    sha256: digest,
    fetched_at: new Date().toISOString().replace("Z", "+00:00"),
    robots_url: robotsUrl,
    robots_allowed: true,
    title,
    description,
    raw_file: rawPath,
    text_file: textPath,
  };
  const metadataPath = join(outputDir, `${stem}.metadata.json`);
  writeFileSync(metadataPath, JSON.stringify(metadata, null, 2) + "\n", "utf-8");
  metadata.metadata_file = metadataPath;
  return metadata;
}

const HELP = `usage: fetch_source.mjs [-h] [--output-dir OUTPUT_DIR] [--max-bytes MAX_BYTES]
                        [--timeout TIMEOUT] [--user-agent USER_AGENT]
                        url

Tải một nguồn công khai và lưu siêu dữ liệu kiểm chứng

positional arguments:
  url

options:
  -h, --help            show this help message and exit
  --output-dir OUTPUT_DIR
  --max-bytes MAX_BYTES
  --timeout TIMEOUT
  --user-agent USER_AGENT`;

async function main(argv) {
  if (argv.includes("-h") || argv.includes("--help")) { console.log(HELP); return 0; }
  const opts = { outputDir: "sources", maxBytes: 5_000_000, timeout: 20.0, userAgent: DEFAULT_UA };
  const positional = [];
  for (let i = 0; i < argv.length; i++) {
    const arg = argv[i];
    const take = () => {
      if (i + 1 >= argv.length) { console.error(`usage: fetch_source.mjs [-h] [--output-dir OUTPUT_DIR] [--max-bytes MAX_BYTES] [--timeout TIMEOUT] [--user-agent USER_AGENT] url\nfetch_source.mjs: error: argument ${arg}: expected one argument`); process.exit(2); }
      return argv[++i];
    };
    if (arg === "--output-dir") opts.outputDir = take();
    else if (arg === "--max-bytes") opts.maxBytes = Number(take());
    else if (arg === "--timeout") opts.timeout = Number(take());
    else if (arg === "--user-agent") opts.userAgent = take();
    else if (arg.startsWith("--") && arg.includes("=")) {
      const [flag, value] = arg.split(/=(.*)/s).slice(0, 2);
      if (flag === "--output-dir") opts.outputDir = value;
      else if (flag === "--max-bytes") opts.maxBytes = Number(value);
      else if (flag === "--timeout") opts.timeout = Number(value);
      else if (flag === "--user-agent") opts.userAgent = value;
      else { console.error(`fetch_source.mjs: error: unrecognized arguments: ${arg}`); return 2; }
    } else if (arg.startsWith("-") && arg !== "-") {
      console.error(`fetch_source.mjs: error: unrecognized arguments: ${arg}`);
      return 2;
    } else positional.push(arg);
  }
  if (positional.length !== 1) {
    console.error(`usage: fetch_source.mjs [-h] [--output-dir OUTPUT_DIR] [--max-bytes MAX_BYTES] [--timeout TIMEOUT] [--user-agent USER_AGENT] url\nfetch_source.mjs: error: ${positional.length === 0 ? "the following arguments are required: url" : `unrecognized arguments: ${positional.slice(1).join(" ")}`}`);
    return 2;
  }
  if (!Number.isInteger(opts.maxBytes) || opts.maxBytes <= 0 || opts.maxBytes > 25_000_000) {
    console.error("usage: fetch_source.mjs [-h] [--output-dir OUTPUT_DIR] [--max-bytes MAX_BYTES] [--timeout TIMEOUT] [--user-agent USER_AGENT] url\nfetch_source.mjs: error: --max-bytes phải trong khoảng 1..25000000");
    return 2;
  }
  try {
    const result = await fetchSource(positional[0], opts.outputDir, opts.maxBytes, opts.timeout, opts.userAgent);
    console.log(JSON.stringify({ ok: true, ...result }, null, 2));
    return 0;
  } catch (exc) {
    console.error(JSON.stringify({ ok: false, error: exc.message }));
    return 1;
  }
}

process.exitCode = await main(process.argv.slice(2));
