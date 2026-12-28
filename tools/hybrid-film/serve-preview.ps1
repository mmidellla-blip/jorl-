$ErrorActionPreference = 'Stop'
$python = 'C:\Users\User\AppData\Local\Programs\Python\Python312\python.exe'
& $python -m http.server 8190 --bind 127.0.0.1 --directory (Join-Path $PSScriptRoot 'local/review')
