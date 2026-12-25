<div align="center">

<img src="docs/media/banner.svg" alt="AetherOps — Windows and domain operations console" width="920" />

<p>
  <a href="https://github.com/btstevens1984az/AetherOps/actions/workflows/ci.yml"><img alt="CI" src="https://img.shields.io/badge/CI-catalog%20%2B%20build-5ee7ff" /></a>
  <img alt="License: MIT" src="https://img.shields.io/badge/license-MIT-5ee7ff" />
  <img alt="Actions: 154" src="https://img.shields.io/badge/actions-154-8b7cff" />
  <img alt="Themes: 5" src="https://img.shields.io/badge/themes-5-3dff9a" />
  <img alt="Sample domain: example.test" src="https://img.shields.io/badge/sample%20domain-example.test-ff7a3d" />
</p>

<p><strong>A futuristic operations console for Windows workstations, servers, and Active Directory.</strong></p>

<p>
  <a href="#quick-start">Quick start</a> ·
  <a href="#the-console">The console</a> ·
  <a href="#themes">Themes</a> ·
  <a href="docs/ACTIONS.md">Action catalog</a> ·
  <a href="docs/ARCHITECTURE.md">Architecture</a> ·
  <a href="docs/WINDOWS.md">Live Windows host</a>
</p>

</div>

AetherOps keeps the day-to-day controls an administrator expects from a classic Windows admin GUI, then wraps them in a fast browser console: a target check, a fleet list, five live themes, a command palette, and a dedicated **Domain Scripts** workbench.

The repository preview uses a labeled sample fleet. Nothing in the sample data is a real person, computer, or network. The dummy domain is `example.test`. Addresses come from the documentation ranges `192.0.2.0/24` and `198.51.100.0/24`.

![AetherOps Ion theme after a host check against DC01](docs/media/hero-ion.png)

## Why AetherOps

| | |
| --- | --- |
| **One operator surface** | Ping, remoting, inventory, services, disks, shares, event logs, and classic MMC launches live in one console. |
| **Domain Scripts** | Forest health, FSMO, trusts, sites, identity hygiene, Group Policy, replication, DNS, SYSVOL, time, and KMS. |
| **Safe by default** | Restart, shutdown, service stop, process terminate, and RDP disable ask for confirmation. Generated passwords are not written to the activity log. |
| **Preview anywhere** | The hosted console runs on sample data, so every button can be reviewed without a domain. |
| **Live on Windows** | On an admin workstation, `windows/Start-AetherOps.ps1` serves the same UI on `127.0.0.1` and runs local or remote PowerShell actions. |

## The console

The left rail holds the operator tabs. The top bar checks the current target. The right column keeps the latest result, the fleet, and the activity log.

![Domain Scripts showing the dummy forest example.test](docs/media/domain-scripts.png)

Open the command palette with `Ctrl+K` or `Cmd+K`, type an action, and run it against the current target.

![Command palette finding FSMO Roles](docs/media/palette.png)

The layout collapses cleanly on a narrow screen. Navigation becomes a horizontal strip, and the target check stays reachable.

<p align="center">
  <img src="docs/media/mobile-ion.png" alt="AetherOps on a narrow viewport" width="320" />
</p>

## Themes

Open **Settings** and choose a theme. The choice is stored in the browser.

| Ion | Obsidian |
| --- | --- |
| ![Ion theme](docs/media/hero-ion.png) | ![Obsidian theme](docs/media/theme-obsidian.png) |
| Cyan glass over deep space navy. Default console. | Near-black surfaces with gold instrumentation. |

| Glacier | Phosphor | Ember |
| --- | --- | --- |
| ![Glacier theme](docs/media/theme-glacier.png) | ![Phosphor theme](docs/media/theme-phosphor.png) | ![Ember theme](docs/media/theme-ember.png) |
| Light ice panels and steel type. | Forest black with terminal green. | Charcoal night with copper highlights. |

## Quick start

Preview the console on any machine with Node.js 20 or later:

```bash
npm install
npm run dev
```

Then open [http://127.0.0.1:4173](http://127.0.0.1:4173).

Verify the catalog and build the static console:

```bash
npm run check
npm run build
```

`npm run check` confirms that every catalogued action has a sample handler and that sample output stays on the dummy domain.

## Live Windows host

Build the console, then start the local host from PowerShell 5.1 or PowerShell 7:

```powershell
npm install
npm run build
pwsh ./windows/Start-AetherOps.ps1
```

The host binds to `127.0.0.1` only. Details are in [docs/WINDOWS.md](docs/WINDOWS.md).

## Sample fleet

| Host | Role | Address |
| --- | --- | --- |
| `DC01` | Domain controller | `192.0.2.10` |
| `DC02` | Domain controller | `192.0.2.11` |
| `DC03` | Recovery-site domain controller | `198.51.100.10` |
| `FILE01` | File server | `192.0.2.21` |
| `SQL01` | SQL Server | `192.0.2.31` |
| `WS01` | Finance workstation | `192.0.2.41` |
| `WS02` | Engineering workstation | `192.0.2.42` |
| `LAP01` | Sales laptop | `192.0.2.51` |

The sample forest is `example.test`. See [docs/SAMPLE-DATA.md](docs/SAMPLE-DATA.md).

## Repository map

```text
AetherOps/
├── src/                  Console UI, themes, catalog, and sample engine
├── public/               Favicon and sample computer list
├── windows/              Local host and live action runtime
├── docs/                 Architecture, themes, Windows host, and screenshots
├── scripts/              Catalog check used by CI
└── .github/              Workflows, issue forms, and pull request template
```

## Documentation

- [Action catalog](docs/ACTIONS.md) — every button, menu item, and target-menu action
- [Architecture](docs/ARCHITECTURE.md) — preview engine, live host, and safety model
- [Themes](docs/THEMES.md) — the five palettes and how they are applied
- [Windows host](docs/WINDOWS.md) — local listener, remoting, and current live coverage
- [Sample data](docs/SAMPLE-DATA.md) — dummy domain, hosts, and address ranges
- [Contributing](CONTRIBUTING.md) · [Security](SECURITY.md) · [Changelog](CHANGELOG.md)

## Safety

Use AetherOps only against systems you are authorized to administer. Destructive actions ask for confirmation while that setting is on. The preview never contacts a real host.

## License

[MIT](LICENSE)
