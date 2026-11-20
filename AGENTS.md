<!-- BEGIN:turborepo-agent-rules -->

# This is NOT the Turborepo you know

Turborepo configuration, task behavior, and CLI commands can vary between installed versions and may differ from your training data. Resolve the `turbo` package from this file's directory or relevant workspace; in monorepos, it may not be visible from the repository root. For example, run `node -p "require.resolve('turbo/package.json')"` from a workspace that depends on `turbo`.

Read `docs/README.md` inside that installed package first, then read the relevant pages from its `docs/` directory before changing Turborepo configuration or commands. Heed deprecation notices. These bundled docs match the installed package version and are available without network access.

This block is written and re-added by `turbo` before repository-scoped commands when an AI agent is detected. In the Turborepo source repository, its template is defined in `crates/turborepo-cli/src/cli/agent_guidance.rs`. Removing the managed block while updates are enabled means a later qualifying invocation will add it again. Set `"agentGuidance": true` in the root `turbo.json` or `turbo.jsonc` to opt in; this does not remove an existing block. Keep the block committed with your work to avoid an uncommitted change on the next agent invocation.
<!-- END:turborepo-agent-rules -->

## Git identity

Before committing or pushing, verify the repository-local Git identity and the
authenticated GitHub account. Use `dusker-dynamics` for this repository:

- Author and committer name: `dusker-dynamics`
- Email: `353070900+dusker-dynamics@users.noreply.github.com`
- GitHub account: `dusker-dynamics`

Check `git var GIT_AUTHOR_IDENT`, `git var GIT_COMMITTER_IDENT`, and
`gh api user --jq .login`. Do not commit using an inherited personal identity
such as `idityage`, and do not rewrite published history without approval.
