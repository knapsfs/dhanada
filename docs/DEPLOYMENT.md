# Deployment pipeline

One GitHub Actions run carries a commit from a pull request to production. The
run checks the code, tests the commit, builds one image, deploys that image to
development, then deploys the same image to production after a reviewer
approves.

This document explains the pipeline in order. It starts with the parts and
their owners. It then follows one commit through every job. It ends with the
operating procedures and the open issues.

## 1. Rules of the pipeline

1. Build one image per commit.
2. Use the digest as the image identity. A tag is a name and can move.
3. Pass the digest to the deploy jobs. Do not pass a tag or a commit SHA.
4. Deploy development before production.
5. Check that the run uses the current `develop` head before it deploys to
   production.
6. Run all technical checks before the production approval request appears.
7. Keep the servers, the SSH key and the approval gate in the deployment
   repository.

## 2. Parts and owners

| Part | Repository | File |
|---|---|---|
| Tests, build and orchestration | `knapsfs/dhanada` | `.github/workflows/ci.yml` |
| Lint on the merged commit | `knapsfs/dhanada` | `.github/workflows/linter.yml` |
| Deployment and smoke checks | `knapsfs/deployment` | `.github/workflows/deploy-app.yml` |
| Environment approval | `knapsfs/deployment` | `development` and `production` environments |
| Host scripts | `knapsfs/deployment` | `roles/erp/templates/erp-deploy.j2` and `erp-smoke.j2` |
| PR checks | `knapsfs/dhanada` | `guard.yml`, `guard-github.yml`, `linter.yml`, `pr-title-check.yml` |
| Release tag | `knapsfs/dhanada` | `.github/workflows/release.yml` |
| Rollback | `knapsfs/dhanada` | `.github/workflows/rollback.yml` |
| Action updates | both repositories | `.github/dependabot.yml` |

The caller builds the image. The callee deploys it. The digest is the only
value that crosses the boundary between the two repositories.

## 3. Triggers

| Event | Workflow | Jobs that run |
|---|---|---|
| `pull_request` | `ci.yml` | `tests` |
| `push` to `develop` | `ci.yml` | `tests`, `lint`, `pin-commit`, `build`, `cleanup-tag`, `deploy-dev`, `check-latest`, `deploy-prod`, `record` |
| `workflow_dispatch` | `rollback.yml` | `validate`, `deploy` |
| `workflow_dispatch` | `release.yml` | `release` |
| `pull_request_target` | `guard.yml`, `guard-github.yml`, `pr-title-check.yml` | one check each |
| `pull_request` | `linter.yml` | `linter`, `deps-vulnerable-check` |

`ci.yml` uses one concurrency group per event and ref. A pull request run
cancels an older run of the same pull request. A push run does not cancel.
A queued push run waits for the current run, including its approval step.

The called workflow uses one concurrency group per environment. Two runs cannot
deploy to the same environment at the same time.

## 4. Full sequence

```mermaid
flowchart TD
    pr["PR into develop"] --> checks["tests, lint, title, guard-github"]
    checks --> merge["Merge into develop"]
    merge --> t["tests on the merged commit"]
    t --> l["lint on the merged commit"]
    l --> pin["pin-commit: temporary tag"]
    pin --> b["build: one image, one digest"]
    b --> d["deploy-dev: erp-deploy then erp-smoke"]
    d --> fresh{"develop head equals run commit?"}
    fresh -->|no| stop["Production skipped"]
    fresh -->|yes| a{"Production reviewer"}
    a -->|approved| p["deploy-prod: same digest"]
    p --> s["erp-smoke on production"]
    s --> r["record: run summary"]
```

`cleanup-tag` deletes the temporary tag after `build`. It runs in parallel with
the deploy jobs.

One commit moves through these steps.

1. Merge a pull request into `develop`. The pull request must pass its checks.
2. `tests` starts on the merged commit. The job builds the React frontend and
   installs the app in a bench with MariaDB and Redis. It then runs
   `bench --site test_site run-tests --app dhanada`.
3. `lint` calls `linter.yml`. This re-runs pre-commit, Semgrep and `pip-audit`
   on the exact commit that the build uses. A merge can change the tree after
   the pull request checks run.
4. `pin-commit` creates tag `ci-build-<sha>-<run_id>` on the tested commit.
   `bench` clones apps by branch or tag, not by commit SHA. The tag pins
   `apps.json` to the tested commit. The run id stops two runs of one SHA from
   sharing a tag. This is the only job that can write Git refs.
5. `build` checks out the tested commit and a pinned commit of
   `frappe/frappe_docker`. It reads the current `:develop` digest for the
   rollback record. It writes `apps.json` with the Frappe blog app and the
   pinned dhanada tag. It then builds with the layered Frappe Containerfile.
