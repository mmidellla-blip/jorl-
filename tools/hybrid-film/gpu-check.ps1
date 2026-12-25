# Read-only GPU inventory; no installation, network activity, or account access.
Get-CimInstance Win32_VideoController | Select-Object Name,AdapterRAM,DriverVersion | Format-Table -AutoSize
Get-CimInstance Win32_ComputerSystem | Select-Object TotalPhysicalMemory | Format-Table -AutoSize
Get-PSDrive -PSProvider FileSystem | Select-Object Name,Free | Format-Table -AutoSize
