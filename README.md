# ybenzou · Projects

[Portfolio](https://ybenzou.github.io/personal-platform/) · [Butterfly](https://ybenzou.github.io/personal-platform/#project/math-design) · [Process and source](https://ybenzou.github.io/personal-platform/#experiment/MD-001/process/experimental) · [MathDesign 1.0.0](https://github.com/ybenzou/math-design/tree/v1.0.0)

## Did the geometry come before the drawing?

MD-001 asks whether an AI artist establishes a mathematical plan, reasons about its geometry and uses it to render the artwork. Two fresh sessions received the same Chinese request, “Design a butterfly,” and the same offline delivery requirements. One session also received MathDesign 1.0.0 and a short instruction to use it. Each produced one drawing. Both originals are included.

| Evidence | Without Skill · Tide | With MathDesign · Jade Tide |
| --- | --- | --- |
| First saved file | At 114.589 s the first HTML already included outlines, fills and clipping. | At 48.492 s an SVG sketch was saved. The first HTML followed at 207.007 s. |
| Coordinate system | 1140 × 800, origin (570,382), y increases downward | 1100 × 796, final origin (550,350), y increases upward |
| Wing geometry | Both early outlines match the final paths. | The draft and final paths differ. A shared first segment endpoint survives the revisions. |
| Antenna | A quadratic curve with a separately specified gold oval at −31°. | A cubic curve whose tangent determines the orientation of the tip. |

**Both drawings use mathematical paths. The complete plan-first workflow is only partially documented.** The SVG sketch came first in the MathDesign run. We have no record establishing a full structural analysis before the first render. A single pair cannot establish general superiority or explain what the model thought.

[Control source](archive/md-001/control/original/index.html) · [Experimental sketch](archive/md-001/experimental/original/sketch.svg) · [Experimental source](archive/md-001/experimental/original/index.html) · [Geometry data](projects/math-design/experiments/MD-001/geometry.json) · [Detailed audit in the original working language](projects/math-design/experiments/MD-001/AUDIT.md)

### What the animation shows

[The portfolio loop](site/public/replay.js) presents one original browser preview for each saved drawing version. The MathDesign session starts with an SVG sketch and continues through four HTML revisions. The control starts with a colored HTML drawing and includes seven versions. Neither sequence contains an added axis, diagram or reconstructed layer. The loop uses editorial timing and transitions. Reduced motion keeps the chronological sequence with slow dissolves only.

[Preview selection](lab/history.mjs) uses timestamps and exact file hashes to match a desktop capture to each save. The source archive includes all other previews, including mobile views and temporary checks. No evidence establishes an explicit full mathematical blueprint before rendering. The geometry report is a separate retrospective check. Its contents are never used to draw either animation.

The right antenna provides a specific check. Its last two cubic control points are (85,224) and (150,236). The endpoint derivative is (195,36). The drawing computes atan2(12,65) and rotates the tip by about 10.46°. A replay observes that orientation in the actual Canvas transform. The antenna function appears after the first HTML, so this local derivation cannot establish that the entire drawing was planned in advance.

### Reproduction

Use Node.js 20.19 or newer. From the repository or an extracted study archive, run the following.

```sh
npm ci
npx playwright install chromium
npm run verify:pair
npm run measure
```

The offline measurement replays both drawings, observes browser fill, clip and stroke calls, and verifies their transforms against the saved geometry. The original files can also be opened directly. The historical eyespot displacement check is available through `npm run check:secondary`. Both works passed that check. It tests a local dependency and provides no proof of a plan-first workflow. The main geometry analysis was specified after the works were sealed. It is exploratory.

For the complete site repository or SITE-001 bundle, also run the following.

```sh
npx playwright install firefox webkit
npm run verify
npm test
npm start
```

Open http://127.0.0.1:4173/personal-platform/ locally. The build emits a static site in `dist`. The main branch publishes it with GitHub Pages. The project index reads each project's project.json. Empty experiment lists are supported. New kinds of studies should supply their own data adapters and measurement code.

### Generation conditions

The [protocol](archive/md-001/protocol.json) identifies the exact common input, model, budget, skill tree and tool definitions. Both runs used isolated profiles, empty enabled skill lists and restricted virtual file and preview tools. The experimental session could additionally read the full released MathDesign directory. No other design skills or external art assets were provided. Model training knowledge cannot be removed. Recorded usage includes cached and repeated inputs.

Normal builds and checks use no model calls. For a new generation, use a compatible signed-in Codex CLI with the same model available and set MD_REPO to a Git checkout containing the pinned MathDesign commit. The runner uses a temporary local hard link to CLI authentication in a disposable profile and removes it on exit. The virtual workspace never includes that file. Run `npm run check` to verify isolation before starting `node lab/experiment.mjs pair replication-01`. These two commands use model quota. A fresh run needs an unused name. The provider may change and generated output will vary.

### Site provenance

An early site draft stopped when the research question changed. A fresh MathDesign session created the site design and cover using the real study data. The published version incorporates later English localization, presentation changes and the cinematic replay. The site archive contains release source, a translated sketch, the original cover renderer, version hashes and a tool-event index. The complete unedited host session is retained locally. The butterfly archives preserve the original drawing sessions separately. A single website cannot measure the incremental effect of MathDesign on websites.

The [animation reference collection](https://github.com/syydaniel/awesome-code-animation) led to [anime.js](https://github.com/juliangarnier/anime). Its license is distributed with the site. The unmodified MathDesign release is distributed free with its [original license](vendor/math-design/LICENSE).