# egor.hk — portfolio source

personal portfolio site, hosted on github pages at https://egor.hk

---

## what's in this repo

```
egor.hk/
├── index.html              ← home page (auto-generated, do not edit)
├── cv.html                 ← cv viewer page (auto-generated)
├── cv.pdf                  ← your real cv lives here (replace the placeholder)
├── projects.json           ← all project data — EDIT THIS to add/change projects
├── shared.css              ← styles used by every page
├── shared.js               ← scripts used by every page (drawer, globes, scroll)
├── build.js                ← node script that regenerates index.html and project pages
├── CNAME                   ← contains "egor.hk" — tells github pages your domain
├── .nojekyll               ← tells github pages not to run jekyll
├── .gitignore
├── _template/              ← html templates used by build.js (edit only for big design changes)
│   ├── header.html
│   ├── drawer.html
│   ├── index.template.html
│   ├── cv.template.html
│   └── project.template.html
├── assets/
│   └── images/
│       ├── yellow-car/
│       │   ├── cover.jpg
│       │   ├── 01.jpg
│       │   └── 02.jpg
│       ├── thesis/
│       │   ├── cover.jpg
│       │   └── 01.jpg
│       └── ...
└── <project-id>/           ← auto-generated folder per project (one per non-external project)
    └── index.html
```

---

## how to use it

### add or edit a project

1. open `projects.json`
2. edit the relevant block. fields are documented below.
3. drop the images into `assets/images/<project-id>/` (folder name must match the project `id`)
4. run `node build.js` from the repo root
5. commit + push. github pages rebuilds automatically.

### update the cv

just replace `cv.pdf` at the repo root with your new file. no build needed. commit + push.

### change the site design

- styles → `shared.css`
- behaviour (drawer, globes, scroll) → `shared.js`
- page structure → `_template/*.html`

after editing templates, run `node build.js` to regenerate.

---

## `projects.json` schema

each entry in the array is a project. fields:

| field | type | what it is |
|---|---|---|
| `id` | string, kebab-case | url slug + folder name. must be unique. NEVER change after publishing — it breaks links. |
| `name` | string | display name (lowercase) |
| `year` | number | year (used in tags and sorting) |
| `tags` | string[] | clickable filter chips |
| `location` | string | display only, like "hong kong" |
| `coords` | `[lng, lat]` | longitude FIRST, latitude SECOND (geojson convention). for hong kong: `[114.1694, 22.3193]` |
| `color` | `#hex` | background colour for the fallback card + the colored project page |
| `textColor` | `#hex` | text colour on that background, usually `#ffffff` or `#111111` |
| `fallback` | bool | `true` = no cover photo, shows the coloured square in the grid. `false` = uses `cover` image. |
| `summary` | string[] | short lines in the project page's left column (1–3 entries) |
| `annotation` | string | paragraph below the gallery |
| `cover` | string or null | path to grid card image, e.g. `"assets/images/yellow-car/cover.jpg"`. null for fallback projects. |
| `images` | string[] | gallery paths from the project page, e.g. `"../assets/images/yellow-car/01.jpg"` (note the `../`) |
| `captions` | string[] | one caption per image, same length as `images` |
| `externalLink` | url or null | if set, the project card on the home page links straight to this URL — no project page is generated. use for storymap-only projects. |
| `liveLink` | url or null | if set, the project page shows a "view live →" link below the summary. use when there's both a page AND a hosted demo. |

### the path trick

- `cover` paths are relative to the **home page** (no `../`): `assets/images/yellow-car/cover.jpg`
- `images` paths are relative to the **project page** (which lives one level deep): `../assets/images/yellow-car/01.jpg`

this is set up correctly in the example projects already — just follow the pattern.

### colour palette (the one used in the template)

| hex | swatch text |
|---|---|
| `#f1f85f` | yellow (use `#111111` for text) |
| `#df623c` | orange |
| `#7844ea` | purple |
| `#282ae1` | blue |
| `#ca3fb0` | pink |
| `#000000` | black |

reuse these for consistency, or pick your own.