6. The build pushes `sha-<sha>`, `develop` and `run-<run_id>` tags. It checks
   the digest from the build result and attests provenance. It has no write
   access to Git refs.
7. `cleanup-tag` deletes the temporary tag. It has the write access that the
   build job no longer needs.
8. `deploy-dev` calls `deploy-app.yml` with `environment: development` and the
   digest. The called job validates the input, reads the environment, checks
   the host script markers, then runs `erp-deploy <digest>` and
   `erp-smoke <digest>` on the development host.
9. `check-latest` compares `github.sha` with the current head of `develop`.
   The run stops before production when a newer commit has landed. You must
   approve the newest run.
10. `deploy-prod` starts only after development passes and the commit is
    current. The `production` environment requires review. After approval the
    called job deploys the same digest and runs the same smoke checks.
11. `record` prints the digest, the result of each job, the actor and the run
    URL. It runs even when an earlier job fails.

## 5. Job reference

### `ci.yml` jobs

| Job | Runs when | Needs | Token scope | Outputs |
|---|---|---|---|---|
| `tests` | Pull request and push to `develop` | none | `contents: read` | none |
| `lint` | Push to `develop` only | none | `contents: read` | none |
| `pin-commit` | Push to `develop` only | `tests` | `contents: write` | `tag` |
| `build` | Push to `develop` only | `tests`, `lint`, `pin-commit` | `contents: read`, `id-token: write`, `attestations: write` | `digest`, `previous_digest`, `sha` |
| `cleanup-tag` | Push to `develop`, always | `pin-commit`, `build` | `contents: write` | none |
| `deploy-dev` | Push to `develop` only | `build` | `actions: read`, `contents: read` | called workflow outputs |
| `check-latest` | Push to `develop`, after development passes | `build`, `deploy-dev` | `contents: read` | none |
| `deploy-prod` | Push to `develop`, after the checks pass | `build`, `deploy-dev`, `check-latest` | `actions: read`, `contents: read` | called workflow outputs |
| `record` | Always after the jobs above | `build`, `deploy-dev`, `check-latest`, `deploy-prod` | `contents: read` | none |

The ruleset requires the check named `tests`. Do not rename that job without
updating the ruleset. The build outputs are the only inputs to the deploy jobs.
`lint` calls `linter.yml` at the same commit. It adds both lint jobs to the run
graph.

### `deploy-app.yml` jobs

| Job | Runs in | What it does |
|---|---|---|
| `Validate` | `knapsfs/deployment` | Trims whitespace, checks the digest format, checks the environment name and prints the request summary |
| `Deploy <environment>` | `knapsfs/deployment` | Checks the Tailscale key when enabled, connects to the tailnet, installs the SSH key, reads host variables, checks script markers, then runs `erp-deploy` and `erp-smoke` |

The approval attaches to `Deploy production`. It does not attach to a job in
`ci.yml`. GitHub does not allow `environment:` on a job that calls a reusable
workflow.

### `rollback.yml` jobs

| Job | Runs in | What it does |
|---|---|---|
| `validate` | `knapsfs/dhanada` | Trims and checks the digest, confirms that the image exists in Docker Hub, then prints the rollback summary |
| `deploy` | `knapsfs/deployment` | Calls the same reusable workflow with `environment: production` |

## 6. Data and trust flow

The build emits `steps.push.outputs.digest`. Both deploy jobs read
`needs.build.outputs.digest`. Neither job resolves a tag and neither job
rebuilds the image.

The callers pass only `CI_DEPLOY_SSH_KEY` and `TAILSCALE_AUTH_KEY` by name.
The called job sets `environment:` in the deployment repository, so it reads
the values from that repository's environments. An environment secret with the
same name takes precedence over the value passed by the caller.

The SSH key exists only in those environments. The pipeline holds no vault
password and no sudo password.

The called workflow uses the caller's Git ref. The deployment branch policy
must allow `develop`. Otherwise GitHub blocks both deploy jobs.

Third-party actions use version tags. Dependabot proposes updates. The
`frappe_docker` checkout is pinned to commit
`305872d1881663307f6e811fad3377ea49214e19`.

The host scripts record the deployed digest and the migration time in
`/var/lib/erp/deployed-state`. `erp-smoke` reads that file and compares it with
the digest it receives. It also checks the running containers, restart counts,
Dhanada endpoints and static assets.

## 7. One-time setup

### This repository

| Kind | Name | Value |
|---|---|---|
| Secret | `DOCKERHUB_USERNAME` | Account that owns `knapsdocker/dhanada` |
| Secret | `DOCKERHUB_TOKEN` | Token with push access to `knapsdocker/dhanada` |
| Secret | `WHATSAPP_ACCESS_TOKEN` | Optional token used by the tests |

Keep the Docker Hub repository private. Delete `DEPLOYMENT_REPO_DISPATCH_TOKEN`
because no workflow dispatches a deployment run. Allow this repository to call
reusable workflows from `knapsfs/deployment`.

