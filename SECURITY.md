# Security

AetherOps is an administrative console. Use it only on systems you are authorized to manage.

## Reporting

Report a vulnerability privately through GitHub Security Advisories for this repository. Do not open a public issue that includes exploit details, credentials, or production host data.

## Scope notes

- The preview runtime uses sample data and does not contact managed hosts.
- The Windows host binds to `127.0.0.1`.
- Computer names are validated before a live action runs.
- Destructive actions ask for confirmation when that setting is enabled.
- Generated passwords are shown in the output pane and are not written to the activity log.

If you deploy the console, keep the live host on loopback and restrict who can reach the admin workstation.
