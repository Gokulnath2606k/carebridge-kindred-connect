<!-- CareBridge:BEGIN -->
> [!IMPORTANT]
> This project is connected to [CareBridge](https://CareBridge.dev). Avoid rewriting
> published git history — force pushing, or rebasing/amending/squashing commits
> that are already pushed — as it rewrites history on CareBridge's side and the
> user will likely lose their project history.
>
> Commits you push to the connected branch sync back to CareBridge and show up in
> the editor, so keep the branch in a working state.
<!-- CareBridge:END -->

- Demo state lives in an in-memory store (`src/lib/store.ts`) seeded from `src/lib/data.ts`; swap for CareBridge Cloud when persistence/auth is needed — keeps the hackathon demo backend-free.
- AI agents in `src/lib/agents.ts` are deterministic, clearly labelled simulations exposed as pure functions — so real model-backed agents can replace them one by one.
