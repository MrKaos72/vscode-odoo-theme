# Odoo Theme

[![CI](https://github.com/MrKaos72/vscode-odoo-theme/actions/workflows/ci.yml/badge.svg)](https://github.com/MrKaos72/vscode-odoo-theme/actions/workflows/ci.yml)

**Odoo Theme** brings Odoo's look to VS Code through two extensions, plus an extension pack that installs both. This README is for contributors; each package has its own user-facing README, which is the one shown on the Marketplace.

| Package | Extension | What it is |
|---|---|---|
| [`packages/odoo-color-theme`](packages/odoo-color-theme) | **Odoo Color Theme** | Color theme with 4 variants (Dark, Light, Midnight, Community) and Odoo-aware highlighting |
| [`packages/odoo-icon-theme`](packages/odoo-icon-theme) | **Odoo Icon Theme** | File icon theme for Odoo addons, plus the files and folders common to any project |
| [`packages/odoo-theme`](packages/odoo-theme) | **Odoo Theme** | Extension pack that installs the two extensions above |

```
palette.json                ← single source of truth for every color (color theme + icons)
scripts/make-icons.js       ← generates the Marketplace icon of every extension
samples/                    ← sample Odoo addon (sale_order_priority/) used to test
│                             the highlighting and to preview the file icons
packages/
├─ odoo-color-theme/
│  ├─ scripts/              ← build, contrast check, validation, grammar test
│  ├─ syntaxes/             ← Python injection grammar for Odoo constructs
│  ├─ themes/               ← GENERATED theme JSON files (do not edit by hand)
│  └─ images/               ← icon and Marketplace screenshots
├─ odoo-icon-theme/
│  ├─ scripts/              ← icon generator (build-icons.js)
│  ├─ icons/                ← generated SVGs and icon theme definition (odoo-icon-theme.json)
│  └─ images/               ← extension icon and GENERATED screenshot
└─ odoo-theme/              ← extension pack manifest, README and icon
```

## Getting started

Requires Node.js 22+.

```bash
npm install     # dev tools: vsce, ovsx, vscode-textmate, commitlint
npm test        # build + contrast + validation + highlighting test
npm run package # build the .vsix of every extension
npm run build:icons # regenerate the Marketplace icon of the 3 extensions from palette.json
```

## Odoo Color Theme

### How the themes are built

The theme JSON files are **never edited by hand**. `scripts/build-themes.js` generates them from `palette.json` and has no dependencies.

`palette.json` has three blocks:

- `variants.<id>.colors` is the only place where hex values are allowed, as semantic names such as `editorBg`, `primary`, `keyword` or `comment`. A value can also reference another name (`"$success"`).
- `workbench` maps every VS Code UI color key to a reference: `"$name"`, or `"$name/AA"` to add an alpha channel (for example `"$primary/66"`). A hex literal here makes the build fail.
- `syntax` maps each highlighting role to a color reference and an optional `fontStyle`.

Variants can inherit with `"extends": "dark"` and override only what changes. Midnight and Community work this way. Light can also override individual `workbench` entries.

`scripts/lib/token-map.js` maps every syntax role to TextMate scopes and semantic token selectors. It holds scope names only, never colors.

#### Odoo injection grammar

VS Code's built-in Python grammar (MagicPython) gives `_inherit = 'sale.order'` no scope: it is just an identifier. It also treats `fields.Char(...)` as an ordinary function call.

`syntaxes/odoo-python.injection.json` is injected into `source.python` and adds these scopes:

| Construct | Scope |
|---|---|
| ORM class attributes assigned at the start of a line (`_name`, `_inherit`, `_inherits`, `_description`, `_order`, `_rec_name`, `_table`, …) | `variable.other.constant.orm.odoo` |
| `fields.X`, `models.Model`, `models.TransientModel`, `models.AbstractModel` | `support.type.odoo` |

Calls such as `fields.Char(...)` reuse MagicPython's `function-arguments` rule, so keyword arguments keep their highlighting.

Known limitations:
- Matching is lexical, so a variable named `_name` outside an Odoo model gets the ORM color too.
- Aliased imports (`from odoo import fields as f`) are not recognized.

Pylance semantic tokens take precedence over TextMate scopes. For that reason the theme defines **no** generic `variable`, `variable.other` or `variable.other.constant` rules: they would override the injected scopes through the semantic fallback scopes.

### Scripts

Run these from `packages/odoo-color-theme`, or from the root with `-w odoo-color-theme`.

| Command | What it does |
|---|---|
| `npm run build` | Generates the 4 themes from `palette.json` |
| `npm run check` | Runs the WCAG AA contrast check and validates the generated themes |
| `npm run test:grammar` | Tokenizes the sample addon in `samples/` with VS Code's grammars plus the injection and checks token colors |
| `npm test` | Runs build, check and test:grammar |
| `npm run package` | Runs build and check, then `vsce package` |

## Odoo Icon Theme

The extension contributes the **Odoo Icons** file icon theme. Like the color theme, its files are **never edited by hand**: `scripts/build-icons.js` draws every icon as an inline SVG and writes `icons/*.svg` and `icons/odoo-icon-theme.json`. The brand colors (purple and teal) come from `palette.json`; the other icon colors are mid-tones defined in the script so they stay visible on dark and light sidebars.

`npm run screenshot -w odoo-icon-theme` regenerates `images/screenshot.png`: the explorer showing the sample addon in Odoo Dark and Odoo Light, drawn with the real SVGs and the sidebar colors of the generated themes. It renders the page with headless Chrome or Edge (set `CHROME_PATH` if neither is found) and is not run in CI.

`npm run build -w odoo-icon-theme` regenerates the icons and `npm run package -w odoo-icon-theme` builds the `.vsix`.

VS Code matches icons by file name, extension, language or folder name, never by path. So every `.xml` file gets the same icon, whether it lives in `views/`, `data/` or `report/`.

## Odoo Theme (extension pack)

`packages/odoo-theme` has no code: its `package.json` lists `MrKaos.odoo-color-theme` and `MrKaos.odoo-icon-theme` under `extensionPack`. Both extensions must be published before the pack.

- **Contrast check:** `node scripts/check-contrast.js --verbose` prints every pair evaluated. Text is checked against its background at 4.5:1, and each syntax color is checked against both the editor background and the line highlight. When a pair fails, the script names the `palette.json` color responsible and suggests the closest value that passes.
- **Theme validation:** `validate-themes.js` checks three things:
  - the committed themes match `palette.json`
  - no color comes from outside the palette
  - all variants share the same keys
- **Grammar test:** `test-grammar.js` finds the local VS Code installation automatically. Set `VSCODE_EXTENSIONS_DIR=<vscode>/resources/app/extensions` to point it somewhere else.

## Testing locally (F5)

1. Open the repository root in VS Code and run `npm install`.
2. Press **F5** and choose a launch configuration:
   - **Run Odoo Theme (color + icons)** loads both extensions.
   - **Run Odoo Color Theme** or **Run Odoo Icon Theme** loads only one.

   The color themes are rebuilt and an *Extension Development Host* opens with the `samples/` folder.
3. In that window, open **Preferences: Color Theme** and try the 4 variants, and **Preferences: File Icon Theme** to pick **Odoo Icons**.
4. Use **Developer: Inspect Editor Tokens and Scopes** on `_inherit`, `fields.Many2one`, `@api.depends`, `self`, `<xpath>` and `t-foreach`. Do it with Pylance both enabled and disabled.
5. After changing `palette.json`, run `npm run build` and reload the test window (**Developer: Reload Window**).

Without F5:

```bash
code --extensionDevelopmentPath="$(pwd)/packages/odoo-color-theme" --extensionDevelopmentPath="$(pwd)/packages/odoo-icon-theme" samples
```

## Continuous integration

[`ci.yml`](.github/workflows/ci.yml) runs on every push to `main` and on every pull request:

1. Rebuilds the themes and the icons, and fails if the committed ones are out of date.
2. Runs the contrast check and the theme validation.
3. Runs the highlighting test against VS Code's built-in grammars (Python, XML, JS), pinned to a `microsoft/vscode` commit through `VSCODE_GRAMMARS_REF`.
4. Packages the `.vsix` of the color theme, the icon theme and the extension pack, and uploads them as a run artifact, kept for 14 days.
5. On pull requests, checks every commit message with **commitlint**.

## Commit conventions

This repository follows [Conventional Commits](https://www.conventionalcommits.org/en/v1.0.0/), for example `feat(color): …`, `feat(icons): …`, `feat(pack): …`, `fix: …` or `docs: …`. To check your commits before pushing:

```bash
npx commitlint --from origin/main --to HEAD
```

## Publishing

Publish in this order, since the pack depends on the other two: **Odoo Color Theme → Odoo Icon Theme → Odoo Theme**. All three use the publisher `MrKaos` and the copyright holder in each `LICENSE`.

**VS Code Marketplace**
1. Create a publisher at <https://marketplace.visualstudio.com/manage> with the same id as `publisher`.
2. Create an Azure DevOps *Personal Access Token* (organization: *All accessible organizations*, scope **Marketplace › Manage**).
3. Run, for each package (`odoo-color-theme`, `odoo-icon-theme`, `odoo-theme`):
   ```bash
   cd packages/<package>
   npx vsce login <publisher-id>   # once
   npm run package                 # produces <package>-<version>.vsix
   npm run publish:vsce            # or: npx vsce publish patch|minor|major
   ```

**Open VSX**
1. Sign in at <https://open-vsx.org> with GitHub, sign the *Publisher Agreement* and create a token under *Settings › Access Tokens*.
2. Create the namespace once, then publish each package:
   ```bash
   npx ovsx create-namespace <publisher-id> -p <token>
   npx ovsx publish <package>-<version>.vsix -p <token>
   ```

The Marketplace READMEs load their screenshots from `raw.githubusercontent.com/.../main/...`, so they only show once the images are pushed to `main`.

## License

[MIT](packages/odoo-color-theme/LICENSE)
