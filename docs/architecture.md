# Architecture

ChessNerd is a static React and TypeScript application. [Decision 001](decisions/001-static-library.md) describes the hosting and navigation choices.

## Current behavior

- `site/src/library.ts` defines the topic tree. Each stable ID doubles as a URL fragment. One lookup supplies the navigation path, heading, breadcrumb and current topic. The empty route and unknown links open Piece Movement.
- The header, collapsible tree and modal drawer surround a single content region. Branches have overview pages. Leaves currently present a short preview or a coming-soon message.
- Appearance follows the system or a light/dark override. Only the appearance preference is written to browser storage. If storage is blocked, changes last until reload.
- Vite builds `site/` to `dist/`. CI tests the build under the Pages subpath. Only a successful main build supplies the Pages deployment artifact. A manual CI run on main can redeploy.

## Planned boundaries

The [roadmap](roadmap.md) introduces a rules adapter, board, teaching overlays and lessons in sequence. The adapter will validate moves from FEN and derive SAN. One timeline and cursor will drive the position, White/Black history, playback and explanations. Keep the board independent of lesson content and preserve move identities for future PGN support.

Keep manual drawings separate from authored overlays. Green marks useful squares, yellow marks the last move, and red marks danger. Use text explanations alongside color. Author original lesson data with a starting FEN, ordered UCI moves, annotated positions, accepted answers, feedback and optional classifications. Validate it before publication and render text without evaluating scripts.
