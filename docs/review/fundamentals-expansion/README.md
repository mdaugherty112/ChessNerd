# Chess Fundamentals expansion review

The iteration covers the shared Practice restart fix, Special Moves, Check and Game Outcomes, Algebraic Notation, and Move Evaluation Symbols.

## Evaluation examples and rationale

The labels are editorial teaching choices. The same move could receive different labels in another context or analysis system, and the classifications do not establish universal engine score thresholds. Strong claims concern the concrete objectives and legal continuations shown here. Each category has two authored examples.

| Classification | Examples and teaching rationale |
| --- | --- |
| Brilliant | A queen sacrifice leads to a forced smothered mate, with Rxg8 the sole reply to Qg8+. A knight promotion forks king and queen. |
| Great | A bishop captures a checking rook, and a knight forks king and queen. |
| Best | Qg7# achieves immediate mate, and a pawn captures an undefended queen for the largest immediate material gain. The latter is a material-based objective, not an engine ranking. |
| Excellent | Castling develops a rook; blocking check with a bishop protects the king. These illustrate effective purposeful moves. |
| Good | Nf3 and Bc4 demonstrate piece development and central influence. |
| Book | Familiar open-game and Queen's Gambit opening sequences. No opening database lookup is claimed. |
| Inaccuracy | A flank pawn move and a knight move to the rim demonstrate inefficient opening development. These are contextual judgments, not proven numerical losses. |
| Mistake | Leaving a pawn exposed and moving a knight onto a pawn's attacked square illustrate avoidable material losses. |
| Blunder | An undefended queen is captured, and a queen promotion produces stalemate; a stronger alternative is available in each case. |
| Miss | A queen move misses an immediate mate; another passes up an undefended rook. |

The unit suite verifies each starting position, all main lines and alternatives, and the forced mating sequence. The FIDE rules are the source for the draw distinctions and special moves: [FIDE Laws of Chess](https://handbook.fide.com/chapter/E012023).

## Boundaries

- Draw facts are educational indicators derived from the recorded session, including its initial FEN. A full adjudicator for arbitrary dead positions, draw agreements and tournament claims remains outside the study engine.
- Learn and Practice completion is browser-local. Evaluation examples reviewed during an unfinished visit are session-local.
- Move labels are illustrative, subject to owner acceptance review. There is no numerical engine evaluation or universal classification scale.
- All ten SVG icons are original ChessNerd artwork under the repository MIT license.

## Screenshots

- [Evaluation page on desktop](evaluation-desktop.png)
- [Evaluation page on mobile in dark mode](evaluation-mobile-dark.png)
- [Castling practice](castling-practice.png)
- [Promotion practice](promotion-practice.png)
- [Checkmate practice](checkmate-practice.png)
- [Algebraic notation practice](algebraic-practice.png)
- [Notation on a narrow phone](notation-mobile-dark.png)

The pull request includes the final test results and CI screenshot artifact.
