# Roadmap

Phase 0 established the contribution workflow, required checks and GitHub Pages hosting.

## Phase 1

Milestones use isolated worktrees and pull requests; related milestones may share a pull request when requested. Start dependent work from the latest merged main.

1. **Application shell (shipped)** — Browse the complete hierarchy, share topic links and switch appearance on desktop, tablet or phone.
2. **Rules and board (Phase 1.2)** — The Pawn example introduces legal movement, captures, promotion, castling, en passant, FEN loading from lesson data, SAN, flipping, reset, numbered history and playback.
3. **Annotations (Phase 1.8, implemented, awaiting acceptance)** — Independent manual arrows and square highlights, right-click and touch/keyboard annotation mode, four colors, clearing and position-scoped state.
4. **Lesson engine** — Extend the Pawn example with Learn, Practice and Challenge and verify feedback against the current position.
5. **Piece fundamentals (Phase 1.6)** — Teach movement, restrictions and capturing for all six pieces with original examples and exercises. Support independent practice positions and multiple accepted moves.
6. **Appearance and visual learning (Phase 1.7)** — Add persistent board and piece appearance, a draft preview, annotation controls and presets. Expand movement overviews and independent practice exercises.
7. **Practice usability and course progression (Phases 1.7.3–1.7.4)** — Separate board reset, exercise retry and practice restart. Add ordered lesson navigation, completion screens and persistent Learn/Practice progress.
8. **Special Moves (Phase 1.9, implemented)** — Learn and Practice for castling, en passant and promotion, including restrictions and underpromotion.
9. **Check and Game Outcomes (Phase 1.10, implemented)** — Teach check, checkmate, stalemate and other draws. Explain claimable and automatic outcomes using validated study positions and history.
10. **Chess Notation and Move Evaluation (Phase 1.11, implemented)** — SAN Learn and Practice and a Learn-only evaluation section with eleven original icons and twenty-three curated examples. Position Evaluation, Reading Move History, and Understanding Engine Analysis remain previews.
11. **Fundamentals refinement (manually accepted)** — Separate castling tracks, consistent knight arrows, explicit playback position, six mating patterns with distinct practice, derived king-safety visualizations, structured SAN references and traditional annotation instruction in Move Evaluation. FEAT-014 adds a Tricky classification with three conditional traps and safer reply lines.
12. **Interactive Glossary (Phases 1.13.1–3, implemented, awaiting acceptance)** — Fifty original terms, category and definition search, aliases, related terms, shareable interactive demonstrations and contextual definitions that preserve lesson state.
13. **Terminology training (Phases 1.13.4–7, implemented, awaiting acceptance)** — Four flashcard/quiz formats, randomized questions, local mastery records, scheduled reviews, difficulty ratings and independent resets.
14. **Acceptance** — Check keyboards, screen readers, browsers, small screens, deployment and asset records across the complete experience.

## Phase 2 — Board Vision & Visualization

- **Phase 2.0 (implemented, awaiting acceptance)** — Coordinates, square colors, knight visualization and breadth-first pathfinding, sliding-piece geometry, attack recognition, mental move visualization, position memory and reconstruction with freely placed pieces, and local activity statistics.

## Phase 4 — Tactics & Patterns

- **Phase 4.1 (implemented, awaiting acceptance)** — Learn and Practice for Fork, Pin, Skewer, Double Attack, Discovered Attack, Discovered Check, Double Check, Battery, Connected Rooks and Bishop Pair.
- **Advanced Tactics** — Coming soon.

Opening Academy, Middlegame, Endgames and Practice Arena remain future modules. Engine grading and PGN import/export are deferred.
