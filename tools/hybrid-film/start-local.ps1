$ErrorActionPreference = 'Stop'
$runtime = 'C:\Users\User\Downloads\ComfyUI_windows_portable\python_embeded\python.exe'
& $runtime -s (Join-Path $PSScriptRoot 'run_local.py') @args
