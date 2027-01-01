# Third-party assets and dependencies

Before adding an asset, font, image, audio file, library, or other third-party material, verify its source, license, redistribution and modification rights, compatibility with the intended use, and any attribution requirements. Record the source URL, author, license and version, local file or package, changes, and required attribution in the change introducing it. Include required license texts or notices and make attribution visible where required. Do not assume that content found online is free to use. Do not add material if its rights are unclear. The project's MIT license does not automatically apply to third-party material.

## Current inventory

The piece silhouettes, landscape, navigation icons and short descriptions are original ChessNerd work under the repository MIT license. The twelve ChessNerd Classic playing-piece SVGs in `site/src/components/board/pieces/classic/` are extracted from the existing original renderer. The wood-grain and linen textures are original CSS patterns. Empires of Stone and Brains vs. Brawn are registered as planned collections pending supplied and verified assets. The app uses system fonts. Chess.com pieces, textures, lesson text and other unverified assets are excluded until explicit redistribution rights are documented. This includes embedded images, previews and test fixtures.

| Package | Version | Use | License |
| --- | --- | --- | --- |
| [react](https://www.npmjs.com/package/react) | 19.3.1 | UI | MIT |
| [react-dom](https://www.npmjs.com/package/react-dom) | 19.3.1 | Browser rendering | MIT |
| [scheduler](https://www.npmjs.com/package/scheduler) | 0.28.0 | React runtime | MIT |
| [chess.js](https://github.com/jhlywa/chess.js/tree/v1.4.0) | 1.4.0 | Move generation, validation and notation | BSD-2-Clause |

React, React DOM and Scheduler share the same [copyright and permission notice](../site/public/notices.txt), shipped with the site. The same file includes the complete BSD notice for the unmodified chess.js package by Jeff Hlywa. The [npm lockfile](../package-lock.json) records exact sources, versions, integrity hashes and licenses for the dependency tree. Review these and the installed license files on upgrades.

Development tools include Vite, Vitest and the Node and React type definitions (MIT), plus TypeScript and Playwright Test (Apache-2.0). These tools and the Chromium test browser are excluded from the deployed files.

The eleven Move Evaluation Symbols in `site/src/components/EvaluationIcon.tsx` are original ChessNerd SVG components under the repository MIT license. Their shapes, circular backgrounds and palette are authored for ChessNerd. The introductory move evaluation classifications and demonstration positions are original instructional examples, with no third-party icon assets or engine dependency.

The Tricky icon uses an original winding-arrow path in the same SVG component and is covered by the repository MIT license.

The interactive learning expansion uses original ChessNerd glossary explanations, demonstration positions, tactical lessons, generated movement exercises, annotation controls and CSS-based performance heatmaps under the repository MIT license. The existing licensed chess.js engine and existing original piece collection are reused. No additional third-party dependencies or assets were introduced.
