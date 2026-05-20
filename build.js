#!/usr/bin/env node
/**
 * build.js — regenerates index.html, cv.html, and one folder per project.
 *
 * Usage: node build.js
 *
 * Reads:
 *   - projects.json
 *   - _template/header.html
 *   - _template/drawer.html
 *   - _template/index.template.html
 *   - _template/cv.template.html
 *   - _template/project.template.html
 *
 * Writes:
 *   - index.html
 *   - cv.html
 *   - <project-id>/index.html  (one folder per project, only for non-external projects)
 */

const fs = require('fs');
const path = require('path');

const ROOT = __dirname;
const TPL = path.join(ROOT, '_template');

function read(p) { return fs.readFileSync(p, 'utf8'); }
function write(p, c) {
  fs.mkdirSync(path.dirname(p), { recursive: true });
  fs.writeFileSync(p, c, 'utf8');
}

// Simple template substitution: replaces {{TOKEN}} with value.
function fill(template, vars) {
  let out = template;
  for (const [k, v] of Object.entries(vars)) {
    out = out.split('{{' + k + '}}').join(v);
  }
  return out;
}

function escapeHtml(s) {
  return String(s)
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;');
}

const projects = JSON.parse(read(path.join(ROOT, 'projects.json')));

const headerHtml = read(path.join(TPL, 'header.html'));
const drawerHtml = read(path.join(TPL, 'drawer.html'));
const indexTpl   = read(path.join(TPL, 'index.template.html'));
const cvTpl      = read(path.join(TPL, 'cv.template.html'));
const projTpl    = read(path.join(TPL, 'project.template.html'));

const today = new Date().toISOString().slice(0, 10);

// ── home page ──
{
  const headerForHome = fill(headerHtml, { HOME: '.', CV: 'cv.html' });
  const html = fill(indexTpl, {
    HEADER: headerForHome,
    DRAWER: drawerHtml,
    LAST_UPDATED: today
  });
  write(path.join(ROOT, 'index.html'), html);
  console.log('wrote index.html');
}

// ── cv page ──
{
  const headerForCv = fill(headerHtml, { HOME: 'index.html', CV: 'cv.html' });
  const html = fill(cvTpl, {
    HEADER: headerForCv,
    DRAWER: drawerHtml
  });
  write(path.join(ROOT, 'cv.html'), html);
  console.log('wrote cv.html');
}

// ── project pages ──
let projectCount = 0;
for (const p of projects) {
  if (p.externalLink) {
    console.log('skip ' + p.id + ' (external link only)');
    continue;
  }

  // Header links use ../ since project page sits one level deeper.
  const headerForProj = fill(headerHtml, { HOME: '../', CV: '../cv.html' });

  // Tags HTML (clickable, redirects to home filtered)
  const tagsHtml = (p.tags || []).map(t =>
    `<a href="#" data-project-tag="${escapeHtml(t)}">${escapeHtml(t)}</a>`
  ).join('');

  // Summary HTML
  const summaryHtml = (p.summary || []).map(s =>
    `<div>${escapeHtml(s)}</div>`
  ).join('');

  // External link block (if a project has both a page AND a live link)
  let externalHtml = '';
  if (p.liveLink) {
    externalHtml = `<div class="project-external"><a href="${escapeHtml(p.liveLink)}" target="_blank" rel="noopener noreferrer">view live →</a></div>`;
  }

  // Gallery HTML — same logic as the SPA version
  let galleryHtml = '';
  const imgs = p.images || [];
  if (imgs.length > 1) {
    galleryHtml =
      `<div class="project-image"><img id="carousel-image" src="${escapeHtml(imgs[0])}" alt="${escapeHtml(p.name)}"></div>` +
      `<div class="project-caption-row">` +
        `<div id="carousel-caption">${escapeHtml((p.captions && p.captions[0]) || '')}</div>` +
        `<div class="carousel-nav">` +
          `<a href="#" id="carousel-prev">&lt;</a>` +
          `<div id="carousel-count">1 / ${imgs.length}</div>` +
          `<a href="#" id="carousel-next">&gt;</a>` +
        `</div>` +
      `</div>`;
  } else if (imgs.length === 1) {
    galleryHtml =
      `<div class="project-image"><img src="${escapeHtml(imgs[0])}" alt="${escapeHtml(p.name)}"></div>` +
      `<div>${escapeHtml((p.captions && p.captions[0]) || '')}</div>`;
  } else {
    // No images — coloured placeholder
    galleryHtml = `<div class="project-placeholder" style="background:${p.color}; color:${p.textColor};">${escapeHtml(p.name)}</div>`;
  }

  const html = fill(projTpl, {
    HEADER: headerForProj,
    DRAWER: drawerHtml,
    NAME: escapeHtml(p.name),
    TAGS_HTML: tagsHtml,
    SUMMARY_HTML: summaryHtml,
    EXTERNAL_HTML: externalHtml,
    GALLERY_HTML: galleryHtml,
    ANNOTATION: escapeHtml(p.annotation || ''),
    PROJECT_JSON: JSON.stringify(p)
  });

  write(path.join(ROOT, p.id, 'index.html'), html);
  projectCount++;
  console.log('wrote ' + p.id + '/index.html');
}

console.log('\ndone. ' + projectCount + ' project page(s).');
