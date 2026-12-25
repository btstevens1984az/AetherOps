# Sample data

The preview fleet is fictional. It exists so every control can be reviewed without a domain.

## Domain

| Field | Value |
| --- | --- |
| Forest | `example.test` |
| Domain | `EXAMPLE.TEST` |
| NetBIOS | `EXAMPLE` |
| Trusted partner | `partner.example.test` |
| Legacy trust | `legacy.example.test` |

`.test` is reserved for documentation and testing. `192.0.2.0/24` and `198.51.100.0/24` are documentation address ranges.

## Hosts

| Host | Role | Address | Site |
| --- | --- | --- | --- |
| `DC01` | Domain controller | `192.0.2.10` | `SITE-A` |
| `DC02` | Domain controller | `192.0.2.11` | `SITE-A` |
| `DC03` | Domain controller | `198.51.100.10` | `SITE-B` |
| `FILE01` | File server | `192.0.2.21` | `SITE-A` |
| `SQL01` | SQL Server | `192.0.2.31` | `SITE-A` |
| `WS01` | Workstation | `192.0.2.41` | `SITE-A` |
| `WS02` | Workstation | `192.0.2.42` | `SITE-A` |
| `LAP01` | Laptop | `192.0.2.51` | `SITE-A` |

## Accounts

Sample accounts use generic names such as `user01`, `user02`, and `svc.ops`. They are not real directory objects.

## Rule for contributions

Do not add a real person's name, a real computer name, a production domain, or a live network address to the application, the scripts, the screenshots, or the documentation.
