#!/usr/bin/env python3
"""Validate plugin manifests, skills and bundled scripts."""

from __future__ import annotations

import json
import re
import shutil
import struct
import subprocess
import sys
from pathlib import Path

ROOT = Path(__file__).resolve().parents[1]
PLUGIN = ROOT / "plugins" / "quantritaichinh-content"
EXPECTED_SKILLS = {
    "qttc-setup",
    "qttc-editorial-workflow",
    "qttc-topic-planner",
    "qttc-tax-explainer",
    "qttc-accounting-case",
    "qttc-finance-manager",
    "qttc-hr-payroll",
    "qttc-source-check",
    "qttc-joomla-publisher",
}


def load_json(path: Path) -> dict:
    return json.loads(path.read_text(encoding="utf-8"))


def png_size(path: Path) -> tuple[int, int]:
    header = path.read_bytes()[:24]
    if len(header) < 24 or header[:8] != b"\x89PNG\r\n\x1a\n":
        return (0, 0)
    return struct.unpack(">II", header[16:24])


def main() -> int:
    errors: list[str] = []
    root_manifest = load_json(PLUGIN / "plugin.json")
    codex_manifest = load_json(PLUGIN / ".codex-plugin" / "plugin.json")
    marketplace = load_json(ROOT / ".agents" / "plugins" / "marketplace.json")

    for field in ["name", "version", "description"]:
        if root_manifest.get(field) != codex_manifest.get(field):
            errors.append(f"Manifest không khớp trường {field}")
    if root_manifest.get("name") != "quantritaichinh-content":
        errors.append("Tên plugin không đúng")
    if codex_manifest.get("skills") != "./skills/":
        errors.append("Manifest Codex phải khai báo skills: ./skills/")
    onboarding = root_manifest.get("extensions", {}).get("com.openai", {}).get("onboardingSkill")
    if onboarding != "./skills/qttc-setup/SKILL.md" or codex_manifest.get("onboardingSkill") != onboarding:
        errors.append("onboardingSkill phải trỏ tới ./skills/qttc-setup/SKILL.md ở cả hai manifest")

    interface = root_manifest.get("extensions", {}).get("com.openai", {}).get("interface", {})
    codex_interface = codex_manifest.get("interface", {})
    if len(interface.get("displayName", "")) > 30:
        errors.append("displayName dài hơn 30 ký tự")
    if len(interface.get("shortDescription", "")) > 30:
        errors.append("shortDescription dài hơn 30 ký tự")
    for field in ["logo", "composerIcon"]:
        if interface.get(field) != codex_interface.get(field):
            errors.append(f"Manifest không khớp trường interface.{field}")
        relative = interface.get(field, "")
        if not relative.startswith("./"):
            errors.append(f"interface.{field} phải là đường dẫn tương đối bắt đầu bằng ./")
            continue
        icon_path = PLUGIN / relative[2:]
        if not icon_path.exists():
            errors.append(f"Thiếu tệp icon: {relative}")
            continue
        header = icon_path.read_bytes()[:24]
        if len(header) < 24 or header[:8] != b"\x89PNG\r\n\x1a\n":
            errors.append(f"Icon không phải PNG hợp lệ: {relative}")
            continue
        width, height = struct.unpack(">II", header[16:24])
        if width != height or width < 48:
            errors.append(f"Icon phải vuông và tối thiểu 48x48: {relative} ({width}x{height})")

    entries = marketplace.get("plugins", [])
    if len(entries) != 1 or entries[0].get("source", {}).get("path") != "./plugins/quantritaichinh-content":
        errors.append("Marketplace không trỏ đúng thư mục plugin")

    # Đa client: Claude Code, GitHub Copilot, Antigravity (AGY)
    claude_manifest = load_json(PLUGIN / ".claude-plugin" / "plugin.json")
    agy_manifest = load_json(PLUGIN / ".antigravity-plugin" / "plugin.json")
    for label, manifest in [("Claude", claude_manifest), ("AGY", agy_manifest)]:
        if manifest.get("name") != root_manifest.get("name"):
            errors.append(f"Manifest {label} không khớp name")
        if manifest.get("version") != root_manifest.get("version"):
            errors.append(f"Manifest {label} không khớp version")
    if not (ROOT / "LICENSE").exists():
        errors.append("Thiếu LICENSE ở gốc repo")
    for label, manifest in [
        ("portable", root_manifest),
        ("Codex", codex_manifest),
        ("Claude", claude_manifest),
        ("AGY", agy_manifest),
    ]:
        if manifest.get("license") != "MIT":
            errors.append(f"Manifest {label} phải khai báo license MIT")
    if agy_manifest.get("$schema") != "https://antigravity.google/schemas/v1/plugin.json":
        errors.append("Manifest AGY phải khai báo schema Antigravity")
    if not (PLUGIN / agy_manifest.get("logo", "")).exists():
        errors.append("Manifest AGY trỏ logo không tồn tại")
    for label, catalog_path in [
        ("Claude", ROOT / ".claude-plugin" / "marketplace.json"),
        ("Copilot", ROOT / ".github" / "plugin" / "marketplace.json"),
    ]:
        catalog = load_json(catalog_path)
        if catalog.get("name") != "quantritaichinh" or not catalog.get("owner", {}).get("name"):
            errors.append(f"Marketplace {label} thiếu name/owner hợp lệ")
        catalog_entries = catalog.get("plugins", [])
        if (
            len(catalog_entries) != 1
            or catalog_entries[0].get("name") != root_manifest.get("name")
            or catalog_entries[0].get("source") != "./plugins/quantritaichinh-content"
            or catalog_entries[0].get("version") != root_manifest.get("version")
        ):
            errors.append(f"Marketplace {label} không khớp plugin/version/source")

    skill_dirs = {p.name for p in (PLUGIN / "skills").iterdir() if p.is_dir()}
    if skill_dirs != EXPECTED_SKILLS:
        errors.append(f"Danh sách skill không khớp: {sorted(skill_dirs)}")

    for skill in sorted(EXPECTED_SKILLS):
        skill_file = PLUGIN / "skills" / skill / "SKILL.md"
        if not skill_file.exists():
            errors.append(f"Thiếu {skill_file}")
            continue
        text = skill_file.read_text(encoding="utf-8")
        match = re.match(r"^---\nname:\s*([a-z0-9-]+)\ndescription:\s*(.+)\n---\n", text, re.S)
        if not match:
            errors.append(f"Frontmatter không hợp lệ: {skill}")
            continue
        if match.group(1) != skill:
            errors.append(f"Tên skill không khớp thư mục: {skill}")
        if len(match.group(2).strip()) < 80:
            errors.append(f"Mô tả skill quá ngắn để kích hoạt đúng: {skill}")
        if len(text.splitlines()) > 500:
            errors.append(f"SKILL.md dài hơn 500 dòng: {skill}")
        frontmatter = text.split("---", 2)[1]
        if "\nlicense: MIT" not in frontmatter:
            errors.append(f"Skill thiếu license MIT: {skill}")
        if (PLUGIN / "skills" / skill / "scripts").exists() and "\ncompatibility:" not in frontmatter:
            errors.append(f"Skill có script phải khai báo compatibility: {skill}")
        agent_file = PLUGIN / "skills" / skill / "agents" / "openai.yaml"
        if not agent_file.exists():
            errors.append(f"Thiếu agents/openai.yaml: {skill}")
        else:
            agent_text = agent_file.read_text(encoding="utf-8")
            for field in ["display_name:", "short_description:", "default_prompt:"]:
                if field not in agent_text:
                    errors.append(f"agents/openai.yaml thiếu {field} {skill}")

    required_files = [
        "assets/logo.png",
        "assets/composer-icon.png",
        "skills/qttc-topic-planner/references/topic-backlog.md",
        "skills/qttc-topic-planner/scripts/site_inventory.py",
        "skills/qttc-tax-explainer/references/style-guide.md",
        "skills/qttc-tax-explainer/references/example-a1.md",
        "skills/qttc-source-check/references/data-collection.md",
        "skills/qttc-source-check/references/source-ledger.md",
        "skills/qttc-source-check/scripts/fetch_source.py",
        "skills/qttc-joomla-publisher/assets/article-template.md",
        "skills/qttc-joomla-publisher/scripts/validate_article.py",
        "skills/qttc-accounting-case/references/closing-checklist.md",
        "skills/qttc-finance-manager/references/cashflow-template.md",
        "skills/qttc-hr-payroll/references/payroll-review-checklist.md",
        "skills/qttc-editorial-workflow/references/prompt-template.md",
        "README.md",
    ]
    for relative in required_files:
        if not (PLUGIN / relative).exists():
            errors.append(f"Thiếu tệp bắt buộc: {relative}")

    for path in PLUGIN.rglob("*"):
        if path.is_file() and path.suffix in {".md", ".json", ".py"}:
            text = path.read_text(encoding="utf-8", errors="replace")
            if re.search(r"\b(TODO|TBD|FIXME)\b", text):
                errors.append(f"Còn dấu giữ chỗ trong {path.relative_to(PLUGIN)}")
            if re.search(r"(?i)(api[_-]?key|password|secret)\s*[:=]\s*['\"][^'\"]+['\"]", text):
                errors.append(f"Có dấu hiệu bí mật ghi cứng trong {path.relative_to(PLUGIN)}")

    for script in PLUGIN.rglob("*.py"):
        try:
            compile(script.read_text(encoding="utf-8"), str(script), "exec")
        except SyntaxError as exc:
            errors.append(f"Lỗi cú pháp {script}: {exc}")

    # Bản Node.js và launcher đa nền tảng cho mỗi script Python
    for script in PLUGIN.rglob("scripts/*.py"):
        for suffix in [".mjs", ".sh", ".ps1", ".cmd"]:
            sibling = script.with_suffix(suffix)
            if not sibling.exists():
                errors.append(f"Thiếu {sibling.relative_to(PLUGIN)}")
    # Gói Microsoft 365 Copilot Cowork
    m365 = ROOT / "microsoft-copilot"
    m365_manifest = load_json(m365 / "manifest.json")
    if m365_manifest.get("manifestVersion") != "1.28":
        errors.append("Manifest M365 phải là manifestVersion 1.28")
    if m365_manifest.get("version") != root_manifest.get("version"):
        errors.append("Manifest M365 không khớp version plugin")
    agent_skills = m365_manifest.get("agentSkills", [])
    if {entry.get("folder") for entry in agent_skills} != {f"./skills/{s}" for s in EXPECTED_SKILLS}:
        errors.append("Manifest M365 phải khai báo đủ 9 agentSkills")
    for icon, size in [("color.png", (192, 192)), ("outline.png", (32, 32))]:
        icon_path = m365 / icon
        if not icon_path.exists():
            errors.append(f"Thiếu icon M365 {icon}")
        elif png_size(icon_path) != size:
            errors.append(f"Icon M365 {icon} phải đúng {size[0]}x{size[1]}")
    for skill in sorted(EXPECTED_SKILLS):
        copied = m365 / "skills" / skill / "SKILL.md"
        source = PLUGIN / "skills" / skill / "SKILL.md"
        if not copied.exists() or copied.read_bytes() != source.read_bytes():
            errors.append(f"Skill M365 không khớp bản gốc: {skill}")
        if (m365 / "skills" / skill / "scripts").exists():
            errors.append(f"Gói M365 không được kèm scripts: {skill}")

    # Tài liệu hướng dẫn sử dụng và liên kết từ README
    guide = ROOT / "docs" / "HUONG-DAN-SU-DUNG.md"
    guide_copy = PLUGIN / "HUONG-DAN-SU-DUNG.md"
    if not guide.exists():
        errors.append("Thiếu docs/HUONG-DAN-SU-DUNG.md")
    elif not guide_copy.exists() or guide_copy.read_bytes() != guide.read_bytes():
        errors.append("Bản sao HUONG-DAN-SU-DUNG.md trong gói plugin không khớp bản gốc")
    if "docs/HUONG-DAN-SU-DUNG.md" not in (ROOT / "README.md").read_text(encoding="utf-8"):
        errors.append("README gốc chưa liên kết docs/HUONG-DAN-SU-DUNG.md")
    if "HUONG-DAN-SU-DUNG.md" not in (PLUGIN / "README.md").read_text(encoding="utf-8"):
        errors.append("README plugin chưa liên kết HUONG-DAN-SU-DUNG.md")

    node = shutil.which("node")
    if node:
        for script in PLUGIN.rglob("scripts/*.mjs"):
            check = subprocess.run([node, "--check", str(script)], capture_output=True, text=True)
            if check.returncode != 0:
                errors.append(f"Lỗi cú pháp Node {script}: {check.stderr.strip()}")

    result = {
        "ok": not errors,
        "plugin": root_manifest.get("name"),
        "version": root_manifest.get("version"),
        "skills": sorted(skill_dirs),
        "errors": errors,
    }
    print(json.dumps(result, ensure_ascii=False, indent=2))
    return 0 if not errors else 1


if __name__ == "__main__":
    raise SystemExit(main())
