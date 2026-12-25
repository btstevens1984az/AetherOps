# Architecture

AetherOps is a browser console with two runtimes.

## Preview runtime

`npm run dev` serves the Vite app. `src/main.js` probes `/api/health`. When that endpoint is absent, every control calls `src/demo-engine.js`.

The sample engine returns labeled tables and text for the dummy forest `example.test`. It never opens a socket to a managed host.

## Live runtime

On Windows, `windows/Start-AetherOps.ps1` serves the built files from `dist/` and exposes:

- `GET /api/health`
- `POST /api/run`

The listener binds to `127.0.0.1`. Computer names are limited to letters, digits, dots, underscores, and hyphens. Only catalogued action IDs are accepted by the UI.

`windows/Invoke-AetherOpsAction.ps1` runs local CIM queries when the target is the current computer, and uses PowerShell remoting otherwise. Actions that are not mapped yet return a clear message instead of inventing a result.

## Console layers

| Layer | File | Responsibility |
| --- | --- | --- |
| Catalog | `src/catalog.js` | Tabs, menus, target-menu actions, and stable action IDs |
| Sample engine | `src/demo-engine.js` | Preview results for the dummy fleet |
| Shell | `src/main.js` | State, rendering, command palette, confirmation, and API fallback |
| Themes | `src/themes.js`, `src/app.css` | Five palettes applied with `data-theme` |
| Live host | `windows/*.ps1` | Local HTTP host and PowerShell execution |

## Safety model

- Destructive actions are listed in the console and ask for confirmation when that setting is on.
- Generated passwords appear in the output pane and are omitted from the activity log.
- The preview banner states that results are sample data.
- The live host stays on loopback.

## Request path

```mermaid
flowchart LR
  Operator[Operator] --> Console[AetherOps console]
  Console --> Health{Local API?}
  Health -->|No| Sample[Sample engine]
  Health -->|Yes| Host[127.0.0.1 PowerShell host]
  Host --> Local[Local CIM]
  Host --> Remote[PowerShell remoting]
  Sample --> Output[Output pane]
  Local --> Output
  Remote --> Output
```
