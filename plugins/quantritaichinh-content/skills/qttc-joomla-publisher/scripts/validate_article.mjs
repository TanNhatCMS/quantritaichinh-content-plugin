#!/usr/bin/env node
// Validate the editorial shape of a quantritaichinh.vn Markdown draft.
// This checks metadata and structure only. It does not verify legal accuracy.
import { readFileSync } from "node:fs";

const REQUIRED_FIELDS = ["Tiêu đề", "Chuyên mục", "Slug", "Meta description", "Thẻ"];
const FORBIDDEN_PHRASES = ["anh/chị", "gây sốc", "không thể tin", "chắc chắn tiết kiệm", "cam kết không bị phạt"];

function escapeRegExp(s) {
  return s.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
}

function fieldValue(text, field) {
  const match = text.match(new RegExp(`^-\\s+\\*\\*${escapeRegExp(field)}:\\*\\*\\s*(.+)$`, "m"));
  return match ? match[1].trim() : "";
}

function validate(path) {
  const text = readFileSync(path, "utf-8");
  const errors = [];
  const warnings = [];

  const bodyMatch = text.match(/^## Nội dung bài viết\s*$/m);
  const notesMatch = text.match(/^## Ghi chú biên tập/m);
  let body;
  if (!bodyMatch) {
    errors.push("Thiếu mục '## Nội dung bài viết'");
    body = text;
  } else {
    const bodyStart = bodyMatch.index + bodyMatch[0].length;
    body = text.slice(bodyStart, notesMatch ? notesMatch.index : text.length);
  }
  const metadata = bodyMatch ? text.slice(0, bodyMatch.index) : "";

  const values = {};
  for (const field of REQUIRED_FIELDS) values[field] = fieldValue(metadata, field);
  for (const [field, value] of Object.entries(values)) {
    if (!value) errors.push(`Thiếu trường thông tin đăng bài: ${field}`);
  }

  const slug = values["Slug"] ?? "";
  if (slug && !/^[a-z0-9]+(?:-[a-z0-9]+)*$/.test(slug)) {
    errors.push("Slug phải gồm chữ thường không dấu, số và dấu gạch ngang");
  }

  const meta = values["Meta description"] ?? "";
  const metaLen = [...meta].length;
  if (meta && !(metaLen >= 120 && metaLen <= 180)) {
    warnings.push(`Meta description dài ${metaLen} ký tự; nên khoảng 140–160 ký tự`);
  }

  const words = (body.match(/\S+/g) ?? []).length;
  if (words < 800) warnings.push(`Nội dung chỉ có ${words} từ; kiểm tra xem bài có quá mỏng không`);
  if (words > 3500) warnings.push(`Nội dung có ${words} từ; cân nhắc tách bài hoặc rút gọn`);

  if ((body.match(/^###\s+/gm) ?? []).length < 3) errors.push("Bài cần ít nhất 3 tiêu đề mục cấp 3");
  if (!body.includes("- [ ]")) warnings.push("Chưa có checklist dạng - [ ]");
  if (!body.includes("Cập nhật lần cuối:")) errors.push("Thiếu dòng 'Cập nhật lần cuối:'");
  if (!body.toLowerCase().includes("không thay thế tư vấn")) {
    errors.push("Thiếu disclaimer không thay thế tư vấn cho hồ sơ cụ thể");
  }
  if (!/028\.3932\s+\d{4}|0945\s+168\s+743/.test(body)) {
    warnings.push("Chưa thấy số điện thoại CTA của Quản Trị Tài Chính");
  }

  const lowerBody = body.toLowerCase();
  for (const phrase of FORBIDDEN_PHRASES) {
    if (lowerBody.includes(phrase)) {
      errors.push(`Chứa cụm từ không phù hợp giọng văn/cam kết: ${phrase}`);
    }
  }

  const externalImages = [...body.matchAll(/!\[[^\]]*\]\((https?:\/\/[^)]+)\)/g)];
  if (externalImages.length) {
    errors.push(`Có ${externalImages.length} ảnh hotlink bên ngoài; ảnh phải host trên quantritaichinh.vn`);
  }

  const placeholders = [...body.matchAll(/\[(?:liệt kê|đoạn|tên văn bản|điều kiện|số liệu|kết luận|CẦN BỔ SUNG|CẦN KIỂM TRA HIỆU LỰC|CẦN XÁC MINH)[^\]]*\]/gi)];
  if (placeholders.length) {
    errors.push(`Còn ${placeholders.length} chỗ giữ chỗ chưa điền trong nội dung`);
  }

  return { ok: errors.length === 0, file: path, words, metadata: values, errors, warnings };
}

function main(argv) {
  const description = "Kiểm tra hình thức bản nháp Markdown cho quantritaichinh.vn";
  if (argv.includes("-h") || argv.includes("--help")) {
    console.log(`usage: validate_article.mjs [-h] file\n\n${description}\n\npositional arguments:\n  file\n\noptions:\n  -h, --help  show this help message and exit`);
    return 0;
  }
  if (argv.length !== 1) {
    console.error(`usage: validate_article.mjs [-h] file\nvalidate_article.mjs: error: ${argv.length === 0 ? "the following arguments are required: file" : `unrecognized arguments: ${argv.slice(1).join(" ")}`}`);
    return 2;
  }
  let result;
  try {
    result = validate(argv[0]);
  } catch (exc) {
    console.error(JSON.stringify({ ok: false, error: exc.message }));
    return 1;
  }
  console.log(JSON.stringify(result, null, 2));
  return result.ok ? 0 : 1;
}

process.exitCode = main(process.argv.slice(2));
