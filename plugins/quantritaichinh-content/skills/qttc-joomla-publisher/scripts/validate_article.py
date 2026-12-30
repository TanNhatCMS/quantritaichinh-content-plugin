#!/usr/bin/env python3
"""Validate the editorial shape of a quantritaichinh.vn Markdown draft.

This checks metadata and structure only. It does not verify legal accuracy.
"""

from __future__ import annotations

import argparse
import json
import re
import sys
from pathlib import Path

REQUIRED_FIELDS = ["Tiêu đề", "Chuyên mục", "Slug", "Meta description", "Thẻ"]
FORBIDDEN_PHRASES = ["anh/chị", "gây sốc", "không thể tin", "chắc chắn tiết kiệm", "cam kết không bị phạt"]


def field_value(text: str, field: str) -> str:
    match = re.search(rf"^-\s+\*\*{re.escape(field)}:\*\*\s*(.+)$", text, re.M)
    return match.group(1).strip() if match else ""


def validate(path: Path) -> dict:
    text = path.read_text(encoding="utf-8")
    errors: list[str] = []
    warnings: list[str] = []

    body_match = re.search(r"^## Nội dung bài viết\s*$", text, re.M)
    notes_match = re.search(r"^## Ghi chú biên tập", text, re.M)
    if not body_match:
        errors.append("Thiếu mục '## Nội dung bài viết'")
        body = text
    else:
        body = text[body_match.end() : notes_match.start() if notes_match else len(text)]
    metadata = text[: body_match.start()] if body_match else ""

    values = {field: field_value(metadata, field) for field in REQUIRED_FIELDS}
    for field, value in values.items():
        if not value:
            errors.append(f"Thiếu trường thông tin đăng bài: {field}")

    slug = values.get("Slug", "")
    if slug and not re.fullmatch(r"[a-z0-9]+(?:-[a-z0-9]+)*", slug):
        errors.append("Slug phải gồm chữ thường không dấu, số và dấu gạch ngang")

    meta = values.get("Meta description", "")
    if meta and not 120 <= len(meta) <= 180:
        warnings.append(f"Meta description dài {len(meta)} ký tự; nên khoảng 140–160 ký tự")

    words = len(re.findall(r"\S+", body))
    if words < 800:
        warnings.append(f"Nội dung chỉ có {words} từ; kiểm tra xem bài có quá mỏng không")
    if words > 3500:
        warnings.append(f"Nội dung có {words} từ; cân nhắc tách bài hoặc rút gọn")

    if len(re.findall(r"^###\s+", body, re.M)) < 3:
        errors.append("Bài cần ít nhất 3 tiêu đề mục cấp 3")
    if "- [ ]" not in body:
        warnings.append("Chưa có checklist dạng - [ ]")
    if "Cập nhật lần cuối:" not in body:
        errors.append("Thiếu dòng 'Cập nhật lần cuối:'")
    if "không thay thế tư vấn" not in body.lower():
        errors.append("Thiếu disclaimer không thay thế tư vấn cho hồ sơ cụ thể")
    if not re.search(r"028\.3932\s+\d{4}|0945\s+168\s+743", body):
        warnings.append("Chưa thấy số điện thoại CTA của Quản Trị Tài Chính")

    lower_body = body.lower()
    for phrase in FORBIDDEN_PHRASES:
        if phrase in lower_body:
            errors.append(f"Chứa cụm từ không phù hợp giọng văn/cam kết: {phrase}")

    external_images = re.findall(r"!\[[^\]]*\]\((https?://[^)]+)\)", body)
    if external_images:
        errors.append(f"Có {len(external_images)} ảnh hotlink bên ngoài; ảnh phải host trên quantritaichinh.vn")

    placeholders = re.findall(r"\[(?:liệt kê|đoạn|tên văn bản|điều kiện|số liệu|kết luận|CẦN BỔ SUNG|CẦN KIỂM TRA HIỆU LỰC|CẦN XÁC MINH)[^\]]*\]", body, re.I)
    if placeholders:
        errors.append(f"Còn {len(placeholders)} chỗ giữ chỗ chưa điền trong nội dung")

    return {
        "ok": not errors,
        "file": str(path),
        "words": words,
        "metadata": values,
        "errors": errors,
        "warnings": warnings,
    }


def main() -> int:
    parser = argparse.ArgumentParser(description="Kiểm tra hình thức bản nháp Markdown cho quantritaichinh.vn")
    parser.add_argument("file", type=Path)
    args = parser.parse_args()
    try:
        result = validate(args.file)
    except Exception as exc:
        print(json.dumps({"ok": False, "error": str(exc)}, ensure_ascii=False), file=sys.stderr)
        return 1
    print(json.dumps(result, ensure_ascii=False, indent=2))
    return 0 if result["ok"] else 1


if __name__ == "__main__":
    raise SystemExit(main())
