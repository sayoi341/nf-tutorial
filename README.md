# MfTutorial — pnpm workspace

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
start/serve/build/watch/test scripts compile the package before running Angular.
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
