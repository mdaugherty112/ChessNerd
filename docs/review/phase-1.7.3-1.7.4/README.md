# Phase 1.7.3 and 1.7.4 review

This update fixes the shared instructional overlay stack and adds Practice reset/retry behavior, Piece Movement course navigation, completion screens, and browser-local lesson progress.

## Decisions and limits

- Instructional arrows use the shared board SVG layer above piece artwork at 80% opacity. Pointer events remain disabled on the overlay, and dragged piece artwork has a higher layer.
- Practice session completion indexes are independent from the board cursor. Reset Board keeps completed exercise indexes. Retry Exercise clears transient state and retains earned indexes. Restart Practice asks before discarding the session. Persistent Learn/Practice completion is unaffected by session restart.
- Course order and summaries come from `site/src/courses.ts`. Only the six implemented Piece Movement lessons appear as destinations. Users can continue to another lesson directly from Learn completion without completing Practice.
- Browser-local progress uses the version 1 `chessnerd.learning-progress` key. Completion flags are independent and idempotent. Reset Learning Progress requires confirmation.
- The current board, hints and unfinished exercise cursor are not resumed after a browser restart. Completion records are local to the browser and do not sync between devices.

## Review screenshots

- [Learn completion](learn-completion.png)
- [Practice completion](practice-completion.png)
- [Navigation and course progress](navigation-progress.png)
- [Mobile navigation progress](navigation-progress-mobile.png)
- [Final course completion](final-course-completion.png)

## Validation

Automated tests cover progress decoding and persistence, completion idempotency, reset/retry/restart semantics, lesson order, final-course behavior, pointer-through arrow layering, flipping and resizing, existing board animations, and the six Learn/Practice lessons. The exact final check results are recorded in the pull request.