---

## how to format your content

### images

- **format**: jpg for photos, png for screenshots/diagrams
- **cover image**: square or landscape, 1200×1200 is plenty. cropped to 1:1 on the grid.
- **gallery images**: landscape, max 1600 px on the long edge.
- **file size**: under 400 KB each. use [squoosh.app](https://squoosh.app) to compress.
- **filenames**: lowercase, no spaces. `cover.jpg`, `01.jpg`, `02.jpg`, ...
- **total per project**: keep under 2 MB.

### text

- **`summary`**: 1–3 short lines. think tagline. ≤ 80 chars each.
- **`annotation`**: one paragraph, 50–200 words. context, methods, what you learned.
- **`captions`**: ≤ 60 chars each.
- everything lowercase to match the site style.

### cv pdf

- name it exactly `cv.pdf`, put at repo root.
- under 2 MB ideally. compress with [smallpdf.com](https://smallpdf.com) if needed.

---

## building

requires node.js (any version from the last 5 years works).

```bash
node build.js
```

this reads `projects.json` + the templates and writes:
- `index.html`
- `cv.html`
- `<project-id>/index.html` for every non-external project

run this every time you edit `projects.json` or any template. **don't edit the generated files directly** — your changes will be overwritten.

---

## previewing locally

after building, serve the folder over http (not file://, because the home page does `fetch('projects.json')` which file:// blocks).

```bash
# python (any 3.x version)
python3 -m http.server 8000

# or node
npx serve .
```

then open http://localhost:8000.

---

## first-time deployment to github pages on egor.hk

### 1. create the github repo

- go to github.com → new repository
- name it `egor.hk` (or anything; the name doesn't affect the live URL since we use a custom domain)
- visibility: public (required for free github pages)
- don't initialise with anything — we'll push from local

### 2. push this code

from the `egor.hk/` folder:

```bash
git init
git add .
git commit -m "initial commit"
git branch -M main
git remote add origin https://github.com/echo-golf-oscar-romeo/egor.hk.git
git push -u origin main
```

(replace the repo URL with whatever github gives you.)

### 3. enable github pages

- repo → settings → pages
- source: deploy from a branch
- branch: `main`, folder: `/ (root)`
- save

github starts the first build. takes ~30 sec. you'll see a green check when it's done.

### 4. configure your domain (egor.hk)

at the registrar where you bought egor.hk:

**A records** for the apex domain (`egor.hk`) → point to github's four IPs:
- `185.199.108.153`
- `185.199.109.153`
- `185.199.110.153`
- `185.199.111.153`

**CNAME record** for `www.egor.hk` → `echo-golf-oscar-romeo.github.io` (replace with your github username + `.github.io`)

dns can take anywhere from 10 minutes to a few hours to propagate.

### 5. verify in github pages settings

- repo → settings → pages → custom domain: enter `egor.hk` → save
- wait for the "dns check successful" message
- tick "enforce https" once that becomes available (usually within an hour of dns propagating)

github auto-issues a let's encrypt SSL cert. https://egor.hk should work end-to-end.

---

## subsequent updates

```bash
# edit projects.json or add images
node build.js                # regenerate html
git add .
git commit -m "add new project: thesis paper"
git push
```

github pages picks up the push and redeploys in ~30 seconds. clear your browser cache if you don't see the change immediately.

---

## troubleshooting

- **"projects.json not found" when running locally**: you're opening the file with `file://`. serve it with `python3 -m http.server` instead.
- **images don't load on a project page**: check the path in `images[]` starts with `../` (project pages live one level deep).
- **images don't load on the home grid**: check the `cover` path does NOT start with `../`.
- **build script fails**: check `projects.json` is valid JSON. paste it into [jsonlint.com](https://jsonlint.com).
- **github pages shows old version**: it caches. hard-refresh (cmd+shift+r). still old after 5 min? check the actions tab in your repo to see if the build failed.
- **custom domain not working**: run `dig egor.hk +noall +answer` to check A records resolved. if they show the github IPs, github should pick it up.
