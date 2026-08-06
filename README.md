# trusten5.github.io

Personal portfolio site — live at [trusten5.github.io](https://trusten5.github.io).

Showcases applied ML and hardware projects: a production soccer analytics
pipeline, an autonomous surface vehicle, an ESP32 IoT message display, and a
self-hosted home-lab automation stack.

## Stack

Plain HTML/CSS/JS — no framework, no build step, no dependencies. IBM Plex
Mono throughout, dark UI, keyboard-accessible project modals with focus
trapping, and a custom SVG hover cursor per project.

## Structure

```
index.html              markup, styles, and script — project content lives
                         in a single `projects` object keyed by project id
cursor-*.svg             per-project hover cursors
*_architecture.svg       diagrams used in place of screenshots
asv_poster.jpg           project photo
resume.pdf               resume
```

## Running locally

No build step — just open `index.html` in a browser, or serve it statically:

```bash
python3 -m http.server
```

## Deployment

Hosted on GitHub Pages, deployed automatically from `main` on every push.
