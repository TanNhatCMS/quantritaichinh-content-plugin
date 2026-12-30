# Launcher đa nền tảng: ưu tiên Python 3, không có thì dùng Node.js 18+.
$Dir = Split-Path -Parent $MyInvocation.MyCommand.Path
if (Get-Command python3 -ErrorAction SilentlyContinue) {
    & python3 (Join-Path $Dir "fetch_source.py") @args
} elseif (Get-Command py -ErrorAction SilentlyContinue) {
    & py -3 (Join-Path $Dir "fetch_source.py") @args
} elseif (Get-Command node -ErrorAction SilentlyContinue) {
    & node (Join-Path $Dir "fetch_source.mjs") @args
} else {
    Write-Error "Cần Python 3 hoặc Node.js 18+ để chạy fetch_source"
    exit 127
}
exit $LASTEXITCODE
