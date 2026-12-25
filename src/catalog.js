export const MENUS = [
  {
    id: "arsenal",
    label: "Arsenal",
    items: [
      { id: "ad-search", label: "Active Directory Query - Search Dialog" },
      { id: "ad-printers", label: "Active Directory Query - Printers" },
      { id: "launch-cmd", label: "Command Prompt" },
      { id: "launch-powershell", label: "PowerShell" },
      { id: "launch-ise", label: "PowerShell ISE" },
      { id: "launch-rdp", label: "Remote Desktop Connection" },
      { id: "shutdown-gui", label: "Shutdown Gui" },
      { id: "launch-browser", label: "Internet Explorer" },
      { id: "launch-tsadmin", label: "Terminal Admin (TsAdmin)" },
      { id: "launch-notepad", label: "Notepad" },
      { id: "launch-wordpad", label: "Wordpad" },
      { id: "adexplorer", label: "SysInternals AdExplorer" },
      { id: "generate-password", label: "Generate a password" },
    ],
  },
  {
    id: "localhost",
    label: "LocalHost",
    items: [
      { id: "netstat-listen", label: "Netstats | Listening ports" },
      { id: "registered-snapins", label: "PowerShell - Get Registered Snappin" },
      { id: "launch-mmc", label: "MMC.exe" },
      { id: "mmc-compmgmt", label: "MMC - Computer Management" },
      { id: "mmc-services", label: "MMC - Services" },
      { id: "launch-sysdm", label: "System Properties" },
      { id: "launch-devmgmt", label: "Device Manager" },
      { id: "launch-taskmgr", label: "Task Manager" },
      { id: "launch-regedit", label: "Regedit" },
      { id: "msinfo32", label: "System Information (MSinfo32.exe)" },
      { id: "hosts-open", label: "Hosts File (Open)" },
      { id: "hosts-local", label: "Hosts File (Get content)" },
      { id: "netstat", label: "NetStat" },
      { id: "launch-appwiz", label: "Add/Remove Programs" },
      { id: "launch-admin-tools", label: "Administrative Tools" },
      { id: "launch-azman", label: "Authorization Manager" },
      { id: "launch-certmgr", label: "Certificate Manager" },
      { id: "launch-optionalfeatures", label: "Add/Remove Programs - Windows Features" },
      { id: "launch-fsmgmt", label: "Shared Folders" },
      { id: "launch-perfmon", label: "Performance Monitor" },
      { id: "launch-ncpa", label: "Network Connections" },
      { id: "launch-gpedit", label: "Group Policy Editor (local)" },
      { id: "launch-lusrmgr", label: "Local Users and Groups" },
      { id: "launch-diskmgmt", label: "Disk Management" },
      { id: "launch-secpol", label: "Local Security Settings" },
      { id: "launch-comexp", label: "Component Services" },
      { id: "launch-tasksched", label: "Scheduled Tasks" },
    ],
  },
  {
    id: "scripts",
    label: "Scripts",
    items: [
      { id: "wmi-explorer", label: "WMI Explorer" },
      { id: "sydi", label: "SYDI documentation" },
    ],
  },
  {
    id: "about",
    label: "About",
    items: [{ id: "about", label: "About AetherOps" }],
  },
];

export const CONTEXT_ACTIONS = [
  { id: "ping", label: "Ping" },
  { id: "rdp", label: "RDP" },
  { id: "mmc-compmgmt", label: "Computer Management" },
  { id: "mmc-services", label: "Services" },
  { id: "mmc-eventvwr", label: "Events Viewer" },
  { id: "qwinsta", label: "Qwinsta" },
  { id: "rwinsta", label: "Rwinsta" },
];

