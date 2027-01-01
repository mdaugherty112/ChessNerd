# Architecture

ChessNerd is a static React and TypeScript application. [Decision 001](decisions/001-static-library.md) describes the hosting and navigation choices.

## Current behavior

- `site/src/library.ts` defines the topic tree. Each stable ID doubles as a URL fragment. One lookup supplies the navigation path, heading, breadcrumb and current topic. The empty route and unknown links open Piece Movement.
- The header, collapsible tree and modal drawer surround a single content region. Branches have overview pages. Implemented movement, special-move, outcome and SAN routes open the shared lesson page. Move Evaluation Symbols uses the same board and course components with a dedicated demonstration controller. Remaining leaves show previews.
- Appearance follows the system or a light/dark override. The global appearance settings and named presets are stored in a versioned localStorage record. Lesson state stays in memory. If storage is blocked, changes apply for the current session.
- Vite builds `site/` to `dist/`. CI tests the build under the Pages subpath. Only a successful main build supplies the Pages deployment artifact. A manual CI run on main can redeploy.

## Appearance

The appearance module defines the six built-in palettes, texture choices, annotation preferences, and version 1 preference document. The Settings dialog edits a cloned draft and uses a separate sample chess session for its preview. Save validates the draft and commits it globally. Cancel, Escape and closing the dialog discard it. Restore defaults resets the active appearance and retains named presets. The legacy theme key is read when versioned preferences are absent or invalid, then migrated on Save. Import validates the complete document before replacing the draft, and export downloads the saved document. Invalid data and unavailable storage fall back to safe defaults or session-only settings.

The collection manifest maps all twelve color/type combinations to bundled local assets. ChessNerd Classic contains the original twelve SVGs. A new collection becomes selectable when its complete assets are registered and redistribution rights are documented. Texture and palette selection are independent of the collection. The renderer is shared by the board, drag image, promotion dialog and settings preview.

The board applies appearance variables and filters instructional overlays at render time. Check and legal-move indicators retain their rules-based behavior. Optional knight-shaped arrows use the longer leg first and are rendered in board coordinates. The straight/angular toggle changes presentation only.

## Interactive board

[Decision 002](decisions/002-chess-session.md) describes the rules and timeline. The session owns the initial FEN, move list, cursor and current position. Seeking changes the position without editing the recorded line. The move table and playback controls ask the page to seek. The board accepts a position and emits UCI move requests.

The board owns transient selection, drag, keyboard focus and promotion choices. Orientation is a view preference within the page. Coordinates always refer to chess squares. CSS variables supply board colors, and a piece renderer can replace the default SVGs. Selection, legal targets, check and previous-move markers belong to the game display. Instructional arrows and square marks use chess coordinates. The board projects them in the current orientation, labels the marks and leaves pointer input to the squares. A separate manual overlay slot remains available for user drawings.

The board derives transient visual transitions from a validated move connecting adjacent authoritative positions. Forward and reverse motion use the same move data, including castling's rook, en passant's captured pawn and promotion artwork. The current position, labels and legal targets update immediately. Reset, section changes, orientation changes and multi-ply jumps cancel visual motion. CSS transforms use square-relative percentages, so resizing does not detach artwork from the grid. Captured artwork and outgoing teaching arrows are temporary, non-interactive layers. Appearance preferences include animation enablement and speed, with reduced-motion overriding the chosen duration.

## Lessons

A registry maps implemented lesson IDs to lesson definitions. Section-based lessons contain ordered teaching sections and independent practice exercises. Each section defines a starting FEN, expected UCI moves, one or more explanations before each move, and a conclusion. Each explanation owns its complete set of marks.

- Learn tracks the current section and explanation index alongside the chess cursor. Previous Step and the guide’s forward action traverse explanations, moves and sections. A new section starts a fresh session. Returning across a section boundary reconstructs its completed authored line. Seeking a recorded move opens the first explanation at that position. A deviation hides the teaching marks and offers a return to the last matching position.
- Practice exercises have their own FEN, objective, a nonempty list of accepted UCI moves, a hint with optional marks, and a success explanation. The engine accepts any listed legal answer. A single-entry list also supports objectives that require an exact move, such as a future opening variation. Incorrect attempts retain the session and hint. Success clears hints and leaves the move visible until Next Exercise opens a fresh position. History is read-only.
- The original continuous lesson format remains supported. Pawn uses one line for demonstration and practice and advances immediately on a correct move. Reset restores the current exercise position in Practice. Practice controls are available throughout a session, and restart always confirms.

Introductory movement explanations can supply a read-only diagram with an explicit map of pieces and geometric annotations. The board displays it without a turn, legal targets or user moves. Advancing to the playable explanation restores the validated session at the same cursor. Movement study game positions may contain only kings and the relevant pieces. The rules adapter checks legal moves and king safety, while the study session allows exercises in positions that would be drawn in a competitive game. The new exercises require one move each. Multi-move branching exercises and scored challenge modes remain future work.

The lesson controller owns mode-specific state and validation. The board reports moves and illegal attempts without knowing the objective or piece lesson. Future training modes can reuse the session and annotations with their own progression rules.

