# 001 — Build a static study library

Accepted for the Phase 1 shell.

GitHub Pages serves ChessNerd from a repository subpath. A visitor must be able to reload a shared lesson URL without a server rewrite. Use Vite with the base `/ChessNerd/` and hash links such as `/ChessNerd/#knight`. Keep the top-level HTML entry at the site root. Renaming the repository requires updating the base and the browser tests.

React and TypeScript let the navigation, breadcrumbs and future lesson panel share a typed topic tree. Browser history supplies back and forward navigation. This keeps the first release small and avoids a routing dependency. Topic IDs need to remain stable when titles change.

Use original SVG artwork and system fonts. Keep private materials outside the project. Record dependencies and redistribution terms in the [inventory](../licensing.md) before shipping them.
