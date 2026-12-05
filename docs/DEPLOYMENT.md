# Deployment pipeline

A push to `develop` tests the commit and builds one image. It does not touch a
server. A person then presses a button to deploy that image. The button has no
inputs. It reads the image digest from the last successful build.

The guide explains the parts first. It then follows one commit through both
runs. It ends with the operating procedures and the open issues.

## 1. Rules of the pipeline

1. Build one image per commit on `develop`.
2. Use the digest as the image identity. A tag is a name and can move.
3. Pass the digest to the deploy jobs. Do not pass a tag or a commit SHA.
4. Start deployment with a person pressing the `Deploy development` button.
5. Deploy development before production.
6. Check that the built commit is still the `develop` head before production.
7. Run all technical checks before the production approval request appears.
8. Keep the servers, the SSH key and the approval gate in the deployment
   repository.

## 2. Parts and owners

| Part | Repository | File |
|---|---|---|
| Checks and image build | `knapsfs/dhanada` | `.github/workflows/ci.yml` |
| Manual deployment | `knapsfs/dhanada` | `.github/workflows/deploy-dev.yml` |
| Deploy dispatch and wait | `knapsfs/dhanada` | `.github/actions/dispatch-deploy/action.yml` |
| Lint on the merged commit | `knapsfs/dhanada` | `.github/workflows/linter.yml` |
| Deployment and smoke checks | `knapsfs/deployment` | `.github/workflows/deploy-app.yml` |
| Environment approval | `knapsfs/deployment` | `development` and `production` environments |
| Host scripts | `knapsfs/deployment` | `roles/erp/templates/erp-deploy.j2` and `erp-smoke.j2` |
| PR checks | `knapsfs/dhanada` | `guard.yml`, `guard-github.yml`, `linter.yml`, `pr-title-check.yml` |
| Release tag | `knapsfs/dhanada` | `.github/workflows/release.yml` |
| Rollback | `knapsfs/dhanada` | `.github/workflows/rollback.yml` |

The public app repo builds the image and dispatches the deploy. The private
deployment repo deploys it. The digest and a correlation id are the only values
that cross the boundary. GitHub stores the digest in an artifact between the
build run and the manual run.

## 3. Triggers

| Event | Workflow | Jobs that run |
|---|---|---|
| `pull_request` | `ci.yml` | `tests` |
| `pull_request` | `migration-test.yml` | `migration` |
| `push` to `develop` | `ci.yml` | `tests`, `lint`, `pin-commit`, `build`, `cleanup-tag`, `record` |
| `workflow_dispatch` | `deploy-dev.yml` | `resolve`, `deploy-dev`, `check-latest`, `deploy-prod`, `record` |
| `workflow_dispatch` | `rollback.yml` | `validate`, `deploy` |
| `workflow_dispatch` from `dhanada` | `deploy-app.yml` in `knapsfs/deployment` | `Validate`, `Deploy <environment>` |
| `workflow_dispatch` | `release.yml` | `release` |
| `pull_request_target` | `guard.yml`, `guard-github.yml`, `pr-title-check.yml` | one check each |
| `pull_request` | `linter.yml` | `linter`, `deps-vulnerable-check` |

The `Deploy development` button has no inputs. Run it from `develop`, the
default branch.

`ci.yml` uses one concurrency group per event and ref. A pull request run
cancels an older run of the same pull request. A queued push waits for the
current build. `deploy-dev.yml` uses one group for the whole delivery, so two
button runs cannot deploy at the same time.

The called workflow uses one concurrency group per environment. Two runs cannot
deploy to the same environment at the same time.

## 4. Full sequence

