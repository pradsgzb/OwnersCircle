# Contributing

Read the [implementation status](docs/ROADMAP.md) first. Use a small feature branch and one testable change per pull request.

1. Run `npm ci` with Node 24. Start the embedded demo with `npm run demo`.
2. Define the expected behavior and failure case. Use fictional records.
3. Add the test and implement the change together. Keep SQL parameterized. Resolve user identity and access on the server.
4. Add schema changes in a new numbered file under `db/migrations`. Stop the embedded app before running database scripts.
5. Run `npm run format`, `npm run check`, `npm run build` and the relevant browser checks. Use the PostgreSQL test mode for transactional changes.
6. Update the roadmap and include a verification summary in the pull request.

Keep deployment credentials outside Git. Report suspected data exposure to the repository owner privately. Exclude invitation URLs, session cookies and live member or tenant information from issue reports.
