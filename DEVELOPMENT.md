# Editing and previewing the documentation

This is the documentation website, not the Unreal plugin build. Nothing below
is required by a plugin user. Building locally does **not** publish to GitHub.

## Build the real site

Use Ruby 3.3 with Bundler (RubyInstaller + MSYS2 on Windows):

```sh
bundle install
bundle exec jekyll build
```

`Gemfile.lock` pins the tested Jekyll 3.10 / Cayman stack. Keep the
`/Tread_And_Traverse` base URL in previews so relative links behave like Pages.
Generated `_site`, dependencies and test screenshots are ignored by Git.

## Check and preview

Use Node.js 20 or newer:

```sh
npm install
npm run check
npm test
npm run preview
```

Open `http://127.0.0.1:4173/Tread_And_Traverse/ru/` (or `/en/`). Preview binds
only to localhost. Tests start their own ephemeral localhost server and stop it
when finished. On Windows they use installed Edge; elsewhere install Chromium
with `npx playwright install chromium` first.

`PLAYWRIGHT_MODULE` can point to an existing Playwright installation instead of
installing it again. `PLAYWRIGHT_CHANNEL` optionally overrides Edge on Windows.

Tests cover rendered tables, IDs, internal article links, language counterparts,
search, keyboard use, and responsive navigation. Screenshots and detailed
results are written to `test-results/`. Review them after changing layout.

## Content conventions

- Write for an intermediate Unreal user. Give the exact component, field and
  action; distinguish native defaults from changes and example values. In RU
  prose use «траки» for individual track links. Keep alternatives and tuning
  details in the reference, linked from the relevant field; avoid abstract
  «routes», repeated obvious warnings and mandatory-sounding optional animation.
- Keep quick start focused on the setup actions for both sides. Link RPM, bone
  hierarchy and Chaos implementation details to their topic pages. Show native
  Details where they replace a settings table. Keep screenshot provenance in
  `_data/unreal_shots.json`, without repeating source disclosures under each image.
- Teach a generic vehicle integration. T‑80 is the labelled primary settings
  example; use T‑90 only for distinctive behavior such as fixed sockets or
  delayed case ejection. Do not present unfinished Leopard values as presets.
- Keep chassis movement, automatic wheel-based shape generation, authored
  splines and visual travel separate. Chaos is the taught movement route, not
  a universal requirement for manually driven Builder rendering.
- Keep the two products and their Start / Build / Run / Help / Reference groups.
- A task states its result and prerequisites, explains the actions, verifies
  success, links to symptom-based help, then offers the next task.
- Keep exact Unreal field/node names in code formatting; explain their purpose
  in ordinary language. Do not invent translated search names for Blueprint.
- Separate Markdown tables from following headings with a blank line. The
  source check rejects this regression before Jekyll runs.
- Preserve published IDs when renaming a heading: add an alias for its old ID.
  A shared explicit English ID makes a bilingual section directly switchable.
- Search indexes text before H2, subsections, and individual table rows. Exact
  names rank first; the small RU/EN alias list lives in `docs-navigation.js`.
- The language switch keeps an anchor only if it exists in the paired article;
  otherwise it opens that same article at the top, not the documentation hub.

`assets/js/blueprint-nodes.js` is generated from the Unreal project's public
headers by `Plugins/TrackSplineBuilder/Docs/GenerateBlueprintNodeReference.py`.
Its generator owns the collapsible node preview; do not hand-edit the generated
signature payload. The Markdown node tables remain the curated buyer surface.
After updating either, build and test the site, not just GitHub's Markdown preview.

## Real Unreal screenshots

Use the actual loaded example assets in Unreal. Do not recreate their graphs as
illustrations or alter saved Blueprint layouts just to get a screenshot.
The internal read-only capture tool emits original PNGs and a
`capture-evidence.json` with the asset, component/graph, request and source object.

Edit `_data/unreal_shot_captions.json` for short RU/EN titles and explanations.
Import the reviewed captures, with newer directories last:

```sh
node scripts/import-unreal-shots.mjs path/to/captures path/to/newer-captures
```

This copies original PNGs without image edits and generates
`_data/unreal_shots.json` with dimensions, SHA-256 provenance and capture dates.
Set `date: YYYY-MM-DD` in each new capture request when possible; otherwise the
importer retains an existing date or uses the original PNG timestamp for a new ID.
Native class-default captures must identify their `/Script/...Default__...`
source and explain that they are defaults, not an accepted vehicle setup. Place
`{% raw %}{% include unreal-shot.html id='t80-track-startup' %}{% endraw %}` beside
the relevant instruction in both locales. The include provides full-size access,
localized captions and the exact Unreal location. Clearly label example values;
they are not universal defaults. Keep explanatory SVGs labelled as diagrams.

```sh
bundle exec jekyll build
node tests/illustrated-docs.mjs
```

The image test checks original PNG hashes, locale parity, image decoding,
captions, full-size links, desktop/mobile bounds and representative page renders.
Review `test-results/illustrated/` after changing placement or sizing.

Mesh-role captures use the original Static Mesh and materials in a native Unreal
preview scene (`kind: mesh`), not a reconstruction of the editor interface.
Their individual framing does not establish relative physical scale.

For generic-route and parameter-reference changes also run:

```sh
node scripts/audit-parameter-coverage.mjs path/to/unreal-project --assert
node tests/generic-docs.mjs
```

Coverage verifies editable-field names in both languages; it does not prove
that every behavioral explanation is correct. Review those against source.

## Current BP_Tank_Master reference

The master reference uses current read-only Blueprint metadata and graph TSVs:

```sh
node scripts/render-master-reference.mjs path/to/capture-evidence.json path/to/graphs
```

Use an inventory that includes `authoredVariables`, `functionGraphs`,
`macroGraphs` and `dispatchers`. The generator lists direct references, not proof
of runtime reachability. Do not regenerate these pages with the older
UAsset-JSON-index-based `GenerateBlueprintAuthoringReference.py`; that input
describes a different master revision. Public plugin node previews still use
their separate header-based generator described above.
