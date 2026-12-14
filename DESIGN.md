# DESIGN.md: trustenlk.dev

The design contract. Every page is built from this file and `site.css`. Change it here first.

## Product
- What it is: Trusten's portfolio. Evidence of hardware and ML work for recruiters and engineers.
- Who opens it, and for what: a recruiter or hiring engineer (hardware, embedded, autonomy) deciding in under a minute whether the work is real.
- What its world is made of: boats on PVC frames, op-amp schematics, FPGA block diagrams, calibration plots, datasheets.

## Direction
- Layout idea: a datasheet. One intro sentence, a few featured projects with a photo each, a compact experience table, a ruled list of the rest, and a write-up page per featured project.
- Board band: every page opens on a soldermask-green band (name, nav, intro or project title) set like a PCB, silkscreen text and gold pads. The rest of the page stays light so photos carry the colour below it.
- Signature detail (exactly one): the **spec line**. Each featured project leads with its measured result set in mono, the way a datasheet leads with its key specs (`α = 0.855 m⁻¹ · R² = 0.963`).
- Interaction: underline and colour changes only. No arrows after titles, no hover lifts, no decorative dashes before labels. A text-only featured entry is a plain ruled row like the others, not a card.

## Color
| Token | Value | Job |
|---|---|---|
| --bg | #fbfbfa | page background (near-white, not cream) |
| --surface | #f0f1f0 | figure backdrops, placeholder while images load |
| --ink | #16181a | primary text |
| --ink-muted | #5b6168 | metadata, captions (≈6:1 on --bg, passes AA) |
| --accent | #087a52 | links, focus and measured-result emphasis |
| --signal | #d7f45b | the player marker in the About-page game only |
| --rule | #dcdedd | hairline dividers |
| --board | #0f4a37 | soldermask green: the band at the top of every page |
| --silk | #f2efe6 | silkscreen white: text on the band |
| --silk-muted | #b9c8bf | secondary text on the band |
| --gold | #e6b56e | ENIG pad gold: links, spec line and trace on the band only |

## Type
| Role | Face | Size / line height | Notes |
|---|---|---|---|
| reading | IBM Plex Serif | 17px / 1.65, 66ch measure | project write-ups only |
| UI / metadata | IBM Plex Sans | 15px / 1.55 | homepage, nav, captions, facts |
| data / numbers | IBM Plex Mono | 13.5px | spec lines only, tabular figures |

The one uppercase element: none. Headings are sentence case without a trailing full stop.

## Space and shape
- Spacing scale: 4, 8, 12, 20, 32, 56, 96. Tight inside a project entry, generous between entries.
- Radius: 0 everywhere. Shadows: none.
- Canvas widths: homepage and About cap at 1120px; project pages are one 760px column. Reading text caps at 66ch.

## Components
- Featured entry (homepage): authentic project evidence left (photo, measured plot or screenshot) and text right. A project without an honest visual uses a text-only entry rather than a decorative diagram. The title is the real anchor and its click area stretches over the whole entry. Visual entries stack below 760px.
- List row ("More work"): title, one line, and the destination on the right. Whole row clickable. A project without a public link shows "Proprietary" and is not a link.
- Facts list (project pages): a `<dl>` of Role / Team / When / Built with / Links.
- Figure: image on --surface with a sans caption in --ink-muted.
- Project switch (featured project pages): previous / next featured project above the footer.
- Breadcrumb (project pages): "Trusten Lehmann-Karp / <project>". It names where you go back to.

## Motion
- The homepage trace: the real 32-bit word `0x1234BEEF` from the Clinic link (XCOM), with its clock, drawn once in about 1.6 s like a scope sweep. It's real data, never decorative. With reduced motion it's shown already drawn.
- Only colour and underline transitions on hover (150ms ease-out). No entrance animations. Respects `prefers-reduced-motion`.
- Exception: the About-page soccer field is an explicit interactive mini-game. It wanders gently until someone takes control, pauses off-screen or in a hidden tab, and remains still by default for `prefers-reduced-motion` users.