## Course progression

`site/src/courses.ts` is the ordering and summary registry for implemented courses. Piece Movement retains its six stable lesson IDs. Special Moves, Check and Game Outcomes, and Notation & Symbols each have their own ordered course. Lesson navigation and completion actions read this registry, so preview-only topics never become lesson destinations. New courses can add their own IDs, titles and lesson references without adding ordering logic to piece lessons.

`site/src/learningProgress.ts` stores version 1 completion records under `chessnerd.learning-progress`, independently of appearance preferences. Records use stable `course-id/lesson-id` keys and keep Learn and Practice completion separate. Visiting a lesson marks it in progress. Completion updates are idempotent. Missing or malformed data falls back to an empty record, and the Settings dialog can clear all learning records after confirmation.

Practice exercise progress remains transient session state. Reset Board restores the active exercise position while retaining that session's completed exercise indexes. Retry Exercise clears the active attempt, hint and feedback without removing earned session progress. Restart Practice confirms before clearing the current session. Persistent lesson completion remains intact when practice is restarted.

The navigation tree shows four accessible states: not started, in progress, Learn complete, and Learn plus Practice complete. A practice-only completion remains in progress with an explicit accessible Practice-complete suffix. Course progress summarizes Learn and Practice independently across the course lesson list. Learn-only lessons are excluded from the Practice denominator. Progress status persists, but the current board, hints and in-progress exercise cursor are not resumed after a browser restart. Progress is local to the current browser and is not synchronized between devices.

## Future work

The [roadmap](roadmap.md) includes manual drawings, Challenge and more original lessons. Green marks useful squares, yellow marks the last move, and red marks danger. Pair visual relationships with text. Keep manual drawings independent of lesson hints.


## Fundamentals expansion

The shared Practice exercise model includes recognition questions as well as UCI moves. Choosing a correct answer records the active exercise index through the same idempotent completion path. Questions retain valid starting FENs and can display the relevant move geometry. The board is read-only for questions, so an answer cannot accidentally alter the position. Retry clears the question feedback and hints while retaining completed exercise indexes.

Special Moves and Game Outcomes reuse the rules adapter, session timeline, annotation layer and animation state. The rules adapter uses chess.js 1.4.0 for SAN, legal moves, check, mate and stalemate. Its FEN-based positions do not carry repetition history, so the draw lesson assesses the recorded session prefix with normalized position keys and the halfmove clock. Position keys include the turn, placement, castling rights and legal en passant availability. The adapter deliberately does not invoke chess.js's broad game-over result to terminate study sessions: threefold repetition and the 50-move rule permit claims, whereas fivefold repetition and the 75-move rule are automatic (checkmate takes precedence at the 75-move threshold). Chess.js identifies common insufficient-material cases, but cannot adjudicate every possible dead position. Draw agreement, intended-move claims and tournament adjudication are explained conceptually. See the [FIDE Laws of Chess](https://handbook.fide.com/chapter/E012023), articles 3, 5 and 9.

Move evaluation uses a separate controller over the existing session, board, playback controls, move history and course components. Classification metadata, icon styling, lines and rationale live in one registry. Demonstrations and alternatives are curated editorial teaching illustrations with no evaluation scores or engine dependency. Every example must be played through its authored consequence before it counts toward Learn completion. The completion record persists; the in-session set of viewed examples does not persist until completion. Icons are original reusable SVG components with accessible names, visible symbols and definitions available on hover, focus or selection. The board mark is derived from the evaluated move and the current orientation; history can render optional marks for individual plies.


## Fundamentals refinement

Explicitly authored legal moves use shared movement geometry. Castling supplies a green king track and blue rook track with signed perpendicular offsets in the existing 800-unit SVG viewBox. Screen-relative offsets keep the king track above the rook track in either orientation; the arrowhead fits within an edge square. Green and blue follow the existing movement preference. Threat and strategic arrows retain their authored shape, while legal knight move arrows opt into the global straight/angular preference. The animation frame key includes offset geometry.

Move history and board state derive from the same authoritative session cursor. Seeking backwards retains later moves so playback can advance again. History identifies those rows as future moves and displays the current position, with an animation indicator while artwork is in transit. Section switches and resets replace the session and clear the previous recorded line.

King safety is a derived teaching overlay for the side to move. Legal king destinations come from the rules adapter. Attacked destinations are determined after hypothetically relocating the king and removing a potential captured piece, so the original king square cannot shield a sliding attack. Friendly occupied adjacent squares use a neutral hatch; green marks legal escapes, red marks attacked destinations and representative opposing controllers. The existing check outline remains tied to actual check. Mate and stalemate use the full legal move list, including non-king responses. Sections explicitly choose whether to show safety before or after their authored line; practice only reveals safety on a requested hint or a successful result. Outcome recognition questions conceal the explicit result until then.

SAN explanations can include a structured reference with piece identifiers and token breakdowns. The table reuses ChessPiece with the saved collection and label preferences. Traditional evaluation symbols are taught alongside the existing modern classification examples in the Learn-only evaluation page. No lesson or course IDs or persisted progress keys changed.