```mermaid
flowchart TD
    pr["PR into develop"] --> checks["tests, lint, title, guard-github"]
    checks --> merge["Merge into develop"]
    merge --> t["ci.yml: tests"]
    t --> l["lint"]
    l --> pin["pin-commit: temporary tag"]
    pin --> b["build: one image, one digest"]
    b --> art["upload build-digest artifact"]
    art --> rec["record build"]
    rec --> btn{"Person presses Deploy development"}
    btn --> res["resolve: read digest from artifact"]
    res --> d["deploy-dev: erp-deploy then erp-smoke"]
    d --> fresh{"develop head equals build commit?"}
    fresh -->|no| stop["Production skipped"]
    fresh -->|yes| a{"Production reviewer"}
    a -->|approved| p["deploy-prod: same digest"]
    p --> s["erp-smoke on production"]
    s --> r["record deployment"]
```

One commit moves through these steps.

1. Merge a pull request into `develop`. The pull request must pass its checks.
2. `tests` runs on the merged commit. The job builds the React frontend and
   installs the app in a bench with MariaDB and Redis. It then runs
   `bench --site test_site run-tests --app dhanada`.
3. `lint` calls `linter.yml`. This re-runs pre-commit, Semgrep and `pip-audit`
   on the exact commit that the build uses.
4. `pin-commit` creates tag `ci-build-<sha>-<run_id>` on the tested commit.
   `bench` clones apps by branch or tag, not by commit SHA. This is the only
   job that can write Git refs.
5. `build` checks out the tested commit and a pinned commit of
   `frappe/frappe_docker`. It writes `apps.json` and builds with the layered
   Frappe Containerfile. It pushes `sha-<sha>` and `develop` tags, then checks
   that the registry returns the same digest.
6. The build writes the digest and the commit to `digest.txt` and `commit.txt`.
   It uploads both files as the `build-digest` artifact. `cleanup-tag` deletes
   the temporary tag. `record` prints the digest and the commit.
7. A person opens **Deploy development** and presses **Run workflow**. There
   are no inputs to fill in.
8. `resolve` asks the GitHub API for the latest successful `ci.yml` run on
   `develop`. It downloads the `build-digest` artifact from that run and
   validates the digest and the commit. The summary names the source run.
9. `deploy-dev` dispatches `deploy-app.yml` with `environment: development` and
   that digest. It waits for the remote run to finish. The private job runs
   `erp-deploy` and `erp-smoke` on the development host.
10. `check-latest` compares the build commit with the current `develop` head.
    The run stops before production when a newer commit has landed. Press the
    button again after the newest build.
11. `deploy-prod` starts only after development passes and the commit is
    current. The `production` environment requires review. After approval the
    private job deploys the same digest and runs the same smoke checks.
12. `record` prints the digest, the job results and the actor.

## 5. Job reference

### `ci.yml` jobs

| Job | Runs when | Needs | Token scope | Outputs |
|---|---|---|---|---|
| `tests` | Pull request and push to `develop` | none | `contents: read` | none |
| `lint` | Push to `develop` only | none | `contents: read` | none |
| `pin-commit` | Push to `develop` only | `tests` | `contents: write` | `tag` |
| `build` | Push to `develop` only | `tests`, `lint`, `pin-commit` | `contents: read` | `digest`, `sha` |
| `cleanup-tag` | Push to `develop`, always | `pin-commit`, `build` | `contents: write` | none |

The build uploads the `build-digest` artifact. The ruleset requires the check
named `tests`. Do not rename that job without updating the ruleset. A
docs-only change skips the bench work but still reports a successful `tests`
check, because a skipped required check would block the PR.

### `migration-test.yml` jobs

| Job | Runs when | Token scope | What it does |
|---|---|---|---|
| `migration` | Pull request to `develop` and manual runs | `contents: read` | Installs the app from the base branch, swaps in the PR code, runs `bench migrate`, then runs `dhanada.tests.test_crm_migration` |

Add `migration` to the required checks only after one green run on a sample PR.

### `deploy-dev.yml` jobs

