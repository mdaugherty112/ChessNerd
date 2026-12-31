# Architecture

ChessNerd is a static React and TypeScript application. [Decision 001](decisions/001-static-library.md) describes the hosting and navigation choices.

## Current behavior

- `site/src/library.ts` defines the topic tree. Each stable ID doubles as a URL fragment. One lookup supplies the navigation path, heading, breadcrumb and current topic. The empty route and unknown links open Piece Movement.
- The header, collapsible tree and modal drawer surround a single content region. Branches have overview pages. All six piece-movement routes open the shared lesson page. Other leaves show previews.
- Appearance follows the system or a light/dark override. Only the appearance preference is written to browser storage. If storage is blocked, changes last until reload.
- Vite builds `site/` to `dist/`. CI tests the build under the Pages subpath. Only a successful main build supplies the Pages deployment artifact. A manual CI run on main can redeploy.

## Interactive board

[Decision 002](decisions/002-chess-session.md) describes the rules and timeline. The session owns the initial FEN, move list, cursor and current position. Seeking changes the position without editing the recorded line. The move table and playback controls ask the page to seek. The board accepts a position and emits UCI move requests.

The board owns transient selection, drag, keyboard focus and promotion choices. Orientation is a view preference within the page. Coordinates always refer to chess squares. CSS variables supply board colors, and a piece renderer can replace the default SVGs. Selection, legal targets, check and previous-move markers belong to the game display. Instructional arrows and square marks use chess coordinates. The board projects them in the current orientation, labels the marks and leaves pointer input to the squares. A separate manual overlay slot remains available for user drawings.

## Lessons

A registry maps piece topic IDs to lesson definitions. Section-based lessons contain ordered teaching sections and independent practice exercises. Each section defines a starting FEN, expected UCI moves, one or more explanations before each move, and a conclusion. Each explanation owns its complete set of marks.

- Learn tracks the current section and explanation index alongside the chess cursor. Previous Step and the guide’s forward action traverse explanations, moves and sections. A new section starts a fresh session. Returning across a section boundary reconstructs its completed authored line. Seeking a recorded move opens the first explanation at that position. A deviation hides the teaching marks and offers a return to the last matching position.
- Practice exercises have their own FEN, objective, a nonempty list of accepted UCI moves, a hint with optional marks, and a success explanation. The engine accepts any listed legal answer. A single-entry list also supports objectives that require an exact move, such as a future opening variation. Incorrect attempts retain the session and hint. Success clears hints and leaves the move visible until Next Exercise opens a fresh position. History is read-only.
- The original continuous lesson format remains supported. Pawn uses one line for demonstration and practice and advances immediately on a correct move. Reset restarts the current mode for either format.

Movement study positions may contain only kings and the relevant pieces. The rules adapter checks legal moves and king safety, while the study session allows exercises in positions that would be drawn in a competitive game. The new exercises require one move each. Multi-move branching exercises and scored challenge modes remain future work.

The lesson controller owns mode-specific state and validation. The board reports moves and illegal attempts without knowing the objective or piece lesson. Future training modes can reuse the session and annotations with their own progression rules.

## Future work

The [roadmap](roadmap.md) includes manual drawings, Challenge and more original lessons. Green marks useful squares, yellow marks the last move, and red marks danger. Pair visual relationships with text. Keep manual drawings independent of lesson hints.
