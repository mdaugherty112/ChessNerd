# 002 — Share one chess session across the board and lesson

Use [chess.js](https://github.com/jhlywa/chess.js) for legal moves and notation. This keeps special-move rules in a tested library while ChessNerd controls the accessible UI and original artwork. The [inventory](../licensing.md) records the installed version and redistribution notice.

The rules adapter validates a starting FEN and returns piece locations, the side to move, status and legal candidates. Each candidate includes a UCI identifier, SAN, move number and resulting FEN. Reject requests absent from that candidate list. Promotion suffixes distinguish the four choices.

The cursor counts half-moves from the starting FEN. Replaying a recorded move preserves later history. A different legal move replaces the continuation from that point and leaves lesson data intact. Storing the FEN after each move makes short lesson lines easy to revisit, including castling rights and en passant opportunities.

The current session supports check, checkmate and stalemate. Repetition adjudication would require inspecting the played history as well as the current FEN. A position editor, PGN import and export, and scored training modes are future work.
