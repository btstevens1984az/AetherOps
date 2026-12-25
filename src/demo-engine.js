const SAMPLE = {
  "DC01": host("DC01", "Windows Server 2022 Datacenter", "192.0.2.10", "Domain Controller", 41),
  "FILE01": host("FILE01", "Windows Server 2019 Standard", "192.0.2.21", "File Server", 18),
  "SQL01": host("SQL01", "Windows Server 2022 Standard", "192.0.2.31", "SQL Server", 9),
  "WS01": host("WS01", "Windows 11 Enterprise 24H2", "192.0.2.41", "Finance workstation", 3),
  "WS02": host("WS02", "Windows 11 Enterprise 24H2", "192.0.2.42", "Engineering workstation", 1),
  "LAP01": host("LAP01", "Windows 11 Pro 23H2", "192.0.2.51", "Sales laptop", 0),
};

function host(name, os, ip, role, upDays) {
  return {
    name,
    os,
    ip,
    role,
    upDays,
    domain: "EXAMPLE.TEST",
    user: "EXAMPLE\\svc.ops",
    permission: true,
    rdp: /^(DC|FILE|SQL|WS|LAP)/.test(name),
    psremoting: true,
    description: `${role} managed by AetherOps`,
  };
}

function resolve(computer) {
  const key = String(computer || "").trim().toUpperCase();
  if (SAMPLE[key]) return SAMPLE[key];
  return host(key || "LOCALHOST", "Windows 11 Enterprise 24H2", "192.0.2.99", "Unlisted host", 2);
}

function table(title, columns, rows, note) {
  return { title, kind: "table", columns, rows, note };
}
function text(title, body, note) {
  return { title, kind: "text", text: body, note };
}

function servicesFor(h) {
  const base = [
    ["BITS", "Background Intelligent Transfer", "Running", "Automatic", "LocalSystem"],
    ["Dnscache", "DNS Client", "Running", "Automatic", "NT AUTHORITY\\NetworkService"],
    ["EventLog", "Windows Event Log", "Running", "Automatic", "LocalSystem"],
    ["LanmanServer", "Server", "Running", "Automatic", "LocalSystem"],
    ["Spooler", "Print Spooler", "Running", "Automatic", "LocalSystem"],
    ["WinRM", "Windows Remote Management", h.psremoting ? "Running" : "Stopped", "Automatic", "NT AUTHORITY\\NetworkService"],
    ["wuauserv", "Windows Update", "Running", "Manual", "LocalSystem"],
    ["TermService", "Remote Desktop Services", h.rdp ? "Running" : "Stopped", "Manual", "NT AUTHORITY\\NetworkService"],
  ];
  if (h.name.startsWith("DC")) {
    base.push(["NTDS", "Active Directory Domain Services", "Running", "Automatic", "LocalSystem"]);
    base.push(["DNS", "DNS Server", "Running", "Automatic", "LocalSystem"]);
    base.push(["Netlogon", "Netlogon", "Running", "Automatic", "LocalSystem"]);
  }
  if (h.name.includes("SQL")) base.push(["MSSQLSERVER", "SQL Server", "Running", "Automatic", "NT Service\\MSSQLSERVER"]);
  return base;
}

function processesFor(h) {
  return [
    ["4", "System", "NT AUTHORITY\\SYSTEM", "12.4", "n/a"],
    ["812", "lsass.exe", "NT AUTHORITY\\SYSTEM", "48.1", "C:\\Windows\\system32\\lsass.exe"],
    ["1044", "svchost.exe", "NT AUTHORITY\\SYSTEM", "36.8", "C:\\Windows\\system32\\svchost.exe -k netsvcs"],
    ["2210", "explorer.exe", `${h.domain.split(".")[0]}\\user01`, "112.6", "C:\\Windows\\Explorer.EXE"],
    ["3188", "MsMpEng.exe", "NT AUTHORITY\\SYSTEM", "186.2", "C:\\ProgramData\\Microsoft\\Windows Defender\\MsMpEng.exe"],
    ["4412", "pwsh.exe", `${h.domain.split(".")[0]}\\user01`, "94.5", "C:\\Program Files\\PowerShell\\7\\pwsh.exe"],
  ];
}

function launchNote(tool, h) {
  return text(
    tool,
    `${tool} is a local Windows console.\nIn live mode on an admin workstation, AetherOps opens ${tool} against ${h.name}.\nThis preview is running sample data, so the launch is recorded here instead of starting a Windows process.`,
    "Sample session"
  );
}

