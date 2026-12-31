# Architecture

ChessNerd is a static React and TypeScript application. [Decision 001](decisions/001-static-library.md) describes the hosting and navigation choices.

## Current behavior

- `site/src/library.ts` defines the topic tree. Each stable ID doubles as a URL fragment. One lookup supplies the navigation path, heading, breadcrumb and current topic. The empty route and unknown links open Piece Movement.
- The header, collapsible tree and modal drawer surround a single content region. Branches have overview pages. The Pawn route opens the interactive board. Other leaves show previews.
- Appearance follows the system or a light/dark override. Only the appearance preference is written to browser storage. If storage is blocked, changes last until reload.
- Vite builds `site/` to `dist/`. CI tests the build under the Pages subpath. Only a successful main build supplies the Pages deployment artifact. A manual CI run on main can redeploy.

## Interactive board

[Decision 002](decisions/002-chess-session.md) describes the rules and timeline. The session owns the initial FEN, move list, cursor and current position. Seeking changes the position without editing the recorded line. The move table and playback controls ask the page to seek. The board accepts a position and emits UCI move requests.

The board owns transient selection, drag, keyboard focus and promotion choices. Orientation is a view preference within the page. Coordinates always refer to chess squares. CSS variables supply board colors, and a piece renderer can replace the default SVGs. Selection, legal targets, check and previous-move markers belong to the game display. Instructional arrows and square marks use chess coordinates. The board projects them in the current orientation, labels the marks and leaves pointer input to the squares. A separate manual overlay slot remains available for user drawings.

## Lessons

A lesson defines a starting FEN, a sequence of expected UCI moves and a conclusion. Each move has an objective, a hint and one or more explanations for the position **before** the move. Each explanation owns its complete set of marks. The last explanation illustrates the requested move and supplies the optional Practice hint overlay.

- Learn tracks an explanation index alongside the chess cursor. Previous Step and the guide’s forward action traverse explanations as well as moves. Seeking a recorded move opens the first explanation at that position. A deviation hides the teaching marks and offers a return to the last matching position.
- Practice starts a new session. Only a legal move matching the current objective advances the cursor. An incorrect attempt updates feedback while retaining the session and hint. History is read-only, and success clears the hint. Reset starts the current mode again.

The lesson controller owns mode-specific state and validation. The board reports moves and illegal attempts without knowing the objective or piece lesson. Future training modes can reuse the session and annotations with their own progression rules.

## Future work

The [roadmap](roadmap.md) includes manual drawings, Challenge and more original lessons. Green marks useful squares, yellow marks the last move, and red marks danger. Pair visual relationships with text. Keep manual drawings independent of lesson hints.
