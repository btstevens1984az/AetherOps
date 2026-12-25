[CmdletBinding()]
param(
    [Parameter(Mandatory)][string]$ActionId,
    [Parameter(Mandatory)][string]$ComputerName,
    $Parameters
)

if ($ComputerName -notmatch '^[A-Za-z0-9._-]{1,63}$') {
    throw "Computer name is not valid."
}

function New-Table($Title, $Rows) {
    $list = @($Rows)
    if ($list.Count -eq 0) {
        return @{ title = $Title; kind = 'text'; text = 'No rows returned.' }
    }
    $columns = @($list[0].PSObject.Properties.Name)
    $rows = foreach ($row in $list) {
        , @($columns | ForEach-Object { [string]$row.$_ })
    }
    return @{ title = $Title; kind = 'table'; columns = $columns; rows = $rows }
}

function New-Text($Title, $Text) {
    return @{ title = $Title; kind = 'text'; text = [string]$Text }
}

function Invoke-Target([scriptblock]$Script) {
    if ($ComputerName -in @($env:COMPUTERNAME, 'LOCALHOST', '.')) {
        return & $Script
    }
    return Invoke-Command -ComputerName $ComputerName -ScriptBlock $Script
}

switch ($ActionId) {
    'check' {
        $ping = Test-Connection -ComputerName $ComputerName -Count 1 -Quiet
        $os = $null
        $uptime = $null
        try {
            $info = Invoke-Target { Get-CimInstance Win32_OperatingSystem }
            $os = $info.Caption
            $span = (Get-Date) - $info.LastBootUpTime
            $uptime = '{0} Days {1} Hours {2} Minutes' -f $span.Days, $span.Hours, $span.Minutes
        } catch { $os = 'Unavailable' }
        return @{
            title = 'Host check'
            kind = 'table'
            columns = @('Check', 'Result')
            rows = @(
                @('Ping', $(if ($ping) { 'OK' } else { 'FAIL' })),
                @('OS', $os),
                @('Uptime', $uptime)
            )
        }
    }
    'ping' { return New-Text 'Ping' ((Test-Connection -ComputerName $ComputerName -Count 3 | Out-String)) }
    'ipconfig' { return New-Table 'IP configuration' (Invoke-Target { Get-CimInstance Win32_NetworkAdapterConfiguration | Where-Object IPEnabled | Select-Object Description, @{n='IPv4';e={$_.IPAddress -join ', '}}, MACAddress }) }
    'services' { return New-Table 'Services' (Invoke-Target { Get-Service | Select-Object Name, DisplayName, Status, StartType }) }
    'processes' { return New-Table 'Processes' (Invoke-Target { Get-Process | Select-Object Id, ProcessName, WS }) }
    'disk-usage' { return New-Table 'Disk usage' (Invoke-Target { Get-CimInstance Win32_LogicalDisk | Select-Object DeviceID, FileSystem, Size, FreeSpace }) }
    'shares' { return New-Table 'Shares' (Invoke-Target { Get-SmbShare | Select-Object Name, Path, Description }) }
    'events-last20' { return New-Table 'Last events' (Invoke-Target { Get-WinEvent -LogName System -MaxEvents 20 | Select-Object TimeCreated, LevelDisplayName, ProviderName, Id }) }
    'hotfix' { return New-Table 'Hotfixes' (Invoke-Target { Get-HotFix | Select-Object HotFixID, Description, InstalledOn }) }
    'local-users' { return New-Table 'Local users' (Invoke-Target { Get-LocalUser | Select-Object Name, Enabled, LastLogon }) }
    'domain-controllers' {
        Import-Module ActiveDirectory -ErrorAction Stop
        return New-Table 'Domain controllers' (Get-ADDomainController -Filter * | Select-Object Name, Site, IPv4Address, OperatingSystem)
    }
    'fsmo' {
        Import-Module ActiveDirectory -ErrorAction Stop
        $d = Get-ADDomain
        $f = Get-ADForest
        return New-Table 'FSMO roles' @(
            [pscustomobject]@{ Role = 'Schema master'; Holder = $f.SchemaMaster }
            [pscustomobject]@{ Role = 'Domain naming master'; Holder = $f.DomainNamingMaster }
            [pscustomobject]@{ Role = 'PDC emulator'; Holder = $d.PDCEmulator }
            [pscustomobject]@{ Role = 'RID master'; Holder = $d.RIDMaster }
            [pscustomobject]@{ Role = 'Infrastructure master'; Holder = $d.InfrastructureMaster }
        )
    }
    'domain-info' {
        Import-Module ActiveDirectory -ErrorAction Stop
        $d = Get-ADDomain
        return New-Table 'Domain / forest' @(
            [pscustomobject]@{ Property = 'Domain'; Value = $d.DNSRoot }
            [pscustomobject]@{ Property = 'NetBIOS'; Value = $d.NetBIOSName }
            [pscustomobject]@{ Property = 'Mode'; Value = [string]$d.DomainMode }
            [pscustomobject]@{ Property = 'PDC'; Value = $d.PDCEmulator }
        )
    }
    default {
        return New-Text $ActionId "Live handler for '$ActionId' is not mapped yet. Use the hosted preview for the full catalog, or extend windows/Invoke-AetherOpsAction.ps1."
    }
}
