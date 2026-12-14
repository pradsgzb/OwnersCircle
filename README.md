# OwnersCircle

A private rental workspace for owners in one apartment complex. Try the flow from an administrator's one-use invitation to an owner's first listing and referral.

**[Full product brief](docs/REQUIREMENTS.md) · [Implemented scope and roadmap](docs/ROADMAP.md) · [Architecture](docs/ARCHITECTURE.md) · [Contributing](CONTRIBUTING.md)**

## Run the demo

Install Node.js 24 with npm. Extract the archive, open a terminal in the `ownerscircle` folder containing `package.json` and run the following commands. They work in PowerShell and a POSIX shell.

```sh
npm ci
npm run demo
```

Open [http://127.0.0.1:3000](http://127.0.0.1:3000). Select **Owner** or **Admin**. No API keys, Docker or database server are needed. Use fictional data only. Keep this development server on your own machine.

The demo creates Maple Heights with 12 flats, nine fictional members and three active rental leads. Repeating the command preserves changes in `.local/data`. Stop it with Ctrl+C. To start again with fresh fixtures, stop the server and rename that directory before rerunning the demo.

| Try this | What to expect |
| --- | --- |
| Owner → My flats → Edit B-2102 | Change furnishing, inventory, asking rent or availability. Save and reload to check persistence. |
| Community → Agenda | See expected availability in date order. Filter by layout or status. |
| Search for `a803` → Refer | Send requirements directly to the owner of A-803. Use Share lead for the community. |
| Rental leads | See matches by layout, asking rent and move-in date. Close your own leads. |
| Admin → Invite owner | Create a flat and a one-use link. Reissue it by repeating the exact flat number. |
| Invitations | Check claimed, pending, expired and revoked links. Revoke a pending link. |

### Try a complete invitation

1. Sign in as **Admin**. Invite `new@example.test` for an unused flat such as `D-1902`. Copy the link before closing the dialog.
2. Open the link in a private browser window on the same computer. Enter a fictional name, the invited address and a new password of 12–128 characters. Links are copied manually.
3. Edit the new flat and select **Available now**. Enter an asking rent and choose whether to share it.
4. Refresh the administrator page. Find the flat in the community directory. Reopen the original invitation to confirm it has been consumed.
5. To attach another flat, issue another invitation for the same email and use the account's existing password.

## Create your private GitHub repository

The distributed ZIP includes a local Git repository with a first commit on `main` and no remote. The commands below require Git and the [GitHub CLI](https://cli.github.com/). Use a new repository name in your own account, or replace `ownerscircle` with `your-organization/ownerscircle`.

```sh
git status
gh auth login
gh repo create ownerscircle --private --source=. --remote=origin --push
```

If GitHub CLI is already signed in, check the selected account with `gh auth status` and skip login. The final command creates a private repository and pushes the commit. It does not deploy the application.

If your archive tool omitted the Git metadata, check that `.gitignore` and `.github/workflows/ci.yml` were extracted. Run the following commands only in the extracted project folder before creating the remote.

```sh
git init -b main
git add .
git commit -m "Start OwnersCircle"
```

You can also add the extracted folder as a local repository in GitHub Desktop. When publishing it, keep the repository private.

## Development stack

| Component | Choice |
| --- | --- |
| Application | Next.js 16 App Router, React 19 and strict TypeScript |
| Interface | Tailwind CSS 4, custom CSS and Lucide icons |
| Server | Next.js route handlers, Zod and Node crypto |
| Database | PostgreSQL via pg, with PGlite for the embedded demo |
| Testing | Node test runner, Playwright and Biome |
| GitHub | CI workflow, Dependabot, issue templates and pull request checklist |

The app uses email and password sign-in for the starter. Owners obtain an account only through an administrator's invitation. The email is checked against the invitation. Independent mailbox verification, account recovery and automated delivery are future work.

## Tests and development commands

Stop the development server before running migrations or browser tests in the same checkout.

```sh
npm run check
npm run build
npx playwright install chromium
npm run test:e2e
```

| Command | Purpose |
| --- | --- |
| `npm run dev` | Start an initialized development environment |
| `npm run db:migrate` | Apply pending SQL files in order |
| `npm run db:seed` | Initialize the local demo only |
| `npm run db:admin` | Create a first administrator on empty external PostgreSQL |
| `npm run check` | Lint, format check, type-check and run service tests |
| `npm run format` | Apply formatting and safe lint fixes |
| `npm test` | Test with a fresh in-memory database or a dedicated PostgreSQL test URL |
| `npm run test:e2e` | Start a separate local development server on port 3107 using `.local/e2e` and run two Chromium journeys |
| `npm run build` | Compile and type-check the production bundle |

Set `TEST_DATABASE_URL` in the test process environment for a separate test database. The service tests create and remove a randomly named schema. Use a disposable database where the test user can create schemas. The GitHub workflow runs both database modes and installs Chromium automatically.

## Use a PostgreSQL server

1. Provision a private, empty PostgreSQL database. Set `DATABASE_URL` through your environment or an untracked `.env.local`. See [.env.example](.env.example). Use a direct connection for migrations and require verified TLS for remote databases.
2. Run `npm run db:migrate`. Supply `COMMUNITY_NAME`, `ADMIN_EMAIL` and a unique `ADMIN_PASSWORD` of at least 16 characters as temporary environment variables.
3. Run `npm run db:admin` once. Remove the bootstrap variables. This command refuses to overwrite an existing community.
4. For local development with this database, run `npm run dev`. The demo shortcuts are hidden when a database URL is configured.
5. For a staging build, set `APP_ORIGIN` to the exact HTTPS origin without a trailing slash. Run `npm run build` followed by `npm start` behind HTTPS. Production mode requires external PostgreSQL and secure cookies. Use the same origin for the browser and API.

## Scope and release status

This is a development starter. A private GitHub repository controls access to source code. It does not make an externally deployed application private. Complete the [pilot checklist](docs/ARCHITECTURE.md#before-a-real-pilot) before entering real member or tenant information.

Photo uploads, visit scheduling, lease generation, rent accounting, billing, messaging integrations and the remaining product requirements are tracked in the [roadmap](docs/ROADMAP.md). No rent is collected and no service fee is charged. The 10% example in the brief is a proposal.
