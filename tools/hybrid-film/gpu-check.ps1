# Read-only hardware inventory. AdapterRAM is deliberately not used for VRAM.
$ErrorActionPreference = 'Stop'
Get-CimInstance Win32_VideoController | Select-Object Name,DriverVersion,PNPDeviceID | Format-List
Get-CimInstance Win32_ComputerSystem | Select-Object TotalPhysicalMemory | Format-List
Get-CimInstance Win32_OperatingSystem | Select-Object TotalVisibleMemorySize,FreePhysicalMemory | Format-List
Get-CimInstance Win32_LogicalDisk -Filter 'DriveType=3' | Select-Object DeviceID,Size,FreeSpace | Format-Table -AutoSize
$report = Join-Path ([System.IO.Path]::GetTempPath()) ('hybrid-dxdiag-' + [guid]::NewGuid().ToString() + '.txt')
try {
    Start-Process dxdiag.exe -ArgumentList '/t', $report -WindowStyle Hidden -Wait
    Get-Content -LiteralPath $report | Select-String 'Card name:|Dedicated Memory:|Shared Memory:|Display Memory:|Driver Version:|Memory:'
} finally {
    if (Test-Path -LiteralPath $report) { Remove-Item -LiteralPath $report }
}
