# Windows host

The live console is meant for a Windows admin workstation that already has the rights to query the targets you name.

## Start

```powershell
npm install
npm run build
pwsh ./windows/Start-AetherOps.ps1
```

Windows PowerShell 5.1 can run the same script if `pwsh` is not installed:

```powershell
powershell -File .\windows\Start-AetherOps.ps1
```

The default address is `http://127.0.0.1:8788/`. Pass `-Port` to choose another loopback port.

## What the host does

1. Serves the production build from `dist/`.
2. Answers `GET /api/health` so the console knows a live runtime is present.
3. Accepts `POST /api/run` with an action ID, a computer name, and the current form fields.
4. Calls `windows/Invoke-AetherOpsAction.ps1`.

## Current live coverage

The preview implements the full catalog. The live script currently maps host check, ping, IP configuration, services, processes, disk usage, shares, recent events, hotfixes, local users, domain controllers, FSMO roles, and domain information. Other catalogued actions return a clear "not mapped yet" message. Extend the `switch` in `Invoke-AetherOpsAction.ps1` to add a live handler.

## Requirements

- A Windows admin workstation
- Permission to query the named target
- PowerShell remoting, when the target is not the local computer
- The Active Directory module, for domain actions

Do not expose the listener beyond loopback.
