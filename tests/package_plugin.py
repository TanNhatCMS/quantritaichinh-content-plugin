#!/usr/bin/env python3
"""Package the skills-only plugin as a ZIP with one top-level folder."""

from __future__ import annotations

import hashlib
import json
import zipfile
from pathlib import Path

ROOT = Path(__file__).resolve().parents[1]
PLUGIN = ROOT / "plugins" / "quantritaichinh-content"


def main() -> int:
    manifest = json.loads((PLUGIN / "plugin.json").read_text(encoding="utf-8"))
    dist = ROOT / "dist"
    dist.mkdir(parents=True, exist_ok=True)
    output = dist / f"{manifest['name']}-{manifest['version']}.zip"
    files = [
        path
        for path in sorted(PLUGIN.rglob("*"))
        if path.is_file() and "__pycache__" not in path.parts and path.suffix != ".pyc"
    ]
    with zipfile.ZipFile(output, "w", compression=zipfile.ZIP_DEFLATED, compresslevel=9) as archive:
        for path in files:
            archive.write(path, arcname=Path(manifest["name"]) / path.relative_to(PLUGIN))
    digest = hashlib.sha256(output.read_bytes()).hexdigest()
    print(json.dumps({"ok": True, "zip": str(output), "files": len(files), "bytes": output.stat().st_size, "sha256": digest}, ensure_ascii=False, indent=2))
    return 0


if __name__ == "__main__":
    raise SystemExit(main())