| Job | Runs when | Needs | Token scope | Outputs |
|---|---|---|---|---|
| `resolve` | Button press | none | `actions: read`, `contents: read` | `digest`, `sha`, `run_id` |
| `deploy-dev` | Button press | `resolve` | `contents: read` | remote run result |
| `check-latest` | After development passes | `resolve`, `deploy-dev` | `contents: read` | none |
| `deploy-prod` | After the checks pass | `resolve`, `deploy-dev`, `check-latest` | `contents: read` | remote run result |
| `record` | Always | `resolve`, `deploy-dev`, `check-latest`, `deploy-prod` | `contents: read` | none |

### `deploy-app.yml` jobs

| Job | Runs in | What it does |
|---|---|---|
| `Validate` | `knapsfs/deployment` | Trims whitespace, checks the digest format, checks the environment name and prints the request summary |
| `Deploy <environment>` | `knapsfs/deployment` | Checks the Tailscale key when enabled, connects to the tailnet, installs the SSH key, reads host variables, checks script markers, then runs `erp-deploy` and `erp-smoke` |

The approval attaches to `Deploy production` in the private repository. The
public job only reads the result of the remote run.

### `rollback.yml` jobs

| Job | Runs in | What it does |
|---|---|---|
| `validate` | `knapsfs/dhanada` | Trims and checks the digest, confirms that the image exists in Docker Hub, then prints the rollback summary |
| `deploy` | `knapsfs/dhanada` then `knapsfs/deployment` | Dispatches `deploy-app.yml` with `environment: production` and waits for the remote run |

## 6. Data and trust flow

`build` writes the digest to an artifact. `resolve` downloads that artifact
from the latest successful build. The deploy jobs read
`needs.resolve.outputs.digest`. Neither job resolves a tag and neither job
rebuilds the image.

The callers pass only the digest, the environment and a correlation id. The
private job sets `environment:` in the deployment repository, so it reads
`CI_DEPLOY_SSH_KEY` and `TAILSCALE_AUTH_KEY` from that repository's
environments. No host secret crosses into the public repository.

The public dispatch token lives in the `deploy-bridge` environment of
`dhanada`. It grants Actions write access on `knapsfs/deployment` only. The SSH
key exists only in the private repository. Neither pipeline holds a vault
password or a sudo password.

The `deploy-bridge` environment in `dhanada` and both environments in
`deployment` must allow deployments from `develop`. A branch policy that
excludes `develop` blocks the dispatch or the deploy job.

The `frappe_docker` checkout is pinned to commit
`305872d1881663307f6e811fad3377ea49214e19`. Third-party actions use version
tags. Dependabot was removed by choice, so update those tags by hand.

The host scripts record the deployed digest and the migration time in
`/var/lib/erp/deployed-state`. `erp-smoke` reads that file and compares it with
the digest it receives. It also checks the running containers, restart counts,
Dhanada endpoints and static assets.

## 7. One-time setup

### Repository visibility

`knapsfs/dhanada` is public. `knapsfs/deployment` is private. A public
repository cannot call a reusable workflow in a private repository, so the
deploy jobs dispatch `deploy-app.yml` through the GitHub API. The correlation
id in the run name links the dispatch to its remote run.

### This repository

| Kind | Name | Value |
|---|---|---|
| Secret | `DOCKERHUB_USERNAME` | Account that owns `knapsdocker/dhanada` |
| Secret | `DOCKERHUB_TOKEN` | Token with push access to `knapsdocker/dhanada` |
| Secret | `WHATSAPP_ACCESS_TOKEN` | Optional token used by the tests |
| Environment secret in `deploy-bridge` | `DEPLOY_DISPATCH_TOKEN` | Fine-grained PAT scoped to `knapsfs/deployment`, with Actions read/write and Contents read |

Keep the Docker Hub repository private. Rotate `DEPLOY_DISPATCH_TOKEN` every
90 days. The token grants deploy dispatch, not server access. A person who can
merge workflow changes to `develop` can use it, so keep `develop` review
strict.

### Deployment repository

