# Architecture

ChessNerd is planned as a browser-based interactive chess learning platform delivered as static files on GitHub Pages. Phase 0 contains only a static landing page and repository infrastructure; it does not implement chess functionality.

GitHub Actions validates pull requests and main, then publishes the `site/` artifact to Pages on pushes to main. Assets and links must work under the repository subpath. Pages is static hosting; any future server-side capabilities require a separately designed service.

The application framework, chess rules and analysis libraries, lesson format, accessibility approach, persistence, and any backend remain open decisions. Document decisions and license implications before introducing them. Favor accessible, responsive experiences and testable, modular boundaries as the application takes shape.