export function checkHost(computer) {
  const h = resolve(computer);
  return {
    host: h,
    ping: true,
    permission: h.permission,
    rdp: h.rdp ? "OPEN" : "CLOSED",
    psremoting: h.psremoting ? "OPEN" : "CLOSED",
    os: h.os,
    uptime: `${h.upDays} Days ${4 + (h.upDays % 7)} Hours 12 Minutes`,
  };
}

export function runAction(id, ctx) {
  const h = resolve(ctx.computer);
  const service = (ctx.service || "WinRM").trim() || "WinRM";
  const processName = (ctx.process || "notepad.exe").trim() || "notepad.exe";
  const port = Number(ctx.port || 80);
  const query = (ctx.query || "error").trim() || "error";
  const description = (ctx.description || `${h.role} refreshed ${new Date().toISOString().slice(0, 10)}`).trim();
  const command = (ctx.command || "hostname").trim() || "hostname";

  switch (id) {
    case "check": {
      const c = checkHost(h.name);
      return table("Host check", ["Check", "Result"], [
        ["Ping", c.ping ? "OK" : "FAIL"],
        ["Permission", c.permission ? "OK" : "FAIL"],
        ["RDP", c.rdp],
        ["PSRemoting", c.psremoting],
        ["OS", c.os],
        ["Uptime", c.uptime],
      ]);
    }
    case "ping":
    case "tool-ping":
      return text("Ping", `Pinging ${h.name} [${h.ip}] with 32 bytes of data:\nReply from ${h.ip}: bytes=32 time=1ms TTL=128\nReply from ${h.ip}: bytes=32 time=1ms TTL=128\nReply from ${h.ip}: bytes=32 time=2ms TTL=128\n\nPackets: Sent = 3, Received = 3, Lost = 0 (0% loss)`);
    case "rdp":
    case "launch-rdp":
      return launchNote(`mstsc /v:${h.name}`, h);
    case "ps-remote":
      return text("PowerShell Remote", `Enter-PSSession -ComputerName ${h.name}\n[ ${h.name} ]: PS C:\\Users\\user01\\Documents>`);
    case "remote-assist":
      return launchNote("Remote Assistance", h);
    case "ipconfig":
    case "ipconfig-net":
      return table("IP configuration", ["Name", "IPv4", "Prefix", "Gateway", "MAC", "DNS"], [
        [`${h.name} Ethernet`, h.ip, "24", "192.0.2.1", "00-50-56-A1-22-10", "192.0.2.10, 192.0.2.11"],
        ["Loopback", "127.0.0.1", "8", "", "", ""],
      ]);
    case "c-share":
      return text("C$", `\\\\${h.name}\\c$\nWindows\nProgram Files\nUsers\nTemp`);
    case "gpupdate":
      return text("GPUpdate", `Updating policy...\nComputer Policy update has completed successfully.\nUser Policy update has completed successfully.\nTarget: ${h.name}`);
    case "apps":
    case "applications":
      return table("Installed applications", ["Name", "Vendor", "Version"], [
        ["Microsoft 365 Apps for enterprise", "Microsoft Corporation", "16.0.19127.20156"],
        ["Microsoft Edge", "Microsoft Corporation", "131.0.2903.86"],
        ["PowerShell 7-x64", "Microsoft Corporation", "7.4.6"],
        ["CrowdStrike Falcon Sensor", "CrowdStrike", "7.18.18806.0"],
        ["7-Zip 24.08 (x64)", "Igor Pavlov", "24.08"],
      ]);
    case "send-command": {
      const allowed = ["hostname", "whoami", "ipconfig", "systeminfo"];
      const verb = command.split(/\s+/)[0].toLowerCase();
      if (!allowed.includes(verb)) {
        return text("Send Command", `Only these sample commands are available in this preview: ${allowed.join(", ")}.\nRequested: ${command}`);
      }
      if (verb === "hostname") return text("Send Command", h.name);
      if (verb === "whoami") return text("Send Command", h.user);
      if (verb === "ipconfig") return runAction("ipconfig", ctx);
      return text("Send Command", `Host Name: ${h.name}\nOS Name: ${h.os}\nDomain: ${h.domain}`);
    }
    case "restart":
      return text("Restart", `${h.name} restart was accepted in this sample session.\nLive mode requires confirmation and admin rights on the target.`);
    case "shutdown":
      return text("Shutdown", `${h.name} shutdown was accepted in this sample session.\nLive mode requires confirmation and admin rights on the target.`);
    case "mmc-compmgmt":
      return launchNote("compmgmt.msc", h);
    case "mmc-services":
      return launchNote("services.msc", h);
    case "mmc-shares":
      return launchNote("fsmgmt.msc", h);
    case "mmc-eventvwr":
      return launchNote("eventvwr.msc", h);
    case "http":
      return text("HTTP", `http://${h.name}\nSample response: 200 OK\nTitle: ${h.role}`);
    case "https":
      return text("HTTPS", `https://${h.name}\nSample response: 200 OK\nCertificate: CN=${h.name}.${h.domain.toLowerCase()}`);
    case "ftp":
      return text("FTP", `ftp://${h.name}\nSample banner: 220 ${h.name} Microsoft FTP Service`);
    case "hp-om":
      return text("HP management", `https://${h.name}:2381\nSample iLO / HP System Management page for ${h.name}`);
    case "dell-om":
      return text("Dell OpenManage", `https://${h.name}:1311\nSample OpenManage Server Administrator page for ${h.name}`);
    case "motherboard":
      return table("Motherboard", ["Property", "Value"], [
        ["Manufacturer", "Dell Inc."],
        ["Product", ["DC01","DC02","DC03","FILE01","SQL01","KMS01"].includes(h.name) ? "PowerEdge R650" : "Latitude 5540"],
        ["Serial", `${h.name}-SN-44821`],
        ["BIOS", "2.14.1"],
      ]);
    case "processor":
      return table("Processor", ["Name", "Cores", "Logical", "Max MHz"], [
        [["DC01","DC02","DC03","FILE01","SQL01","KMS01"].includes(h.name) ? "Intel Xeon Gold 6330" : "Intel Core i7-1365U", ["DC01","DC02","DC03","FILE01","SQL01","KMS01"].includes(h.name) ? "28" : "10", ["DC01","DC02","DC03","FILE01","SQL01","KMS01"].includes(h.name) ? "56" : "12", "3200"],
      ]);
    case "memory":
      return table("Memory", ["Slot", "Capacity", "Speed", "Manufacturer"], [
        ["DIMM A1", ["DC01","DC02","DC03","FILE01","SQL01","KMS01"].includes(h.name) ? "32 GB" : "8 GB", "3200", "Samsung"],
        ["DIMM B1", ["DC01","DC02","DC03","FILE01","SQL01","KMS01"].includes(h.name) ? "32 GB" : "8 GB", "3200", "Samsung"],
      ]);
    case "system-type":
      return table("System type", ["Property", "Value"], [
        ["System Type", "x64-based PC"],
        ["Chassis", h.name.startsWith("LAP") ? "Laptop" : ["DC01","DC02","DC03","FILE01","SQL01","KMS01"].includes(h.name) ? "Rack Mount" : "Desktop"],
        ["Domain Role", h.name.startsWith("DC") ? "Primary DC" : "Member workstation/server"],
      ]);
    case "printers":
      return table("Printers", ["Name", "Port", "Driver", "Shared"], [
        ["PRINT01", "IP_192.0.2.80", "HP Universal PCL 6", "Yes"],
        ["Microsoft Print to PDF", "PORTPROMPT:", "Microsoft Print To PDF", "No"],
      ]);
    case "usb":
      return table("USB devices", ["Name", "Device ID", "Status"], [
        ["USB Root Hub", "USB\\ROOT_HUB30", "OK"],
        ["HID Keyboard", "USB\\VID_413C&PID_2113", "OK"],
        ["Mass Storage", "USB\\VID_0781&PID_5583", "OK"],
      ]);
    case "pagefile":
      return table("Page file", ["Name", "Initial MB", "Maximum MB", "Current MB"], [
        ["C:\\pagefile.sys", "4096", "8192", "4210"],
      ]);
    case "hosts-remote":
    case "hosts-local":
    case "hosts-open":
      return text("Hosts file", `# ${h.name} hosts\n127.0.0.1 localhost\n::1 localhost\n192.0.2.10 dc01.example.test dc01\n192.0.2.80 print01`);
    case "startup":
      return table("Startup commands", ["Name", "Command", "Location"], [
        ["SecurityHealth", "C:\\Windows\\system32\\SecurityHealthSystray.exe", "HKLM\\Run"],
        ["OneDrive", "C:\\Program Files\\Microsoft OneDrive\\OneDrive.exe /background", "HKCU\\Run"],
      ]);
    case "desc-query":
      return text("Computer description", `${h.name}\n${h.description}`);
    case "desc-set":
      h.description = description;
      return text("Computer description", `Updated local description on ${h.name}:\n${h.description}`);
    case "reporting-events":
      return text("ReportingEvents.log", `2026-12-24 02:14:11  Success  Installation  KB5049981\n2026-12-18 02:11:44  Success  Download      KB5049981\n2026-12-11 02:09:02  Success  Installation  KB5048685`);
    case "hotfix":
      return table("Hotfixes", ["HotFixID", "Description", "InstalledOn"], [
        ["KB5049981", "Security Update", "12/24/2026"],
        ["KB5048685", "Cumulative Update", "12/11/2026"],
        ["KB5034441", "Update", "11/20/2026"],
      ]);
    case "wu-log":
      return text("WindowsUpdate.log", `2026/12/24 02:14:08 Agent  * END * Finding updates\n2026/12/24 02:14:11 Agent  Install succeeded for KB5049981\n2026/12/24 02:14:12 Agent  Idle timer started`);
    case "rdp-enable":
      h.rdp = true;
      return text("Remote Desktop", `Remote Desktop enabled on ${h.name}.`);
    case "rdp-disable":
      h.rdp = false;
      return text("Remote Desktop", `Remote Desktop disabled on ${h.name}.`);
    case "local-users":
      return table("Local users", ["Name", "Enabled", "Last logon"], [
        ["Administrator", "False", "Never"],
        ["user01", "True", "2026-12-25 08:12"],
        ["Guest", "False", "Never"],
      ]);
    case "local-groups":
      return table("Local groups", ["Name", "Members"], [
        ["Administrators", "Administrator, EXAMPLE\\Domain Admins, user01"],
        ["Remote Desktop Users", "EXAMPLE\\Helpdesk"],
        ["Users", "EXAMPLE\\Domain Users"],
      ]);
    case "connectivity":
      return table("Connectivity tests", ["Test", "Result"], [
        ["Ping", "OK"],
        ["Remote registry", "OK"],
        ["RPC", "OK"],
        ["RDP 3389", h.rdp ? "OPEN" : "CLOSED"],
        ["WS-Man 5985", "OPEN"],
        ["SMB 445", "OPEN"],
      ]);
    case "nic":
      return table("Network interfaces", ["Name", "Status", "Speed", "MAC", "IPv4"], [
        ["Ethernet", "Up", "1 Gbps", "00-50-56-A1-22-10", h.ip],
        ["Loopback", "Up", "", "", "127.0.0.1"],
      ]);
    case "test-port":
      return text("Port test", `TcpTestSucceeded : ${[80, 443, 445, 3389, 5985].includes(port) || port === 80}\nComputerName     : ${h.name}\nRemotePort       : ${port}`);
    case "route":
      return text("Route table", `Network Destination    Netmask          Gateway       Interface\n0.0.0.0                0.0.0.0          192.0.2.1    ${h.ip}\n192.0.2.0             255.255.255.0    On-link       ${h.ip}\n127.0.0.0              255.0.0.0        On-link       127.0.0.1`);
    case "ip-calc": {
      const ip = ctx.calcIp || h.ip;
      const prefix = Number(ctx.calcPrefix || 24);
      return table("IP calculator", ["Field", "Value"], [
        ["Address", ip],
        ["Prefix", String(prefix)],
        ["Mask", prefix === 24 ? "255.255.255.0" : `/${prefix}`],
        ["Network", ip.split(".").slice(0, 3).concat("0").join(".")],
        ["Broadcast", ip.split(".").slice(0, 3).concat("255").join(".")],
        ["Usable hosts", prefix === 24 ? "254" : String(Math.max(0, 2 ** (32 - prefix) - 2))],
      ]);
    }
    case "processes":
    case "processes-grid":
      return table("Processes", ["PID", "Name", "Owner", "Memory MB", "Command"], processesFor(h));
    case "cmdline":
    case "cmdline-grid":
      return table("Process command lines", ["PID", "Name", "Command"], processesFor(h).map((r) => [r[0], r[1], r[4]]));
    case "proc-owners":
      return table("Process owners", ["PID", "Name", "Owner"], processesFor(h).map((r) => [r[0], r[1], r[2]]));
    case "proc-100mb":
      return table("Processes over 100 MB", ["PID", "Name", "Memory MB"], processesFor(h).filter((r) => Number(r[3]) >= 100).map((r) => [r[0], r[1], r[3]]));
    case "proc-hour":
      return table("Started in the last hour", ["PID", "Name", "Started"], [
        ["4412", "pwsh.exe", "2026-12-25 12:18"],
        ["4601", "notepad.exe", "2026-12-25 12:41"],
      ]);
    case "proc-terminate":
      return text("Terminate process", `Stop request sent for ${processName} on ${h.name}.`);
    case "services":
    case "services-grid":
      return table("Services", ["Name", "Display", "Status", "Start", "Account"], servicesFor(h));
    case "services-running":
      return table("Running services", ["Name", "Display", "Status"], servicesFor(h).filter((s) => s[2] === "Running").map((s) => s.slice(0, 3)));
    case "services-auto":
      return table("Automatic services", ["Name", "Display", "Start"], servicesFor(h).filter((s) => s[3] === "Automatic").map((s) => [s[0], s[1], s[3]]));
    case "services-auto-down":
      return table("Automatic and not running", ["Name", "Display", "Status"], [["ExampleAgent", "Legacy inventory agent", "Stopped"]]);
    case "services-nonstandard":
      return table("Non-standard service accounts", ["Name", "Account"], [["MSSQLSERVER", "NT Service\\MSSQLSERVER"], ["BackupExec", "EXAMPLE\\svc.backup"]]);
    case "svc-query":
      return table("Service query", ["Property", "Value"], [
        ["Name", service],
        ["Status", servicesFor(h).find((s) => s[0].toLowerCase() === service.toLowerCase())?.[2] || "Running"],
        ["Start type", "Automatic"],
        ["Account", "LocalSystem"],
      ]);
    case "svc-start":
      return text("Start service", `${service} started on ${h.name}.`);
    case "svc-stop":
      return text("Stop service", `${service} stopped on ${h.name}.`);
    case "svc-restart":
      return text("Restart service", `${service} restarted on ${h.name}.`);
    case "disk-usage":
      return table("Disk usage", ["Drive", "Used GB", "Free GB", "Size GB", "% Free"], [
        ["C:", "186", "70", "256", "27"],
        ["D:", ["DC01","DC02","DC03","FILE01","SQL01","KMS01"].includes(h.name) ? "640" : "0", ["DC01","DC02","DC03","FILE01","SQL01","KMS01"].includes(h.name) ? "384" : "0", ["DC01","DC02","DC03","FILE01","SQL01","KMS01"].includes(h.name) ? "1024" : "0", ["DC01","DC02","DC03","FILE01","SQL01","KMS01"].includes(h.name) ? "38" : "0"],
      ]);
    case "disk-physical":
      return table("Physical disks", ["Index", "Model", "Size GB", "Bus"], [
        ["0", ["DC01","DC02","DC03","FILE01","SQL01","KMS01"].includes(h.name) ? "DELL PERC H755" : "NVMe Samsung 980", ["DC01","DC02","DC03","FILE01","SQL01","KMS01"].includes(h.name) ? "1024" : "512", ["DC01","DC02","DC03","FILE01","SQL01","KMS01"].includes(h.name) ? "SAS" : "NVMe"],
      ]);
    case "disk-partition":
      return table("Partitions", ["Disk", "Partition", "Size GB", "Type"], [
        ["0", "1", "0.5", "EFI"],
        ["0", "2", "255", "NTFS"],
      ]);
    case "disk-logical":
      return table("Logical disks", ["Device", "FS", "Size GB", "Free GB"], [
        ["C:", "NTFS", "256", "70"],
        ["D:", "NTFS", ["DC01","DC02","DC03","FILE01","SQL01","KMS01"].includes(h.name) ? "1024" : "0", ["DC01","DC02","DC03","FILE01","SQL01","KMS01"].includes(h.name) ? "384" : "0"],
      ]);
    case "disk-mount":
      return table("Mount points", ["Volume", "Path"], [["\\\\?\\Volume{8c1a}\\", "C:\\"], ["\\\\?\\Volume{91bb}\\", "D:\\"]]);
    case "disk-rel":
      return table("Disk relationship", ["Disk", "Partition", "Volume"], [["PhysicalDisk0", "Partition2", "C:"], ["PhysicalDisk0", "Partition3", "D:"]]);
    case "disk-mapped":
      return table("Mapped drives", ["Drive", "Path"], [["H:", "\\\\FILE01\\Home"], ["S:", "\\\\FILE01\\Shared"]]);
    case "shares":
    case "shares-grid":
      return table("Shares", ["Name", "Path", "Description"], [
        ["ADMIN$", "C:\\Windows", "Remote Admin"],
        ["C$", "C:\\", "Default share"],
        ["IPC$", "", "Remote IPC"],
        ...(h.name.includes("FILE") ? [["Shared", "D:\\Shared", "Department share"], ["Home", "D:\\Home", "Home folders"]] : []),
      ]);
    case "events-last20":
      return table("Last events", ["Time", "Log", "Level", "Source", "Message"], [
        ["12:41:08", "System", "Information", "Service Control Manager", "The Windows Update service entered the running state."],
        ["12:18:44", "System", "Warning", "Time-Service", "The time service has not synchronized in 12 hours."],
        ["08:12:01", "Security", "Information", "Microsoft-Windows-Security-Auditing", "An account was successfully logged on."],
        ["02:14:11", "System", "Information", "Microsoft-Windows-WindowsUpdateClient", "Installation Successful: KB5049981"],
      ]);
    case "events-names":
      return table("Log names", ["Log", "Records", "Max MB"], [
        ["Application", "18442", "20"],
        ["Security", "90211", "128"],
        ["System", "22108", "20"],
        ["Microsoft-Windows-Windows Defender/Operational", "6402", "16"],
      ]);
    case "events-search":
      return table("Event search", ["Time", "Log", "Message"], [
        ["12:18:44", "System", `Match for "${query}": The time service has not synchronized.`],
        ["07:02:19", "Application", `Match for "${query}": Backup completed with warnings.`],
      ]);
    case "reboot-history":
      return table("Reboot history", ["Time", "Reason"], [
        ["2026-12-24 02:18", "Windows Update"],
        ["2026-12-11 02:12", "Windows Update"],
        ["2026-11-20 21:04", "Administrator restart"],
      ]);
    case "pathping":
      return text("PathPing", `Tracing route to ${h.name} [${h.ip}]\n1  192.0.2.1  1ms\n2  ${h.ip}  2ms\nComputing statistics for 25 seconds...\nSource to Here   This Node/Link\nHop  RTT  Lost/Sent = Pct  Address\n2    2ms     0/ 100 =  0%  ${h.ip}`);
    case "tracert":
      return text("Tracert", `Tracing route to ${h.name} [${h.ip}]\n1    <1 ms    192.0.2.1\n2     1 ms    ${h.ip}\nTrace complete.`);
    case "nslookup":
      return text("NsLookup", `Server: dc01.example.test\nAddress: 192.0.2.10\n\nName: ${h.name.toLowerCase()}.example.test\nAddress: ${h.ip}`);
    case "telnet":
      return text("Telnet", `Connecting to ${h.name} on port ${port}...\nSample result: ${port === 23 ? "connected" : "port closed in sample data"}.`);
    case "qwinsta":
      return table("Sessions", ["Session", "User", "ID", "State"], [
        ["services", "", "0", "Disc"],
        ["console", "user01", "1", "Active"],
        ["rdp-tcp#12", "user02", "2", "Active"],
      ]);
    case "rwinsta":
      return text("Rwinsta", `Reset session request recorded for ${h.name}.`);
    case "msinfo32":
    case "systeminfo":
      return text(id === "msinfo32" ? "MsInfo32" : "SystemInfo", `Host Name: ${h.name}\nOS Name: ${h.os}\nOS Version: 10.0.26100\nSystem Manufacturer: Dell Inc.\nDomain: ${h.domain}\nTotal Physical Memory: ${["DC01","DC02","DC03","FILE01","SQL01","KMS01"].includes(h.name) ? "64 GB" : "16 GB"}\nTime Zone: UTC`);
    case "driverquery":
      return table("Drivers", ["Module", "Display", "Type"], [
        ["ACPI", "Microsoft ACPI Driver", "Kernel"],
        ["NDIS", "NDIS System Driver", "Kernel"],
        ["iaStorAC", "Intel RST", "Kernel"],
      ]);
    case "psexec":
    case "paexec":
      return text(id === "psexec" ? "PsExec" : "PAExec", `${id === "psexec" ? "PsExec" : "PAExec"} remote shell is a local Windows tool.\nThis preview records the request for ${h.name} and does not start a remote process.`);
    case "sydi":
      return text("SYDI", `SYDI inventory generated for ${h.name}.\nFormat: ${ctx.sydiFormat || "DOC"}\nArguments: ${ctx.sydiArgs || "-wabefghipPqrsu -racdklp"}\nSaved to the operator desktop in live Windows mode.`);
    case "wmi-explorer":
      return text("WMI Explorer", `WMI classes available on ${h.name}:\nWin32_ComputerSystem\nWin32_OperatingSystem\nWin32_Service\nWin32_LogicalDisk`);
    case "generate-password": {
      const alphabet = "ABCDEFGHJKLMNPQRSTUVWXYZabcdefghijkmnopqrstuvwxyz23456789!@#$%";
      const bytes = crypto.getRandomValues(new Uint8Array(20));
      const password = [...bytes].map((b) => alphabet[b % alphabet.length]).join("");
      return text("Generated password", password, "Shown once. Not written to the activity log.");
    }
    case "about":
      return text("About AetherOps", "AetherOps 1.0\nWindows and domain operations console.\nThemes, inventory, and every classic workstation action, plus a Domain Scripts workbench.\nThis preview uses sample fleet data so every control can be exercised without a live domain.");
    case "launch-cmd":
      return launchNote("cmd.exe", h);
    case "launch-powershell":
      return launchNote("powershell.exe", h);
    case "launch-ise":
      return launchNote("powershell_ise.exe", h);
    case "shutdown-gui":
      return launchNote("shutdown /i", h);
    case "launch-browser":
      return launchNote("browser", h);
    case "launch-tsadmin":
      return launchNote("tsadmin.msc", h);
    case "launch-notepad":
      return launchNote("notepad.exe", h);
    case "launch-wordpad":
      return launchNote("wordpad.exe", h);
    case "adexplorer":
      return launchNote("ADExplorer.exe", h);
    case "netstat-listen":
    case "netstat":
      return table("Listening ports", ["Proto", "Local", "State", "PID"], [
        ["TCP", "0.0.0.0:135", "LISTENING", "980"],
        ["TCP", "0.0.0.0:445", "LISTENING", "4"],
        ["TCP", "0.0.0.0:3389", h.rdp ? "LISTENING" : "CLOSED", "1204"],
        ["TCP", "0.0.0.0:5985", "LISTENING", "4"],
      ]);
    case "registered-snapins":
      return table("Registered snap-ins", ["Name", "Version"], [
        ["Microsoft.PowerShell.Management", "7.4.6"],
        ["ActiveDirectory", "1.0.1.0"],
        ["GroupPolicy", "1.0.0.0"],
      ]);
    case "launch-mmc":
      return launchNote("mmc.exe", h);
    case "launch-sysdm":
      return launchNote("sysdm.cpl", h);
    case "launch-devmgmt":
      return launchNote("devmgmt.msc", h);
    case "launch-taskmgr":
      return launchNote("taskmgr.exe", h);
    case "launch-regedit":
      return launchNote("regedit.exe", h);
    case "launch-appwiz":
      return launchNote("appwiz.cpl", h);
    case "launch-admin-tools":
      return launchNote("Administrative Tools", h);
    case "launch-azman":
      return launchNote("azman.msc", h);
    case "launch-certmgr":
      return launchNote("certmgr.msc", h);
    case "launch-optionalfeatures":
      return launchNote("optionalfeatures.exe", h);
    case "launch-fsmgmt":
      return launchNote("fsmgmt.msc", h);
    case "launch-perfmon":
      return launchNote("perfmon.msc", h);
    case "launch-ncpa":
      return launchNote("ncpa.cpl", h);
    case "launch-gpedit":
      return launchNote("gpedit.msc", h);
    case "launch-lusrmgr":
      return launchNote("lusrmgr.msc", h);
    case "launch-diskmgmt":
      return launchNote("diskmgmt.msc", h);
    case "launch-secpol":
      return launchNote("secpol.msc", h);
    case "launch-comexp":
      return launchNote("comexp.msc", h);
    case "launch-tasksched":
      return launchNote("taskschd.msc", h);
    case "domain-info":
      return table("Domain / forest", ["Property", "Value"], [
        ["Forest", "example.test"],
        ["Domain", "EXAMPLE.TEST"],
        ["NetBIOS", "EXAMPLE"],
        ["Mode", "Windows2016Domain"],
        ["PDC", "DC01"],
      ]);
    case "domain-controllers":
      return table("Domain controllers", ["Name", "Site", "IP", "OS", "GC"], [
        ["DC01", "SITE-A", "192.0.2.10", "Windows Server 2022", "Yes"],
        ["DC02", "SITE-A", "192.0.2.11", "Windows Server 2022", "Yes"],
        ["DC03", "SITE-B", "198.51.100.10", "Windows Server 2019", "Yes"],
      ]);
    case "fsmo":
      return table("FSMO roles", ["Role", "Holder"], [
        ["Schema master", "DC01.example.test"],
        ["Domain naming master", "DC01.example.test"],
        ["PDC emulator", "DC01.example.test"],
        ["RID master", "DC02.example.test"],
        ["Infrastructure master", "DC02.example.test"],
      ]);
    case "trusts":
      return table("Trusts", ["Name", "Direction", "Type"], [
        ["partner.example.test", "Bidirectional", "Forest"],
        ["legacy.example.test", "Outbound", "External"],
      ]);
    case "sites":
      return table("Sites and subnets", ["Site", "Subnet", "DCs"], [
        ["SITE-A", "192.0.2.0/24", "DC01, DC02"],
        ["SITE-B", "198.51.100.0/24", "DC03"],
      ]);
    case "ou-tree":
      return text("OU browser", "example.test\n├─ Domain Controllers\n├─ HQ\n│  ├─ Servers\n│  ├─ Workstations\n│  └─ Users\n└─ DR\n   └─ Servers");
    case "ad-search":
      return table("AD search", ["Name", "Class", "DN"], [
        [query || "user01", "user", `CN=${query || "user01"},OU=Users,OU=HQ,DC=example,DC=test`],
        ["FILE01", "computer", "CN=FILE01,OU=Servers,OU=HQ,DC=example,DC=test"],
      ]);
    case "ad-printers":
      return table("AD printers", ["Name", "Server", "Location"], [
        ["PRINT01", "FILE01", "Building A floor 4"],
        ["PRINT02", "FILE01", "Building A lobby"],
      ]);
    case "domain-users":
      return table("Domain users", ["SamAccountName", "Enabled", "Department"], [
        ["user01", "True", "IT"],
        ["user02", "True", "IT"],
        ["user04", "True", "Finance"],
        ["user05", "False", "Vendor"],
      ]);
    case "domain-groups":
      return table("Domain groups", ["Name", "Scope", "Members"], [
        ["Domain Admins", "Global", "4"],
        ["Helpdesk", "Global", "11"],
        ["Finance Users", "Global", "38"],
      ]);
    case "domain-computers":
      return table("Domain computers", ["Name", "OS", "Last logon"], [
        ["DC01", "Windows Server 2022", "2026-12-25"],
        ["WS01", "Windows 11 Enterprise", "2026-12-25"],
        ["LAP01", "Windows 11 Pro", "2026-12-24"],
      ]);
    case "locked-accounts":
      return table("Locked accounts", ["User", "Locked at", "Bad count"], [["user03", "2026-12-25 11:02", "5"]]);
    case "disabled-accounts":
      return table("Disabled accounts", ["User", "Disabled since"], [["user05", "2026-09-01"], ["svc.legacy", "2026-04-18"]]);
    case "password-expiring":
      return table("Passwords expiring", ["User", "Expires"], [["user04", "2026-12-29"], ["user02", "2027-01-04"]]);
    case "inactive-computers":
      return table("Inactive computers", ["Name", "Last logon", "Days"], [["WS-OLD01", "2026-08-12", "135"], ["LAP-OLD01", "2026-07-30", "148"]]);
    case "privileged-groups":
      return table("Privileged groups", ["Group", "Member"], [
        ["Domain Admins", "user01"],
        ["Enterprise Admins", "user01"],
        ["Schema Admins", "user00"],
        ["Administrators", "Domain Admins"],
      ]);
    case "password-policy":
      return table("Password policy", ["Setting", "Value"], [
        ["Minimum length", "14"],
        ["Complexity", "Enabled"],
        ["History", "24"],
        ["Max age", "90 days"],
        ["Lockout threshold", "5"],
      ]);
    case "gpo-list":
      return table("GPOs", ["Name", "Linked to", "Status"], [
        ["Default Domain Policy", "example.test", "Enabled"],
        ["Workstation Baseline", "OU=Workstations,OU=HQ", "Enabled"],
        ["Server Baseline", "OU=Servers,OU=HQ", "Enabled"],
      ]);
    case "gpo-report":
      return text("GPO report", "Workstation Baseline\n- Windows Defender: Enabled\n- Screen lock: 10 minutes\n- USB storage: Restricted\n- LAPS: Enabled");
    case "ad-desc-query":
      return text("AD computer description", `CN=${h.name}\n${h.description}`);
    case "ad-desc-set":
      h.description = description;
      return text("AD computer description", `Updated Active Directory description for ${h.name}:\n${h.description}`);
    case "replication":
      return table("Replication", ["Partner", "Last success", "Failures"], [
        ["DC02", "2026-12-25 12:40", "0"],
        ["DC03", "2026-12-25 12:22", "0"],
      ]);
    case "dns-zones":
      return table("DNS zones", ["Zone", "Type", "Dynamic"], [
        ["example.test", "AD-integrated", "Secure"],
        ["2.0.192.in-addr.arpa", "AD-integrated", "Secure"],
        ["_msdcs.example.test", "AD-integrated", "Secure"],
      ]);
    case "sysvol":
      return table("SYSVOL / NETLOGON", ["Share", "Path", "State"], [
        ["SYSVOL", "C:\\Windows\\SYSVOL\\sysvol", "Healthy"],
        ["NETLOGON", "C:\\Windows\\SYSVOL\\sysvol\\example.test\\SCRIPTS", "Healthy"],
      ]);
    case "time-sync":
      return table("Time sync", ["Host", "Source", "Offset"], [
        ["DC01", "GPS / reliable time", "0.002s"],
        [h.name, "DC01", "0.018s"],
      ]);
    case "kms":
      return table("KMS", ["Property", "Value"], [
        ["KMS host", "KMS01"],
        ["Current count", "48"],
        ["Licensed requests", "1204"],
        ["Port", "1688"],
      ]);
    case "domain-health":
      return table("Domain health pulse", ["Check", "Result"], [
        ["FSMO reachable", "OK"],
        ["Replication", "OK"],
        ["SYSVOL", "OK"],
        ["Time skew", "OK"],
        ["Locked accounts", "1"],
        ["Inactive computers", "2"],
      ]);
    default:
      return text(id, `No sample handler is registered for ${id}.`);
  }
}