| Environment | Settings |
|---|---|
| `deploy-bridge` | In `dhanada`. Secret `DEPLOY_DISPATCH_TOKEN`. No reviewer. Deployment branches allow `develop`. |
| `development` | In `deployment`. Variables `TARGET_SERVER_HOST`, `CI_DEPLOY_USER` and `SSH_PORT`. Secret `CI_DEPLOY_SSH_KEY`. Optional secret `TAILSCALE_AUTH_KEY` with `vars.TAILSCALE_ENABLED`. No reviewer by default. Deployment branches allow `main`. |
| `production` | The same variables and SSH key. One required reviewer. Deployment branches allow `main`. |

For now the repository owner is the only production approver. Turn prevent
self-review off, because the owner starts the deployments. When a second
maintainer joins, add that person as a reviewer and turn prevent self-review
back on. The deployment repository's `development` and `production`
environments both use `main`, because the dispatch action targets `ref: main`.
The `deploy-bridge` environment in `dhanada` stays on `develop`, because that is
where the deploy workflow runs.

The deployment default branch must contain `deploy-app.yml`. Both callers
dispatch that workflow from `main`. Changes to it take effect on the next run.

### Host scripts

1. Run `playbooks/site.yml --tags deploy_scripts` against both hosts.
2. Check that `/usr/local/bin/erp-smoke` has `# erp-smoke-schema: digest-v2`.
3. Check that `erp-deploy` writes `/var/lib/erp/deployed-state`.

The called workflow checks the script markers before it deploys. A host with
old scripts fails the run.

### Rulesets

`develop`:

- require a pull request with one approval
- use linear history
- block force pushes and deletions
- require the checks `tests`, `Frappe Linter`, the PR title check and
  `guard-github`

`main`:

- use the same checks plus `guard-source`
- allow squash merges only

## 8. Why the guards stay separate

The PR checks must run from the default branch. A workflow that runs from the
pull request head could edit its own check. `guard.yml`, `guard-github.yml` and
`pr-title-check.yml` use `pull_request_target`. They do not check out code, run
pull request code, use secrets or request write access. `guard-github.yml`
requires the owner's approval on the current head SHA when a pull request
changes `.github/`.

The `lint` job in `ci.yml` re-runs the lint workflow on the merged commit. It
does not replace the pull request checks.

## 9. Failure and recovery

| Failure | Result | Action |
|---|---|---|
| A PR check fails | The pull request cannot merge | Fix the pull request |
| `tests` or `lint` fails on a push | No image is built | Read the job log and fix `develop` |
| `build` fails | No image exists for the commit | Read the build log |
| `cleanup-tag` fails | A tag remains | Delete the tag by hand |
| `resolve` finds no successful build | The button run stops | Run CI on `develop` first |
| The digest artifact is missing | The button run stops | The build did not upload it. Re-run CI |
| `deploy-dev` fails | Production never starts | Read the job log and the host `erp-deploy` output |
| Development `erp-smoke` fails | Production never starts | Fix the host or the image, then press the button again |
| `check-latest` fails | Production is skipped | Wait for the newest build, then press the button again |
| The reviewer rejects approval | Production keeps the old digest | Cancel the stale run |
| Production `erp-smoke` fails | The host rolls back the image | Check the database state and restore the backup if a migration failed |
| The dispatch is rejected | The public job stops before waiting | Check `DEPLOY_DISPATCH_TOKEN` and its repository scope |
| The remote run cannot be found | The public job keeps polling until it times out | Check the correlation id in the deployment run name |
| The approval outlasts the poller | The public job times out | Cancel the stale run and dispatch again |
| An older digest is needed | Use the rollback workflow | Follow section 10 |

## 10. Operating procedures

### Build

1. Merge a pull request into `develop`.
2. Wait for the `ci.yml` run to finish.
3. Open the run and read the build summary. It shows the commit and the digest.

### Deploy

