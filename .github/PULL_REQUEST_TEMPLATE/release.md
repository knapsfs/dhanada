## Release Checklist

- [ ] All PRs merged to `develop` and CI green
- [ ] The commit was deployed to development and passed `erp-smoke`
- [ ] Version bumped in `dhanada/__init__.py` (`__version__`)
- [ ] `Release` workflow run: `vX.Y.Z` tag created on the built commit
- [ ] Production deploy of the same digest approved in `knapsfs/deployment`
- [ ] Production smoke check passed

## Development acceptance

Complete these checks on development before you approve production.

- [ ] Login and Desk work
- [ ] A test record can be created, read, updated and deleted
- [ ] Authenticated API read and write work
- [ ] A small file can be uploaded and downloaded
- [ ] A queued job finishes
- [ ] A WebSocket notification arrives
- [ ] Test email delivery works
- [ ] WAF negative probes are blocked and normal requests pass

## What's in this release

<!-- Summary of changes -->

## Digest

<!-- sha256:... from the ci.yml or Release run summary -->

## Breaking Changes

<!-- None. If a migration is not backward compatible, say so here and plan the restore path. -->
