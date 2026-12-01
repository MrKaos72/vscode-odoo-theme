# Odoo Icon Theme

**File icons made for Odoo developers.** Odoo Icon Theme gives every part of an Odoo addon its own icon, in Odoo's purple and teal, so you can find your way around a module at a glance: the manifest, models, views, security, wizards, reports, translations and more.

![Odoo Icons in Odoo Dark and Odoo Light](https://raw.githubusercontent.com/MrKaos72/vscode-odoo-theme/main/packages/odoo-icon-theme/images/screenshot.png)

## What gets an icon

| Icon for | Matches |
|---|---|
| Odoo files | `__manifest__.py`, `__openerp__.py`, `__init__.py`, `ir.model.access.csv`, `odoo.conf` / `.odoorc`, `.po` / `.pot` |
| Addon folders | `models`, `views`, `templates`, `security`, `controllers`, `wizard(s)`, `report(s)`, `data`, `demo`, `i18n`, `static`, `tests`, `migrations` / `upgrades` |
| Languages | Python, XML, HTML, JavaScript, TypeScript, JSON, CSS, SCSS, shell scripts, SQL |
| Data and docs | CSV, spreadsheets, YAML, Markdown, reStructuredText, text, PDF, README, CHANGELOG, LICENSE |
| Media | images, SVG, fonts, archives |
| Tooling | Git, Docker, `.env`, config files, lock files, `package.json`, `requirements.txt` / `pyproject.toml` |
| Project folders | `.git`, `.github`, `.vscode`, `src`, `lib`, `dist` / `build`, `docs`, `scripts`, `config`, `assets`, `fonts`, `node_modules`, `venv`, `__pycache__` and other caches |

Any other file or folder gets a neutral default icon. Every folder icon has an open and a closed version.

The icons use mid-tone colors, so they read well on dark and light sidebars alike. They look their best with [Odoo Color Theme](https://marketplace.visualstudio.com/items?itemName=MrKaos.odoo-color-theme), but work with any color theme.

## Installation

1. Open the Extensions view (`Ctrl+Shift+X` / `Cmd+Shift+X`).
2. Search for **Odoo Icon Theme** and click **Install**.
3. Open **Preferences: File Icon Theme** and pick **Odoo Icons**.

Using VSCodium, Cursor, Gitpod or another editor based on Open VSX? The icon theme is available on [Open VSX](https://open-vsx.org) too.

## Good to know

VS Code picks a file's icon from its name, extension or language, never from the folder it lives in. So every `.xml` file has the same icon, whether it is a view, a data file or a report: the folder icons (`views`, `data`, `report`…) are what tell them apart.

## Part of Odoo Theme

Odoo Icon Theme is one of the two extensions of the **Odoo Theme** project:

- **Odoo Color Theme**: editor and workbench colors, with Dark, Light, Midnight and Community variants.
- **Odoo Icon Theme** (this extension): file icons.

Install the **Odoo Theme** extension pack to get both at once.

## Feedback

Missing an icon for a file you use every day? [Open an issue](https://github.com/MrKaos72/vscode-odoo-theme/issues).

## License

[MIT](LICENSE)

*Odoo Icon Theme is a community project. It is not affiliated with or endorsed by Odoo S.A.*
