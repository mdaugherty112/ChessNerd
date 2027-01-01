# ChessNerd

[Explore ChessNerd](https://mdaugherty112.github.io/ChessNerd/) to browse the study library. [Try the Pawn lesson](https://mdaugherty112.github.io/ChessNerd/#pawn) to move pieces, capture and replay a line. All six pieces have interactive Learn and Practice lessons.

Select a piece and a marked destination or drag it into place. With a keyboard, Tab into the board, use arrow keys to navigate, and press Enter or Space to select and move. Escape clears the selection. In **Learn**, start with the read-only movement diagram and choose **Next Explanation** to enter the playable example. Play both sides or use **Next Move** to watch a demonstration. **Next Explanation** changes the guidance on the same position. **Previous Step** revisits explanations and moves. **Next Section** opens a new teaching position when the current example is complete. Board playback and move history navigate the current position’s recorded moves.

Open **Settings** to choose a board theme, custom square colors, texture, piece collection, optional piece labels, instructional overlays and animation speed. The live preview uses a draft. Save applies changes to every board and keeps them across sessions, while Cancel discards the draft. Named presets can apply a full appearance or just board colors and texture. Export and import preferences as JSON. Forest and ChessNerd Classic are the defaults. Animation defaults to Normal (200 ms). Instant or disabling animations removes motion, and the device’s reduced-motion preference takes priority.

Yellow marks the last move. Green shows useful moves or squares. Red shows attacks and captures. Choose **Start Practice** at the beginning or end of Learn. The Knight, Bishop, Rook, Queen and King lessons use new positions to test each concept, and an objective can have more than one correct answer. **Show Hint** reveals possible answers and **Next Exercise** opens a fresh position after a correct move. The Pawn lesson uses its original continuous practice line. A wrong attempt leaves the position unchanged. Reset clears history and restarts the current mode.

## Interactive learning

Use the board’s right mouse button to highlight a square or drag an arrow. Choose a color and repeat the same mark to remove it. The Annotate toolbar provides two-square arrows, highlights and clearing on touch or with the keyboard. Manual drawings remain attached to the current position when the board flips.

The Chess Glossary contains searchable terms, related definitions and interactive examples. Select a linked term in a lesson to explore its explanation and return to the same lesson frame.

Open Flashcards & Quizzes to study terminology through recall, definitions, visual recognition and move application. Review difficult and due terms from the local mastery record. Board Vision & Visualization offers seven activities, including a shortest-route Knight Pathfinder and Position Memory & Reconstruction. Memorize a random or curated position, then reconstruct it from a twelve-piece palette and compare the result. Tactics & Patterns contains ten Learn and Practice lessons with direct section navigation. Terminology and Board Vision progress each have their own confirmed reset controls.

## Local development

Follow the [worktree instructions](CONTRIBUTING.md) first. Inside your feature worktree, use Node 22.21 or later in the 22.x series and npm. Run `npm ci`, then `npm run dev` and open the printed URL under `/ChessNerd/`.

- [Architecture](docs/architecture.md) and [roadmap](docs/roadmap.md)
- [Contributing and testing](CONTRIBUTING.md) and [agent instructions](AGENTS.md)
- [Security](SECURITY.md) and [licensing and dependency inventory](docs/licensing.md)

ChessNerd is available under the [MIT license](LICENSE). Third-party assets and dependencies retain their own licenses.
