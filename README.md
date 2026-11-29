# MfTutorial — pnpm + Nx workspace

This project was generated using [Angular CLI](https://github.com/angular/angular-cli) version 22.3.0.

## Setup

Install Node.js 24.x (24.15.0 or newer) or Node.js 26+, then install [pnpm 12.18.0](https://pnpm.io/installation) (the version pinned in `package.json`).
Then install dependencies using the committed lockfile:

```bash
pnpm install --frozen-lockfile
```

This repository contains three pnpm workspace packages: `@mf-tutorial/shell` in
`projects/shell`, `@mf-tutorial/mfe1` in `projects/mfe1`, and
`@mf-tutorial/shared-service` in `projects/shared-service`. App runtime dependencies
belong to each package; shared Angular CLI, builders, TypeScript and test tools
remain at the root. There is one root `pnpm-lock.yaml` and one root `angular.json`.

To install for one app plus shared root tooling, use
`pnpm --filter mf-tutorial --filter @mf-tutorial/shell... install --frozen-lockfile`
(replace the shell package with `@mf-tutorial/mfe1` for the remote).

## Development server

To start both development servers, run from the root:

```bash
pnpm start
```

Open `http://localhost:4200/flights`: the shell on port 4200 lazy-loads the remote
on port 4201. Both servers must be running. Stop them with Ctrl+C.

For separate terminals, run `pnpm --filter @mf-tutorial/mfe1 start` and
`pnpm --filter @mf-tutorial/shell start`. Root aliases `pnpm start:mfe1` and
`pnpm start:shell` are also available. Inside either package directory,
`pnpm start` serves only that app. Each package has `serve`, `build`, `watch`
and `test` scripts that explicitly select its Angular project.

VS Code's **Debug shell + mfe1** configuration starts both servers and opens
`/flights`. Individual shell and remote debug configurations are also available.

Each federation config passes its own directory to `fromPackageJson`, so sharing
reads the app manifest rather than the root tooling manifest. Keep both apps'
shared Angular versions aligned; singleton and strict version checks remain enabled.
The workspace's targeted `publicHoistPattern` makes Angular runtimes, RxJS, tslib
and es-module-shims visible to the existing builders that resolve from the root.
Their dependency declarations remain in the app packages; avoid divergent Angular
versions because these root-based builders use one shared runtime installation.

## Shared Angular service

Both apps depend on `@mf-tutorial/shared-service` using `workspace:*`, so pnpm
links the local package rather than fetching it from a registry.

```ts
import { inject } from '@angular/core';
import { SharedService } from '@mf-tutorial/shared-service';

const shared = inject(SharedService); // inside an Angular injection context
shared.increment();
console.log(shared.count());
```

`pnpm --filter @mf-tutorial/shared-service build` runs `ngc` directly, producing
partial Angular ESM and declarations in `projects/shared-service/dist`. Package
exports resolve those artifacts; no TypeScript path alias is required. App
start/serve/watch/test scripts compile the package before running Angular.
Production build scripts use the Nx dependency graph to compile it once.
For library edits during development, also run
`pnpm --filter @mf-tutorial/shared-service watch` in another terminal.

Open `/flights` in the shell: both components show **Shared count**. Use
**Increment from Shell** or **Increment from Flights** to update both counters.
The development federation configs discover the dependency from each app's manifest
and share it as a singleton; `providedIn: 'root'` supplies one instance within
the shell's Angular injector. Opening mfe1 on port 4201 separately creates its
own application and counter. The targeted public hoist also exposes this package
to the federation resolver that starts at the Angular workspace root.

## Code scaffolding

Angular CLI includes powerful code scaffolding tools. To generate a new component, run:

```bash
pnpm ng generate component component-name --project shell
```

For a complete list of available schematics (such as `components`, `directives`, or `pipes`), run:

```bash
pnpm ng generate --help
```

## Building

Build both production artifacts from the workspace root.

```bash
pnpm build
```

Nx 24.1.0 orchestrates the existing Angular CLI / Native Federation builders;
Angular configuration and runtime sharing are unchanged. `pnpm build` runs both
apps and schedules `shared-service:build` once through `dependsOn: ["^build"]`.
Direct builds such as `pnpm --filter @mf-tutorial/mfe1 build` also use Nx and build
the dependency first. Start, watch and test commands remain available.

`pnpm graph` displays the package graph: `shell -> shared-service` and
`mfe1 -> shared-service`, inferred from their `workspace:*` dependencies.
`pnpm exec nx show projects --affected --base=master --head=HEAD` previews changes;
`pnpm build:affected --base=master --head=HEAD` builds affected projects. Use real
base/head revisions with fetched Git history. An mfe1-only edit affects mfe1;
a shared-service edit affects both apps and the library.

Each build caches only its own output: `dist/shell`, `dist/mfe1`, or
`projects/shared-service/dist`. Production inputs exclude test specs, test config
and generated library output, and include dependency sources, root Angular / TS /
workspace / lock configuration, installed dependencies, Node versions / OS /
architecture, pnpm version, and build environment variables declared in `nx.json`.
Add any future build-time environment variable there before using it. Pages base
path rewriting runs after the build and is never cached as an app build.
`pnpm exec nx reset` clears local Nx state; `--skip-nx-cache` forces a build.

Publish the two directories on the same origin.

| URL path | Publish directory    | Contents                                                        |
| -------- | -------------------- | --------------------------------------------------------------- |
| `/`      | `dist/shell/browser` | Shell application, federation manifest, and shared dependencies |
| `/mfe1/` | `dist/mfe1/browser`  | Exposed component and Native Federation metadata                |

The production manifest points to `/mfe1/remoteEntry.json`. The remote treats
shared dependencies such as Angular, RxJS and tslib as externals. The shell's
import map resolves those imports to files served from the shell directory. Publish
the shell and remote from the same workspace build so those dependencies stay aligned.
Configure the shell's SPA fallback to serve `index.html` for routes such as
`/flights`, and serve `/mfe1/` as static files.

Use `pnpm --filter @mf-tutorial/shell build` or `pnpm --filter @mf-tutorial/mfe1 build`
to build one artifact. `pnpm watch` watches both builds in parallel. Use `pnpm start`
for the local development servers, including the standalone mfe1 preview on port 4201.

## GitHub Pages

In the repository's **Settings → Pages → Build and deployment**, select
**GitHub Actions** as the source. The workflow does not change repository settings.
Push to `master` (the default branch), or run **Deploy GitHub Pages** manually
with the default branch selected. Other branches cannot deploy. The deployment
job publishes the complete site and exposes its URL in the `github-pages` environment.

The workflow uses Node.js 24.15.0, pnpm 12.18.0 and a frozen lockfile. Official
[Pages actions](https://docs.github.com/en/pages/getting-started-with-github-pages/using-custom-workflows-with-github-pages)
configure metadata, upload the artifact and deploy it. Only the deployment job
receives Pages and OIDC write permissions; deployments run sequentially.

Each run installs dependencies from the lockfile, builds both shell and mfe1,
and assembles their outputs into a single Pages artifact.

Pages assembly is separate from reusable production outputs. To reproduce it:

```bash
pnpm build
node scripts/prepare-pages.mts /nf-tutorial
```

Publish `dist/pages` at `/nf-tutorial/`. Use `node scripts/prepare-pages.mts ""`
for a root/custom-domain site. The workflow obtains this base path from Pages
metadata. Assembly sets the shell's HTML base and federation manifest, copies
the remote under `mfe1/`, and leaves `dist/shell/browser` and `dist/mfe1/browser`
unchanged. Federation metadata's relative module/shared URLs resolve against
their absolute entry URLs, anchored to the HTML base even on nested routes.

Open `/nf-tutorial/flights/` directly or follow **Flights** to see the remote and
the shared singleton counter. For any path without a matching static file, Pages
serves `404.html` with HTTP 404. It contains the same shell HTML as `index.html`,
so Angular handles the requested URL when opening a deep link or refreshing it.
For local development or conventional production hosting, use the commands above.

## Running unit tests

To execute unit tests with the [Vitest](https://vitest.dev/) test runner, use the following command:

```bash
pnpm --filter @mf-tutorial/shell test --watch=false
pnpm --filter @mf-tutorial/mfe1 test --watch=false
```

## Running end-to-end tests

No end-to-end test runner is configured. To check federation manually, start both
apps with `pnpm start`, open the shell, and follow **Flights**. The remote should
render the **Flights** panel beside the shell counter (stacked on narrow screens); a direct reload of `/flights` should
also work.

## Additional Resources

For more information on using the Angular CLI, including detailed command references, visit the [Angular CLI Overview and Command Reference](https://angular.dev/tools/cli) page.

## CI and task cache

Pull request CI checks out the PR head with full history and compares the PR base
SHA with the head SHA. It restores only the production cache written by the
master Pages workflow; PR jobs never save that namespace. With no trusted cache,
CI bootstraps both production builds, then runs affected builds (normally cache
hits). With a warm cache it builds only affected projects. This bootstrap is
intentional: the first PR still exercises the complete production integration.

Pages keeps its push-to-master / manual triggers, default-branch guard,
permissions and github-pages environment. It always runs
`nx run-many -t build -p shell mfe1`, so both outputs exist even when one is
unchanged; then the existing preparation script assembles and uploads the full
site. No Cloudflare or external cache/release service is involved.

Nx explicitly stores its task cache in `.nx/cache`. For this pinned Nx version,
`.nx/workspace-data` also contains the local cache database, so Actions restores
and saves both directories together. CI sets `NX_DB_NAME=nx-ci` because Nx 24.1.0
otherwise names the database using a machine ID; this keeps the restored index
readable on the next runner. Recheck this pinned-version detail when upgrading Nx.
Keys separate runner OS/image, Node, pnpm,
Nx and lockfile, with a commit suffix and a same-toolchain restore prefix.
Only successful trusted master builds save. GitHub Actions cache branch scoping
allows PRs to read base-branch caches without letting them replace master caches.
See [Nx cache location](https://nx.dev/docs/kb/change-cache-location) and
[GitHub cache access restrictions](https://docs.github.com/en/actions/using-workflows/caching-dependencies-to-speed-up-workflows#restrictions-for-accessing-a-cache).

## Site versions (Nx Release)

The private root, shell, mfe1 and shared-service packages use one fixed site
version. Nx Release updates their manifests and lockfile together, maintains the
root `CHANGELOG.md`, and creates `site-v{version}` Git tags. There is no npm
publication: all packages remain private and the supplied release commands
always pass `--skip-publish`. No GitHub release or remote push is automatic.
The standard `@nx/js` version actions handle pnpm manifests; no custom release
script or external release automation is needed.

Preview the first release from a clean checkout with fetched history:

```bash
pnpm release:dry-run 0.1.0 --first-release
```

For later releases, preview `pnpm release:dry-run patch` (or an explicit version).
The current version comes from the last `site-v*` tag, falling back to package
manifests for bootstrap. Explicit version choices avoid depending on a commit
message convention. Dry run prints manifest, changelog, commit and tag operations
without applying them, publishing packages, or pushing. Review the full output.

When a maintainer intentionally performs a release, start on a clean master
checkout, run the tests/builds, preview, then run
`pnpm release:site 0.1.0 --first-release` (omit `--first-release` subsequently).
That command writes versions/changelog and creates a local commit/tag; review
those changes before manually pushing the commit and tag. The master commit
triggers the existing Pages deployment. Release operations are separate from
ordinary feature PRs; do not run a real release just to validate this setup.
