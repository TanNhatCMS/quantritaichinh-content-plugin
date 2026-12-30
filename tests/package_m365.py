#!/usr/bin/env python3
"""Package the Microsoft 365 Copilot Cowork app package ZIP.

Manifest, icons and skills sit at the ZIP root, as the M365 app package
format requires.
"""

from __future__ import annotations

import hashlib
import json
import zipfile
from pathlib import Path

ROOT = Path(__file__).resolve().parents[1]
PACKAGE = ROOT / "microsoft-copilot"


def main() -> int:
    manifest = json.loads((PACKAGE / "manifest.json").read_text(encoding="utf-8"))
    version = manifest["version"]
    dist = ROOT / "dist"
    dist.mkdir(exist_ok=True)
    zip_path = dist / f"quantritaichinh-content-m365-{version}.zip"
    files = sorted(p for p in PACKAGE.rglob("*") if p.is_file())
    with zipfile.ZipFile(zip_path, "w", zipfile.ZIP_DEFLATED) as archive:
        for path in files:
            archive.write(path, path.relative_to(PACKAGE).as_posix())
    digest = hashlib.sha256(zip_path.read_bytes()).hexdigest()
    print(json.dumps({
        "ok": True,
        "zip": str(zip_path),
        "files": len(files),
        "bytes": zip_path.stat().st_size,
        "sha256": digest,
    }, ensure_ascii=False, indent=2))
    return 0


if __name__ == "__main__":
    raise SystemExit(main())