## Decisions log
- 2026-12-13: Light datasheet redesign. Rejected the old dark terminal look (near-black plus acid green, uppercase mono labels, 01/02 numbering, arrow-prefixed links): the most common generated portfolio look, and photos of hardware read poorly on it.
- 2026-12-13: Featured rows (photo left, text right). Rejected a 2×2 photo grid (needs four strong photos and looks uneven without them) and keeping the sidebar (keeps the template silhouette).
- 2026-12-13: Rejected a "lab notebook" variant with graph-paper figure frames: more character but busier. Can revisit for project pages only.
- 2026-12-13: Cut the exhaustive resume-style Experience and Skills sections and the unreliable GitHub contribution graph. Restored three compact experience entries because production work is important evidence even when a recruiter does not open the resume.
- 2026-12-13: Removed the per-project hover cursors and the click-to-open project modals. The write-ups now live on real pages that can be linked.
- 2026-12-14: Removed generated-portfolio tells added during polish: gradient intro card with accent bar, dash before section labels, arrows after feature titles, pulsing dot before the name, hover lifts, boxed text-only feature, green stat tiles on About (now one spec line). Reason: each is a stock template move, and together they read as generated.
- 2026-12-14: Added a "Looking for" line under the intro with the resume and email, so a recruiter has the ask and the contact above the fold.
- 2026-12-14: Clinic homepage image is the XCOM simulation waveform, not the loopback bar chart. The chart reads as a solid green block at thumbnail size; the waveform reads as hardware work at any size.
- 2026-12-14: Added the board band and the homepage trace because the light-only page read as blank. Rejected a colour per project (turns into a rainbow) and relying only on bigger images (still mostly blank at the top). All the colour goes in one place, at the top.
- 2026-12-14: Removed the "Looking for" line for now. Old resume URLs (resume-hardware.pdf, resume-ai-ml.pdf) are kept as copies of resume.pdf so links already sent out still work; nothing on the site links to them.
- 2026-12-14: Tried an interactive scope panel (type 4 characters, trace redraws) in the empty space right of the intro. Rejected by Trusten: the open space read better. Candidate for that space later: a photo of Trusten.
- 2026-12-14: Board map in that space instead: a PCB drawing where U1 is Trusten's photo and each project is a labelled part (refdes U2–U6, About as connector J1) wired to it with gold traces; each part links to its page and lights up on hover. Traces draw in once, staggered. U1 was briefly Trusten's photo (a crop of the poster-session photo); taken out for now and drawn as a chip with package markings TLK / HMC-28 / 2612 (class year, date code). Rejected: skill names on the pins and a pulsing D1 PWR LED, too much going on. `img/portrait.jpg` is kept, unlinked, in case a dedicated portrait goes back in.
- 2026-12-14: Share card (`og-image.png`, 1200×630) and favicon redone to match: the card is the green band with name, short lede, the 0x1234BEEF trace and the board map; the favicon (and `apple-touch-icon.png`, rendered from it) is the U1 chip with gold pads on board green and a silk "T" on it (kept from the old icon at Trusten's request). Replaced the old dark terminal card and green "T" icon.
- 2026-12-14: Direction A (fix, not redesign). Featured entries are three columns: image (16:9, about a third of the width), text, and the spec line stacked as a narrow ruled column, so the image no longer towers over the text and the right side carries data. Text-only entries span the image and text columns. Under 1000px the spec stacks under the text; under 760px everything stacks. Experience and More work sit side by side. The board map is hidden on phones, where it shrank to unreadable labels and repeated the project list right below it. Clinic wording matched to the resume: Trusten built the communication module and an empty interface for a future accelerator, nothing more; the wave-word bridge and its formal-verification story are a teammate's and are not claimed anywhere. Rejected for now: a ground-up redesign; the band, trace and map already work.
