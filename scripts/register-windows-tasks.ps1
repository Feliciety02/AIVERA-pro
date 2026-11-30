# Run once from PowerShell to keep the app running and back it up every day.
$ErrorActionPreference = 'Stop'
$projectRoot = [System.IO.Path]::GetFullPath((Join-Path $PSScriptRoot '..'))
$nodeExe = (Get-Command node -ErrorAction Stop).Source
$account = [System.Security.Principal.WindowsIdentity]::GetCurrent().Name
$principal = New-ScheduledTaskPrincipal -UserId $account -LogonType S4U -RunLevel Limited

$serverAction = New-ScheduledTaskAction -Execute $nodeExe -Argument ('"' + (Join-Path $projectRoot 'scripts/server-supervisor.mjs') + '"') -WorkingDirectory $projectRoot
$serverTrigger = New-ScheduledTaskTrigger -AtLogOn -User $account
$startupTrigger = New-ScheduledTaskTrigger -AtStartup
$serverSettings = New-ScheduledTaskSettingsSet -ExecutionTimeLimit ([TimeSpan]::Zero) -RestartCount 3 -RestartInterval (New-TimeSpan -Minutes 1) -StartWhenAvailable -MultipleInstances IgnoreNew
$serverTriggers = @($startupTrigger, $serverTrigger)
$scheduleMode = 'startup/sign-in'
try {
  Register-ScheduledTask -TaskName 'AIVERA Server' -Description 'Runs and checks the AIVERA API and built website' -Action $serverAction -Trigger $serverTriggers -Settings $serverSettings -Principal $principal -Force -ErrorAction Stop | Out-Null
} catch {
  # A standard Windows account can register its own interactive task without elevation.
  $principal = New-ScheduledTaskPrincipal -UserId $account -LogonType Interactive -RunLevel Limited
  $serverTriggers = @($serverTrigger)
  $scheduleMode = 'sign-in (while this account is signed in)'
  Register-ScheduledTask -TaskName 'AIVERA Server' -Description 'Runs and checks the AIVERA API and built website' -Action $serverAction -Trigger $serverTriggers -Settings $serverSettings -Principal $principal -Force -ErrorAction Stop | Out-Null
}

$backupAction = New-ScheduledTaskAction -Execute $nodeExe -Argument ('"' + (Join-Path $projectRoot 'scripts/backup-db.mjs') + '"') -WorkingDirectory $projectRoot
$backupTrigger = New-ScheduledTaskTrigger -Daily -At 02:00
$backupSettings = New-ScheduledTaskSettingsSet -ExecutionTimeLimit (New-TimeSpan -Minutes 30) -StartWhenAvailable -MultipleInstances IgnoreNew
Register-ScheduledTask -TaskName 'AIVERA Daily Backup' -Description 'Daily SQLite backup and disposable restore verification' -Action $backupAction -Trigger $backupTrigger -Settings $backupSettings -Principal $principal -Force | Out-Null

Start-ScheduledTask -TaskName 'AIVERA Server'
Write-Output "Registered AIVERA Server at $scheduleMode and AIVERA Daily Backup at 02:00 local time."