1. Open **Actions → Deploy development**.
2. Press **Run workflow** on `develop`. There are no inputs.
3. Read the deployment source in the run summary. It names the build run, the
   commit and the digest.
4. Wait for the development deploy and smoke checks.
5. Open the run in `knapsfs/deployment` and approve production.
6. Confirm that production deploys the same digest.

The button always uses the latest successful build. To deploy an older digest,
use **Rollback production** for production. Development has no digest input.

### Release

1. Wait for the production deploy to pass.
2. Run `Release` with a version such as `1.10.0`.
3. Check that tag `v1.10.0` points at the built commit.
4. Check that `knapsdocker/dhanada:1.10.0` points at the same digest.
5. Complete the development acceptance checklist in the release pull request.
6. Add the digest to the release pull request checklist.
7. Open the `develop → main` pull request by hand. A pull request created with
   `GITHUB_TOKEN` does not trigger the required checks.

### Rollback

1. Find the last known good digest in a run summary or in the registry.
2. Run `Rollback production` with that digest.
3. Check that the validation step finds the image.
4. Approve the run in the `production` environment of `knapsfs/deployment`.
5. Read the smoke output on the production host.

### Verify a run

1. Open the `ci.yml` run and note the digest in the build summary.
2. Open the `deploy-dev.yml` run and check the deployment source summary.
3. Check the run graph shows `Resolve build digest`, `Deploy development`,
   `Check latest commit`, `Deploy production` and `Record deployment`.
4. Check that the digest matches the one from the build run.
5. Check who approved the production environment.

## 11. Open issues

These items are not done. They are the next improvements.

1. **Medium. A waiting approval holds the environment concurrency group.**
   Later deploys queue behind it. Cancel stale runs by hand.
2. **Medium. The button has no digest input.** It always uses the latest
   successful build. Add an optional digest input if you need to put an older
   build on development.
3. **Low. Base images still use tags.** The `frappe_docker` recipe is pinned,
   but `frappe/build:version-16` and `frappe/base:version-16` can change.
   Full digest pinning needs a local copy of the Containerfile.
4. **Low. Third-party actions use tags that can move.** Dependabot was removed
   by choice. Update the tags by hand.
5. **Medium. The dispatch token can be read by workflow changes.**
   A merge to `develop` can print `DEPLOY_DISPATCH_TOKEN`. The token cannot read
   the SSH key or the vault. Revisit this when a second maintainer gets merge
   rights.

## 12. Deployment inputs

Both deploy jobs in `deploy-dev.yml` use these inputs. The `deploy` job in
`rollback.yml` uses them too. The private workflow reads its own environment
secrets, so no host secret is passed by the caller.

```yaml
        with:
          digest: ${{ needs.resolve.outputs.digest }}
          environment: production
          correlation_id: ${{ github.run_id }}-${{ github.run_attempt }}-prod
          token: ${{ secrets.DEPLOY_DISPATCH_TOKEN }}
```

## 13. Reference

| Topic | Source |
|---|---|
| Build jobs | `.github/workflows/ci.yml` in `knapsfs/dhanada` |
| Manual gate | `.github/workflows/deploy-dev.yml` in `knapsfs/dhanada` |
| Deploy dispatch | `.github/actions/dispatch-deploy/action.yml` in `knapsfs/dhanada` |
| Migration test | `.github/workflows/migration-test.yml` in `knapsfs/dhanada` |
| Deployment lane | `.github/workflows/deploy-app.yml` in `knapsfs/deployment` |
| Two-lane security model | `docs/ARCHITECTURE.md` in `knapsfs/deployment` |
| Server setup and environments | `docs/RUNBOOK.md` section 13 in `knapsfs/deployment` |
| Application acceptance | `docs/RUNBOOK.md` section 12.1 in `knapsfs/deployment` |
| Guard rules and rulesets | `docs/DEPLOYMENT.md` sections 7 and 8 in this repository |
