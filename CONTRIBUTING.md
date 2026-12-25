# Contributing

Thank you for improving AetherOps.

## Setup

```bash
npm install
npm run dev
```

## Before you open a pull request

```bash
npm run check
npm run build
```

## Sample data

Keep the preview on the dummy domain `example.test` and the documentation address ranges `192.0.2.0/24` and `198.51.100.0/24`. Do not add real names, computer names, production domains, or live network addresses.

## Actions

Every new control needs:

1. A stable ID in `src/catalog.js`
2. A sample handler in `src/demo-engine.js`
3. A live handler, or an explicit unmapped result, in `windows/Invoke-AetherOpsAction.ps1`

Destructive actions must remain confirmable.

## Pull requests

Describe the operator problem, the control you added, and how you verified it. Screenshots should use the sample fleet.
