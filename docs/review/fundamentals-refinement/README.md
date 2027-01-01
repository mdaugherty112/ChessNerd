# Fundamentals refinement review

This iteration addresses BUG-002 through BUG-004 and FEAT-008 through FEAT-013 from the owner’s manual acceptance feedback.

## Confirmed history behavior (BUG-003)

On the unchanged merged Phase 1.10 build, navigating to the old Checkmate escaping-check example and playing Kf1 produced the following observations:

| Playback point | History | Authoritative white king square | Visual motion |
| --- | --- | --- | --- |
| Immediately after Kf1 | Kf1 selected | f1 | King begins at e1, then animates to f1 |
| After 300 ms | Kf1 selected | f1 | Settled |
| Seek to first position | Kf1 retained, no selected move | e1 | Settled |
| Reset | Empty | Initial demonstration position | Settled |

The initial observation is consistent with the existing animation or seeking to the starting position while retaining the recorded line. No stale authoritative state was reproduced. The history now explicitly identifies the displayed position, highlights the current move, and distinguishes future moves. Regression tests cover rapid reversal, section changes and reset.

## Instructional decisions

- Castling uses two tracks offset by 22 viewBox units either side of the center; the 18-unit arrowhead stays within the square. The blue track follows the green movement preference, and the existing arrows preference can hide both. Both Black and White have kingside and queenside examples.
- Legal knight movement is explicitly tagged at authored move generation. Strategic and attack arrows retain their authored geometry.
- Checkmate covers back-rank, ladder, queen/king, rook/king, smothered and Scholar’s mate. Each practice position differs from Learn and every specified answer is verified as checkmate. Escaping check remains in Check.
- The promotion comparison shows the same starting position and contrasting resulting legal moves. The queen/king comparison uses the same starting position for stalemate and checkmate. The rules-derived overlays account for the king’s original square being vacated and a potential capture. A neutral hatch denotes friendly occupancy, and only the actual check indicator marks the checked king. Representative attack arrows explain the controlling pieces without cluttering every destination.
- SAN reference tables use the selected collection. Traditional !, !!, ?, ??, !? and ?! are now in Move Evaluation. The removed practice question is replaced with Black move numbering, keeping twelve SAN exercises.
- Existing progress keys and appearance preferences are preserved; all artwork uses the repository’s existing original pieces. No engine dependency or new artwork collection is introduced.

## Screenshots

- [White kingside castling](castling-0.png)
- [White queenside castling](castling-1.png)
- [Black kingside castling](castling-8.png)
- [Black queenside castling](castling-9.png)
- [Angular knight annotation in SAN](notation-knight-angular.png)
- [Back-rank mate](mate-0.png)
- [Ladder mate](mate-1.png)
- [Queen and king mate](mate-2.png)
- [Rook and king mate](mate-3.png)
- [Smothered mate](mate-4.png)
- [Scholar’s mate](mate-5.png)
- [Queen promotion stalemate](stalemate-queen.png)
- [Rook promotion legal escape, flipped mobile](stalemate-rook-mobile.png)
- [Notation reference, desktop](notation-reference-desktop.png)
- [Notation reference, mobile dark](notation-reference-mobile.png)

The pull request contains final validation results and the CI screenshot artifact.