export const SECTIONS = [
  {
    id: "general",
    label: "General",
    hint: "Connectivity, sessions, consoles, and power.",
    groups: [
      {
        name: "Session and remote",
        actions: [
          { id: "ping", label: "Ping", hint: "ICMP reachability" },
          { id: "rdp", label: "Remote Desktop", hint: "Open an RDP session" },
          { id: "ps-remote", label: "PowerShell Remote", hint: "Enter a remoting session" },
          { id: "remote-assist", label: "Remote Assistance", hint: "Offer assistance" },
          { id: "ipconfig", label: "IP Config", hint: "Adapter and DNS summary" },
          { id: "c-share", label: "C$", hint: "Open the admin share" },
          { id: "gpupdate", label: "GPUpdate", hint: "Refresh Group Policy" },
          { id: "apps", label: "Apps", hint: "Installed applications" },
          { id: "send-command", label: "Send Command", hint: "Allowlisted remote command" },
          { id: "restart", label: "Restart", hint: "Restart the target", danger: true },
          { id: "shutdown", label: "Shutdown", hint: "Shut down the target", danger: true },
        ],
      },
      {
        name: "Management Console (MMC)",
        actions: [
          { id: "mmc-compmgmt", label: "Compmgmt" },
          { id: "mmc-services", label: "Services" },
          { id: "mmc-shares", label: "Shares" },
          { id: "mmc-eventvwr", label: "Event Vwr" },
        ],
      },
      {
        name: "Browser shortcuts",
        actions: [
          { id: "http", label: "HTTP", hint: "http://target" },
          { id: "https", label: "HTTPS", hint: "https://target" },
          { id: "ftp", label: "FTP", hint: "ftp://target" },
          { id: "hp-om", label: "HP", hint: "HP management page" },
          { id: "dell-om", label: "Dell OM", hint: "Dell OpenManage" },
        ],
      },
    ],
  },
  {
    id: "computer",
    label: "Computer & OS",
    hint: "Hardware, software, updates, and local identity.",
    groups: [
      {
        name: "Hardware",
        actions: [
          { id: "motherboard", label: "MotherBoard" },
          { id: "processor", label: "Processor" },
          { id: "memory", label: "Memory" },
          { id: "system-type", label: "System Type" },
          { id: "printers", label: "Printers" },
          { id: "usb", label: "USB Devices" },
        ],
      },
      {
        name: "Operating System / Software",
        actions: [
          { id: "applications", label: "Applications" },
          { id: "pagefile", label: "PageFile" },
          { id: "hosts-remote", label: "Hosts File" },
          { id: "startup", label: "Startup Commands" },
        ],
      },
      {
        name: "Computer Description",
        actions: [
          { id: "desc-query", label: "Query" },
          { id: "desc-set", label: "Set", hint: "Change the local description" },
        ],
      },
      {
        name: "Updates and Deployment",
        actions: [
          { id: "reporting-events", label: "ReportingEvents.log" },
          { id: "hotfix", label: "Get-HotFix" },
          { id: "wu-log", label: "WindowsUpdate.log" },
        ],
      },
      {
        name: "Remote Desktop",
        actions: [
          { id: "rdp-enable", label: "Enable" },
          { id: "rdp-disable", label: "Disable", danger: true },
        ],
      },
      {
        name: "Users and Groups",
        actions: [
          { id: "local-users", label: "Local Users" },
          { id: "local-groups", label: "Local Groups" },
        ],
      },
    ],
  },
  {
    id: "network",
    label: "Network",
    hint: "Adapters, routes, ports, and name resolution.",
    groups: [
      {
        name: "Diagnostics",
        actions: [
          { id: "connectivity", label: "Connectivity Tests", hint: "Registry, ping, RPC, RDP, WS-Man" },
          { id: "nic", label: "Network Interface" },
          { id: "ipconfig-net", label: "IPConfig" },
          { id: "test-port", label: "Test a Port", hint: "Default port 80" },
          { id: "route", label: "Route Table" },
          { id: "ip-calc", label: "IP Calculator" },
        ],
      },
    ],
  },
  {
    id: "processes",
    label: "Processes",
    hint: "Inventory, owners, command lines, and termination.",
    groups: [
      {
        name: "Process views",
        actions: [
          { id: "processes", label: "Processes" },
          { id: "processes-grid", label: "Processes - Grid View" },
          { id: "cmdline", label: "CommandLine" },
          { id: "cmdline-grid", label: "CommandLine - GridView" },
          { id: "proc-owners", label: "Owners" },
          { id: "proc-100mb", label: "+100MB Memory" },
          { id: "proc-hour", label: "Started in Last hour" },
          { id: "proc-terminate", label: "Terminate", danger: true },
        ],
      },
    ],
  },
  {
    id: "services",
    label: "Services",
    hint: "Query, start, stop, and health-check Windows services.",
    groups: [
      {
        name: "Service views",
        actions: [
          { id: "services", label: "Services" },
          { id: "services-grid", label: "Services - GridView" },
          { id: "services-running", label: "Running" },
          { id: "services-auto", label: "Automatic" },
          { id: "services-auto-down", label: "Auto and NOT Running" },
          { id: "services-nonstandard", label: "Non Standard User" },
          { id: "mmc-services", label: "MMC: Services.msc" },
        ],
      },
      {
        name: "Query / Start / Stop",
        actions: [
          { id: "svc-query", label: "Query" },
          { id: "svc-start", label: "Start" },
          { id: "svc-stop", label: "Stop", danger: true },
          { id: "svc-restart", label: "Restart", danger: true },
        ],
      },
    ],
  },
  {
    id: "disks",
    label: "Disk Drives",
    hint: "Volumes, partitions, mount points, and mapped drives.",
    groups: [
      {
        name: "Storage",
        actions: [
          { id: "disk-usage", label: "Disk Usage" },
          { id: "disk-physical", label: "Physical Disks" },
          { id: "disk-partition", label: "Partition" },
          { id: "disk-logical", label: "Logical Disk" },
          { id: "disk-mount", label: "MountPoint" },
          { id: "disk-rel", label: "Disk Relationship" },
          { id: "disk-mapped", label: "Mapped Drive" },
        ],
      },
    ],
  },
  {
    id: "shares",
    label: "Shares",
    hint: "SMB shares and the shared-folder console.",
    groups: [
      {
        name: "Shares",
        actions: [
          { id: "shares", label: "Shares" },
          { id: "shares-grid", label: "Shares - GridView" },
          { id: "mmc-shares", label: "MMC: Shares" },
        ],
      },
    ],
  },
  {
    id: "events",
    label: "Event Log",
    hint: "Recent events, log names, search, and reboot history.",
    groups: [
      {
        name: "Logs",
        actions: [
          { id: "events-last20", label: "Last20" },
          { id: "events-names", label: "LogNames" },
          { id: "events-search", label: "Search", hint: "Search event messages" },
          { id: "reboot-history", label: "Reboot History" },
          { id: "mmc-eventvwr", label: "MMC: Event Viewer" },
        ],
      },
    ],
  },
  {
    id: "tools",
    label: "External Tools",
    hint: "Classic admin utilities and documentation scripts.",
    groups: [
      {
        name: "Network utilities",
        actions: [
          { id: "tool-ping", label: "Ping" },
          { id: "pathping", label: "PathPing" },
          { id: "tracert", label: "Tracert" },
          { id: "nslookup", label: "NsLookup" },
          { id: "telnet", label: "Telnet" },
        ],
      },
      {
        name: "Host utilities",
        actions: [
          { id: "qwinsta", label: "Qwinsta" },
          { id: "rwinsta", label: "Rwinsta" },
          { id: "msinfo32", label: "MsInfo32" },
          { id: "driverquery", label: "DriverQuery" },
          { id: "systeminfo", label: "SystemInfo" },
          { id: "psexec", label: "PsExec" },
          { id: "paexec", label: "PAExec" },
        ],
      },
      {
        name: "SYDI documentation",
        actions: [{ id: "sydi", label: "Go", hint: "Generate a DOC or XML inventory" }],
      },
    ],
  },
  {
    id: "domain",
    label: "Domain Scripts",
    hint: "Active Directory, Group Policy, replication, and domain health.",
    groups: [
      {
        name: "Directory",
        actions: [
          { id: "domain-info", label: "Domain / Forest" },
          { id: "domain-controllers", label: "Domain Controllers" },
          { id: "fsmo", label: "FSMO Roles" },
          { id: "trusts", label: "Trusts" },
          { id: "sites", label: "Sites and Subnets" },
          { id: "ou-tree", label: "OU Browser" },
          { id: "ad-search", label: "AD Search" },
          { id: "ad-printers", label: "AD Printers" },
        ],
      },
      {
        name: "Identity",
        actions: [
          { id: "domain-users", label: "Domain Users" },
          { id: "domain-groups", label: "Domain Groups" },
          { id: "domain-computers", label: "Domain Computers" },
          { id: "locked-accounts", label: "Locked Accounts" },
          { id: "disabled-accounts", label: "Disabled Accounts" },
          { id: "password-expiring", label: "Password Expiring" },
          { id: "inactive-computers", label: "Inactive Computers" },
          { id: "privileged-groups", label: "Privileged Groups" },
          { id: "password-policy", label: "Password Policy" },
        ],
      },
      {
        name: "Policy and description",
        actions: [
          { id: "gpo-list", label: "GPO List" },
          { id: "gpo-report", label: "GPO Report" },
          { id: "gpupdate", label: "GPUpdate" },
          { id: "ad-desc-query", label: "AD Description Query" },
          { id: "ad-desc-set", label: "AD Description Set" },
        ],
      },
      {
        name: "Infrastructure",
        actions: [
          { id: "replication", label: "Replication" },
          { id: "dns-zones", label: "DNS Zones" },
          { id: "sysvol", label: "SYSVOL / NETLOGON" },
          { id: "time-sync", label: "Time Sync" },
          { id: "kms", label: "KMS Information" },
          { id: "domain-health", label: "Domain Health Pulse" },
        ],
      },
    ],
  },
  {
    id: "settings",
    label: "Settings",
    hint: "Themes, confirmations, inventory, and display.",
    groups: [],
  },
];

export function allActions() {
  const map = new Map();
  for (const section of SECTIONS) {
    for (const group of section.groups) {
      for (const action of group.actions) {
        map.set(action.id, { ...action, section: section.label });
      }
    }
  }
  for (const menu of MENUS) {
    for (const item of menu.items) {
      if (!map.has(item.id)) map.set(item.id, { ...item, section: menu.label });
    }
  }
  for (const item of CONTEXT_ACTIONS) {
    if (!map.has(item.id)) map.set(item.id, { ...item, section: "Target menu" });
  }
  map.set("check", { id: "check", label: "Check", section: "Target" });
  return [...map.values()];
}
