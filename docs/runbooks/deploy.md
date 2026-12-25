# Runbook: deploy the Workplace beta

The beta runs at `https://workplace.thefive.space`. It is the Coolify app `thefive-workplace` in the Coolify project "The Five Workplace", on the same server as the HR app but separate from it. There is one deploy, from `main` (SPEC.md Q34): no release tags, no second environment.

## How a deploy runs

1. A pull request merges, and `ci` runs on `main`.
2. When `ci` is green, `.github/workflows/deploy.yml` starts. When `ci` is red, nothing deploys, and the next green push deploys.
3. The job checks that the commit is still the newest one on `main`. Coolify always builds the newest commit, so an older one is left to the run of the newer one.
4. The job calls the Coolify webhook. Coolify builds `Dockerfile`, starts the new container, waits until its health check passes, and only then stops the old one. If the build or the health check fails, the old version stays live.
5. The job waits up to 25 minutes until the health route answers with the new commit, or with a later one that contains it. Coolify builds one app at a time, so a deploy can wait behind one of the HR app. If the commit is not live by then, the job is red.

Do not turn on automatic deploys in Coolify: they would skip steps 2 and 3.

## Which version is live

```bash
curl --fail https://workplace.thefive.space/api/workplace/v1/health
```

`version` is the commit.

## Roll back

- **Usual way:** `git revert` the bad commit in a pull request and merge it. It deploys like any other change.
- **When the beta is down:** in Coolify, open `thefive-workplace`, then "Rollback", and pick the previous image. Then merge the revert too, because the next deploy builds `main` again.

## Logs

- The deploy job: GitHub, Actions, `deploy`.
- The build: Coolify, `thefive-workplace`, Deployments.
- The running app: Coolify, `thefive-workplace`, Logs.

## Secrets

`WP_COOLIFY_WEBHOOK` and `WP_COOLIFY_TOKEN` are repository Actions secrets that the owner sets (`docs/ACCESS-AND-SECRETS.md`). The webhook is the deploy address of `thefive-workplace` and of no other app. The job refuses any other address. The token needs only the "deploy" permission. Coolify tokens cover a whole team, so this one could also start a deploy of the HR app: treat it like an HR secret, and change it every 90 days. To change it, make a new token in Coolify, "Keys & Tokens", put it in the GitHub secret, then delete the old one.
