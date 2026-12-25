# Action catalog

AetherOps ships **154** catalogued actions. The hosted preview returns labeled sample results for every action. Live Windows remoting is implemented for the subset mapped in `windows/Invoke-AetherOpsAction.ps1`.

## General

Connectivity, sessions, consoles, and power.

### Session and remote

| Action | ID | Notes |
| --- | --- | --- |
| Ping | `ping` | ICMP reachability |
| Remote Desktop | `rdp` | Open an RDP session |
| PowerShell Remote | `ps-remote` | Enter a remoting session |
| Remote Assistance | `remote-assist` | Offer assistance |
| IP Config | `ipconfig` | Adapter and DNS summary |
| C$ | `c-share` | Open the admin share |
| GPUpdate | `gpupdate` | Refresh Group Policy |
| Apps | `apps` | Installed applications |
| Send Command | `send-command` | Allowlisted remote command |
| Restart | `restart` | Restart the target. Asks for confirmation |
| Shutdown | `shutdown` | Shut down the target. Asks for confirmation |

### Management Console (MMC)

| Action | ID | Notes |
| --- | --- | --- |
| Compmgmt | `mmc-compmgmt` | — |
| Services | `mmc-services` | — |
| Shares | `mmc-shares` | — |
| Event Vwr | `mmc-eventvwr` | — |

### Browser shortcuts

| Action | ID | Notes |
| --- | --- | --- |
| HTTP | `http` | http://target |
| HTTPS | `https` | https://target |
| FTP | `ftp` | ftp://target |
| HP | `hp-om` | HP management page |
| Dell OM | `dell-om` | Dell OpenManage |

## Computer & OS

Hardware, software, updates, and local identity.

### Hardware

| Action | ID | Notes |
| --- | --- | --- |
| MotherBoard | `motherboard` | — |
| Processor | `processor` | — |
| Memory | `memory` | — |
| System Type | `system-type` | — |
| Printers | `printers` | — |
| USB Devices | `usb` | — |

### Operating System / Software

| Action | ID | Notes |
| --- | --- | --- |
| Applications | `applications` | — |
| PageFile | `pagefile` | — |
| Hosts File | `hosts-remote` | — |
| Startup Commands | `startup` | — |

### Computer Description

| Action | ID | Notes |
| --- | --- | --- |
| Query | `desc-query` | — |
| Set | `desc-set` | Change the local description |

### Updates and Deployment

| Action | ID | Notes |
| --- | --- | --- |
| ReportingEvents.log | `reporting-events` | — |
| Get-HotFix | `hotfix` | — |
| WindowsUpdate.log | `wu-log` | — |

### Remote Desktop

| Action | ID | Notes |
| --- | --- | --- |
| Enable | `rdp-enable` | — |
| Disable | `rdp-disable` | Asks for confirmation |

### Users and Groups

| Action | ID | Notes |
| --- | --- | --- |
| Local Users | `local-users` | — |
| Local Groups | `local-groups` | — |

## Network

Adapters, routes, ports, and name resolution.

### Diagnostics

| Action | ID | Notes |
| --- | --- | --- |
| Connectivity Tests | `connectivity` | Registry, ping, RPC, RDP, WS-Man |
| Network Interface | `nic` | — |
| IPConfig | `ipconfig-net` | — |
| Test a Port | `test-port` | Default port 80 |
| Route Table | `route` | — |
| IP Calculator | `ip-calc` | — |

## Processes

Inventory, owners, command lines, and termination.

### Process views

| Action | ID | Notes |
| --- | --- | --- |
| Processes | `processes` | — |
| Processes - Grid View | `processes-grid` | — |
| CommandLine | `cmdline` | — |
| CommandLine - GridView | `cmdline-grid` | — |
| Owners | `proc-owners` | — |
| +100MB Memory | `proc-100mb` | — |
| Started in Last hour | `proc-hour` | — |
| Terminate | `proc-terminate` | Asks for confirmation |

## Services

Query, start, stop, and health-check Windows services.

### Service views

| Action | ID | Notes |
| --- | --- | --- |
| Services | `services` | — |
| Services - GridView | `services-grid` | — |
| Running | `services-running` | — |
| Automatic | `services-auto` | — |
| Auto and NOT Running | `services-auto-down` | — |
| Non Standard User | `services-nonstandard` | — |
| MMC: Services.msc | `mmc-services` | — |

### Query / Start / Stop

| Action | ID | Notes |
| --- | --- | --- |
| Query | `svc-query` | — |
| Start | `svc-start` | — |
| Stop | `svc-stop` | Asks for confirmation |
| Restart | `svc-restart` | Asks for confirmation |

## Disk Drives

Volumes, partitions, mount points, and mapped drives.

### Storage

| Action | ID | Notes |
| --- | --- | --- |
| Disk Usage | `disk-usage` | — |
| Physical Disks | `disk-physical` | — |
| Partition | `disk-partition` | — |
| Logical Disk | `disk-logical` | — |
| MountPoint | `disk-mount` | — |
| Disk Relationship | `disk-rel` | — |
| Mapped Drive | `disk-mapped` | — |

## Shares

SMB shares and the shared-folder console.

### Shares

| Action | ID | Notes |
| --- | --- | --- |
| Shares | `shares` | — |
| Shares - GridView | `shares-grid` | — |
| MMC: Shares | `mmc-shares` | — |

## Event Log

Recent events, log names, search, and reboot history.

### Logs

