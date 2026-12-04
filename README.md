# SirrOS website

The SirrOS site styled as a phone running **Phosh**: a lock screen you swipe up,
an app drawer with search, a quick-settings panel and "open apps" cards.
Every article is an app. It is a plain Jekyll 4 site with no external fonts,
CDNs or trackers.

SirrOS is a privacy-focused Linux distribution based on Mobian for the PinePhone Pro.

## Run locally

```bash
bundle config set --local path vendor/bundle
bundle install
bundle exec jekyll serve
# open http://127.0.0.1:4000
```

## Write an article

Create `_posts/YYYY-MM-DD-slug.md`:

```yaml
---
title: My article
subtitle: One-line summary
app: Short name        # label under the icon (keep it short)
icon: lock             # any file name from assets/icons/ (without .svg)
header-img: img/in-post/YYYY-MM-DD/header.jpg   # optional
tags: [Privacy, Linux]
---
```

The newest article gets the dot badge in the drawer and the notification on the
lock screen and in quick settings.

## Customize

| What | Where |
|------|-------|
| Apps in the drawer and dock | `_data/apps.yml` (`favorite: true` puts it in the dock) |
| Projects / tools lists | `_data/projects.yml`, `_data/tools.yml` |
| Colours, fonts, effects | variables at the top of `assets/css/sirr.css` |
| Icons | `assets/icons/*.svg` (64×64, Adwaita style) |
| Wallpaper | `assets/img/wallpaper.svg` |
| Default glitch/scanlines/lock screen | `ui:` in `_config.yml` |
| Download link, project info | `sirr:` in `_config.yml` |

Keyboard: `/` search apps · `Esc` close panels · `↑`/`Enter` unlock.
Readers can switch dark/light, glitch, scanlines, animations, brightness, text
size and the lock screen from the Settings app or the quick-settings panel (tap
the status bar); the choice is saved in their browser.

Cantarell (the GNOME/Phosh font) is bundled in `assets/fonts` under the SIL Open
Font License.

## Deploy

GitHub Pages builds the site with `.github/workflows/jekyll.yml` on every push
to `master`.
