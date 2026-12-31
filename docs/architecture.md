# Architecture

ChessNerd is a static React and TypeScript application. [Decision 001](decisions/001-static-library.md) describes the hosting and navigation choices.

## Current behavior

- `site/src/library.ts` defines the topic tree. Each stable ID doubles as a URL fragment. One lookup supplies the navigation path, heading, breadcrumb and current topic. The empty route and unknown links open Piece Movement.
- The header, collapsible tree and modal drawer surround a single content region. Branches have overview pages. The Pawn route opens the interactive board. Other leaves show previews.
- Appearance follows the system or a light/dark override. Only the appearance preference is written to browser storage. If storage is blocked, changes last until reload.
- Vite builds `site/` to `dist/`. CI tests the build under the Pages subpath. Only a successful main build supplies the Pages deployment artifact. A manual CI run on main can redeploy.

## Interactive board

[Decision 002](decisions/002-chess-session.md) describes the rules and timeline. The session owns the initial FEN, move list, cursor and current position. Seeking changes the position without editing the recorded line. The move table and playback controls ask the page to seek. The board accepts a position and emits UCI move requests.

The board owns transient selection, drag, keyboard focus and promotion choices. Orientation is a view preference within the page. Coordinates always refer to chess squares. CSS variables supply board colors, and a piece renderer can replace the default SVGs. Selection, legal targets, check and previous-move markers belong to the game display. The board reserves independent instructional and manual overlay slots for the next milestone.

The Pawn page matches the played moves up to the cursor against the authored sequence. A deviation shows free play and offers a return to the last matching position. The lesson supplies prompts before each move and explanations for the resulting position. The board itself does not evaluate lesson progress.

## Future work

The [roadmap](roadmap.md) adds teaching overlays, training modes and more original lessons. Green marks useful squares, yellow marks the last move, and red marks danger. Pair visual relationships with text. Keep manual drawings independent of lesson hints.