| Action | ID | Notes |
| --- | --- | --- |
| Last20 | `events-last20` | — |
| LogNames | `events-names` | — |
| Search | `events-search` | Search event messages |
| Reboot History | `reboot-history` | — |
| MMC: Event Viewer | `mmc-eventvwr` | — |

## External Tools

Classic admin utilities and documentation scripts.

### Network utilities

| Action | ID | Notes |
| --- | --- | --- |
| Ping | `tool-ping` | — |
| PathPing | `pathping` | — |
| Tracert | `tracert` | — |
| NsLookup | `nslookup` | — |
| Telnet | `telnet` | — |

### Host utilities

| Action | ID | Notes |
| --- | --- | --- |
| Qwinsta | `qwinsta` | — |
| Rwinsta | `rwinsta` | — |
| MsInfo32 | `msinfo32` | — |
| DriverQuery | `driverquery` | — |
| SystemInfo | `systeminfo` | — |
| PsExec | `psexec` | — |
| PAExec | `paexec` | — |

### SYDI documentation

| Action | ID | Notes |
| --- | --- | --- |
| Go | `sydi` | Generate a DOC or XML inventory |

## Domain Scripts

Active Directory, Group Policy, replication, and domain health.

### Directory

| Action | ID | Notes |
| --- | --- | --- |
| Domain / Forest | `domain-info` | — |
| Domain Controllers | `domain-controllers` | — |
| FSMO Roles | `fsmo` | — |
| Trusts | `trusts` | — |
| Sites and Subnets | `sites` | — |
| OU Browser | `ou-tree` | — |
| AD Search | `ad-search` | — |
| AD Printers | `ad-printers` | — |

### Identity

| Action | ID | Notes |
| --- | --- | --- |
| Domain Users | `domain-users` | — |
| Domain Groups | `domain-groups` | — |
| Domain Computers | `domain-computers` | — |
| Locked Accounts | `locked-accounts` | — |
| Disabled Accounts | `disabled-accounts` | — |
| Password Expiring | `password-expiring` | — |
| Inactive Computers | `inactive-computers` | — |
| Privileged Groups | `privileged-groups` | — |
| Password Policy | `password-policy` | — |

### Policy and description

| Action | ID | Notes |
| --- | --- | --- |
| GPO List | `gpo-list` | — |
| GPO Report | `gpo-report` | — |
| GPUpdate | `gpupdate` | — |
| AD Description Query | `ad-desc-query` | — |
| AD Description Set | `ad-desc-set` | — |

### Infrastructure

| Action | ID | Notes |
| --- | --- | --- |
| Replication | `replication` | — |
| DNS Zones | `dns-zones` | — |
| SYSVOL / NETLOGON | `sysvol` | — |
| Time Sync | `time-sync` | — |
| KMS Information | `kms` | — |
| Domain Health Pulse | `domain-health` | — |

## Menus

### Arsenal

| Action | ID |
| --- | --- |
| Active Directory Query - Search Dialog | `ad-search` |
| Active Directory Query - Printers | `ad-printers` |
| Command Prompt | `launch-cmd` |
| PowerShell | `launch-powershell` |
| PowerShell ISE | `launch-ise` |
| Remote Desktop Connection | `launch-rdp` |
| Shutdown Gui | `shutdown-gui` |
| Internet Explorer | `launch-browser` |
| Terminal Admin (TsAdmin) | `launch-tsadmin` |
| Notepad | `launch-notepad` |
| Wordpad | `launch-wordpad` |
| SysInternals AdExplorer | `adexplorer` |
| Generate a password | `generate-password` |

### LocalHost

| Action | ID |
| --- | --- |
| Netstats | Listening ports | `netstat-listen` |
| PowerShell - Get Registered Snappin | `registered-snapins` |
| MMC.exe | `launch-mmc` |
| MMC - Computer Management | `mmc-compmgmt` |
| MMC - Services | `mmc-services` |
| System Properties | `launch-sysdm` |
| Device Manager | `launch-devmgmt` |
| Task Manager | `launch-taskmgr` |
| Regedit | `launch-regedit` |
| System Information (MSinfo32.exe) | `msinfo32` |
| Hosts File (Open) | `hosts-open` |
| Hosts File (Get content) | `hosts-local` |
| NetStat | `netstat` |
| Add/Remove Programs | `launch-appwiz` |
| Administrative Tools | `launch-admin-tools` |
| Authorization Manager | `launch-azman` |
| Certificate Manager | `launch-certmgr` |
| Add/Remove Programs - Windows Features | `launch-optionalfeatures` |
| Shared Folders | `launch-fsmgmt` |
| Performance Monitor | `launch-perfmon` |
| Network Connections | `launch-ncpa` |
| Group Policy Editor (local) | `launch-gpedit` |
| Local Users and Groups | `launch-lusrmgr` |
| Disk Management | `launch-diskmgmt` |
| Local Security Settings | `launch-secpol` |
| Component Services | `launch-comexp` |
| Scheduled Tasks | `launch-tasksched` |

### Scripts

| Action | ID |
| --- | --- |
| WMI Explorer | `wmi-explorer` |
| SYDI documentation | `sydi` |

### About

| Action | ID |
| --- | --- |
| About AetherOps | `about` |

## Target menu

| Action | ID |
| --- | --- |
| Ping | `ping` |
| RDP | `rdp` |
| Computer Management | `mmc-compmgmt` |
| Services | `mmc-services` |
| Events Viewer | `mmc-eventvwr` |
| Qwinsta | `qwinsta` |
| Rwinsta | `rwinsta` |

## Target check

| Action | ID |
| --- | --- |
| Check | `check` |
