param([string]$Output = "$PSScriptRoot\MapCapture.exe")
$ErrorActionPreference = 'Stop'
$framework = "$env:windir\Microsoft.NET\Framework64\v4.0.30319"
$metadata = Get-ChildItem "${env:ProgramFiles(x86)}\Windows Kits\10\UnionMetadata\10.*\Windows.winmd" |
 Sort-Object { [version]$_.Directory.Name } -Descending | Select-Object -First 1
if (!$metadata) { throw 'Install the Windows 10 or 11 SDK first.' }
$refs = 'System.Runtime.WindowsRuntime','System.Runtime','System.Runtime.InteropServices.WindowsRuntime','System.Threading.Tasks','System.Collections' |
 ForEach-Object { "/r:$framework\$_.dll" }
& "$framework\csc.exe" /nologo /target:exe "/out:$Output" /r:System.Drawing.dll @refs "/r:$($metadata.FullName)" "$PSScriptRoot\Capture.cs"
if ($LASTEXITCODE) { throw 'Capture build failed' }
