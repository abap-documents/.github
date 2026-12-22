# Document platform roadmap

| Work | Acceptance criterion |
| --- | --- |
| Common model | One synthetic order produces six consistent artifacts |
| Installation | Dependency revisions and source collisions are checked together |
| Templates | Every bundled example can be regenerated and checked |
| Output | Target owners test destination permissions, idempotency and recovery |
| SAP evidence | Record release, activation, ABAP Unit and output by system and device |
| Stable APIs | Publish migration notes, supported profiles and regression baselines before 1.0 |

## Maintenance

A patch preserves public signatures. During 0.x, announce incompatible changes in a minor release and publish a migration path. Mark obsolete APIs for at least one minor cycle before removal unless immediate corrective action is required. Tag downports from the same source. Keep application-specific adapters separate from format libraries.