### Deployment repository

| Environment | Settings |
|---|---|
| `development` | Variables `TARGET_SERVER_HOST`, `CI_DEPLOY_USER` and `SSH_PORT`. Secret `CI_DEPLOY_SSH_KEY`. Optional secret `TAILSCALE_AUTH_KEY` with `vars.TAILSCALE_ENABLED`. No reviewer by default. |
| `production` | The same variables and SSH key. One required reviewer. Deployment branches allow `develop`. |

For now the repository owner is the only production approver. Turn prevent
self-review off, because the owner pushes to `develop` and starts the run. With
self-review on, GitHub would block the owner from approving that run. When a
second maintainer joins, add that person as a reviewer and turn prevent
self-review back on.

Both callers use `deploy-app.yml@main`. The deployment default branch must
contain the reusable workflow before this pipeline is merged. Changes to the
reusable workflow take effect on the next run.

### Host scripts

1. Merge the reusable workflow to the deployment default branch.
2. Run `playbooks/site.yml --tags deploy_scripts` against both hosts.
3. Check that `/usr/local/bin/erp-smoke` has `# erp-smoke-schema: digest-v2`.
4. Check that `erp-deploy` writes `/var/lib/erp/deployed-state`.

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

These checks stay outside `ci.yml` on purpose. They protect the pipeline
definition. `lint` in `ci.yml` re-runs the lint workflow on the merged commit.
It does not replace the pull request checks.

## 9. Failure and recovery

| Failure | Result | Action |
|---|---|---|
| A PR check fails | The pull request cannot merge | Fix the pull request |
| `tests` fails on a push | The build and deploys do not start | Read the test log and fix `develop` |
| `lint` fails on a push | The build and deploys do not start | Read the lint job log and fix `develop` |
| `build` fails | No image exists for the commit | Read the build log |
| `cleanup-tag` fails | The run continues, but a tag remains | Delete the tag by hand |
| `deploy-dev` fails | The production job never starts | Read the job log and the host `erp-deploy` output |
| Development `erp-smoke` fails | The production job never starts | Fix the host or the image, then re-run the failed job |
| `check-latest` fails | The production job is skipped | Cancel the stale run and use the newest run |
| The reviewer rejects approval | Production keeps the old digest | Cancel the stale run or approve the intended run |
| Production `erp-smoke` fails | The host rolls back the image | Check the database state and restore the backup if a migration failed |
| An older digest is needed | Use the rollback workflow | Follow section 10 |

## 10. Operating procedures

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

### Redeploy a digest to development

1. Use the rollback workflow for production. It has no development option.
2. To put an old digest on development, add a manual dispatch workflow that
   calls `deploy-app.yml` with `environment: development`.
3. Do not re-run the whole CI run for this purpose. That rebuilds the image
   and creates a new digest.

### Verify a run

1. Open the run in the `dhanada` Actions tab.
2. Check that the run graph shows `tests`, `lint`, `Pin commit`, `build`,
   `Clean up tag`, `Deploy development`, `Check latest commit`,
   `Deploy production` and `Record release`.
3. Open the build summary and copy the digest.
4. Open the linked deployment run and check the environment and the digest.
5. Check who approved the production environment.

## 11. Open issues

These items are not done. They are the next improvements.

1. **Medium. A waiting approval holds the environment concurrency group.**
   Later production deploys queue behind it. Set a job timeout on the
   production deploy and cancel stale runs by hand.
2. **Low. Base images still use tags.** The `frappe_docker` recipe is pinned,
   but `frappe/build:version-16` and `frappe/base:version-16` can change.
   Full digest pinning needs a local copy of the Containerfile.

## 12. Named secret map

Both `deploy-dev` and `deploy-prod` in `ci.yml` use this map. The `deploy` job
in `rollback.yml` uses it too. The values come from the deployment
environments.

```yaml
    secrets:
      CI_DEPLOY_SSH_KEY: ${{ secrets.CI_DEPLOY_SSH_KEY }}
      TAILSCALE_AUTH_KEY: ${{ secrets.TAILSCALE_AUTH_KEY }}
```

## 13. Reference

| Topic | Source |
|---|---|
| Job definitions | `.github/workflows/ci.yml` and `.github/workflows/rollback.yml` in `knapsfs/dhanada` |
| Deployment lane | `.github/workflows/deploy-app.yml` in `knapsfs/deployment` |
| Two-lane security model | `docs/ARCHITECTURE.md` in `knapsfs/deployment` |
| Server setup and environments | `docs/RUNBOOK.md` section 13 in `knapsfs/deployment` |
| Application acceptance | `docs/RUNBOOK.md` section 12.1 in `knapsfs/deployment` |
| Guard rules and rulesets | `docs/DEPLOYMENT.md` sections 7 and 8 in this repository |
