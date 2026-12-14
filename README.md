# trusten5.github.io

Personal portfolio site — live at **[trustenlk.dev](https://trustenlk.dev)**.
(`trusten5.github.io` 301-redirects here; `trustenlk.dev` is the canonical host.)

Hardware and applied ML projects: an autonomous surface vehicle built for
Harvey Mudd's E80 capstone, a fully open-source quantum-control platform on
RFSoC (HMC Clinic, sponsored by HRL Laboratories), an ESP32 WiFi message
display, and a self-hosted home-lab automation stack.

## Stack

Plain HTML, CSS and a small amount of vanilla JavaScript: no framework and no
build step. JavaScript is limited to analytics and the About-page soccer game.
The site uses a light "datasheet" look with a board-green header band, in IBM Plex Sans, Serif and Mono. Design
tokens, components and the decisions behind them live in `DESIGN.md`.

## Structure

```
index.html               homepage: intro, featured projects, selected experience,
                         and "More work" list
about/                   short personal page: engineering, soccer and interests
asv/ clinic/ message-display/  one write-up page per featured project
homelab/                  archived project write-up linked from "More work"
site.css                 every style, shared by all pages (tokens: DESIGN.md)
img/<project>/           photos, plots and diagrams for each project page
404.html                 not-found page
CNAME                    custom domain (trustenlk.dev)
sitemap.xml, robots.txt  crawl metadata — must point at the canonical host
og-image.png             1200×630 social card
resume.pdf               canonical resume
E80_Final_Report.pdf     ASV project report (previewed and linked from asv/)
```

## Adding a project

- **Featured:** copy an `<article class="feature">` on the homepage, and copy a
  project folder (e.g. `homelab/`) for its page. Add the page to `sitemap.xml`.
- **More work:** add an `<li class="row">` to the list on the homepage.

## Running locally

No build step. Serve it statically so the folder links resolve:

```bash
python3 -m http.server
```

## Deployment

Hosted on GitHub Pages, deployed automatically from `main` on every push.

> When changing the domain, update **all** of: `CNAME`, `<link rel="canonical">`,
> `og:url`, `og:image`, `twitter:image`, the `url` in the JSON-LD block,
> `sitemap.xml`, and the `Sitemap:` line in `robots.txt`.
