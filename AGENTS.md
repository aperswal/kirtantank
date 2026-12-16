# Kirtan Tank — After Hours

An interactive 3D kitchen / electronics workshop portfolio. React, TypeScript, Vite, React Three Fiber, Three.js, pnpm. Deployment target is Vercel.

- Keep the room as the main experience. Preserve orbit, walk, touch controls, accessible section index, and WebGL fallback.
- Keep scene geometry procedural and locally defined. Do not introduce third-party models or runtime asset dependencies without a reason.
- Use src/content/portfolio.ts as the source for card copy. Only publish verified resume and contact facts. The current brief supplies interests, not employment or education history.
- Avoid React state updates on every animation frame. Dispose GPU resources. Respect reduced motion and hidden tabs.
- Keep keyboard events out of form controls, cards, and dialogs. Clear held movement on blur or mode change.
- Test movement boundaries and DSP math. Run pnpm build and pnpm test before committing.
- The repository is public at the owner's request. Never commit .vercel, .env files, node_modules, screenshots containing private UI, or generated build output.
