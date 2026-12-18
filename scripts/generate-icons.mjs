import sharp from 'sharp';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const here = path.dirname(fileURLToPath(import.meta.url));
const webRoot = path.resolve(here, '..');
const appAssets = path.resolve(webRoot, '../lilidaya_app/assets');
const webPublic = path.join(webRoot, 'public');

fs.mkdirSync(path.join(appAssets, 'store'), { recursive: true });
fs.mkdirSync(webPublic, { recursive: true });

const PETAL = 'M 0 -60 C 74 -104 122 -172 94 -242 C 82 -270 52 -284 32 -300 L 0 -270 L -32 -300 C -52 -284 -82 -270 -94 -242 C -122 -172 -74 -104 0 -60 Z';
const ANGLES = [0, 72, 144, 216, 288];

function petalMarkup() {
  return ANGLES.map(
    (a) => `
    <g transform="rotate(${a})">
      <path d="${PETAL}" fill="url(#petalFill)" stroke="#B85C6B" stroke-opacity="0.28" stroke-width="3.5"/>
      <path d="M 0 -84 L 0 -246" stroke="#FFFFFF" stroke-opacity="0.16" stroke-width="5" stroke-linecap="round"/>
    </g>`,
  ).join('');
}

function coreMarkup() {
  const stamens = [18, 90, 162, 234, 306]
    .map((deg) => {
      const rad = (deg * Math.PI) / 180;
      const x = 512 + 30 * Math.cos(rad);
      const y = 512 + 30 * Math.sin(rad);
      return `<circle cx="${x.toFixed(1)}" cy="${y.toFixed(1)}" r="8" fill="#B85C6B" opacity="0.85"/>`;
    })
    .join('\n    ');
  return `
    <circle cx="512" cy="512" r="60" fill="url(#core)" stroke="#C8B468" stroke-opacity="0.55" stroke-width="4"/>
    ${stamens}
    <circle cx="512" cy="512" r="12" fill="#B85C6B" opacity="0.9"/>`;
}

const DEFS = `
  <defs>
    <radialGradient id="halo" cx="50%" cy="42%" r="62%">
      <stop offset="0%" stop-color="#3B2B47"/>
      <stop offset="55%" stop-color="#1C1624"/>
      <stop offset="100%" stop-color="#100E15"/>
    </radialGradient>
    <radialGradient id="glow" cx="50%" cy="50%" r="50%">
      <stop offset="0%" stop-color="#EC8FA3" stop-opacity="0.22"/>
      <stop offset="100%" stop-color="#EC8FA3" stop-opacity="0"/>
    </radialGradient>
    <linearGradient id="petalFill" x1="0%" y1="100%" x2="0%" y2="0%">
      <stop offset="0%" stop-color="#C96A80"/>
      <stop offset="50%" stop-color="#EC8FA3"/>
      <stop offset="100%" stop-color="#F8C4D0"/>
    </linearGradient>
    <radialGradient id="core" cx="42%" cy="38%" r="70%">
      <stop offset="0%" stop-color="#FBF0C8"/>
      <stop offset="55%" stop-color="#E8D48C"/>
      <stop offset="100%" stop-color="#C8B468"/>
    </radialGradient>
  </defs>`;

const mainSvg = `<svg xmlns="http://www.w3.org/2000/svg" width="1024" height="1024" viewBox="0 0 1024 1024">
  ${DEFS}
  <rect width="1024" height="1024" fill="url(#halo)"/>
  <circle cx="512" cy="512" r="470" fill="url(#glow)"/>
  <g transform="translate(512 512) scale(1.08)">
    ${petalMarkup()}
  </g>
  ${coreMarkup()}
  <circle cx="214" cy="282" r="9" fill="#E8D48C" opacity="0.85"/>
  <circle cx="806" cy="262" r="6" fill="#D9CEED" opacity="0.85"/>
  <circle cx="824" cy="744" r="10" fill="#A8D8C8" opacity="0.75"/>
  <circle cx="222" cy="742" r="6" fill="#F5B5C3" opacity="0.8"/>
  <circle cx="512" cy="110" r="5" fill="#F5B5C3" opacity="0.6"/>
  <circle cx="512" cy="914" r="5" fill="#E8D48C" opacity="0.5"/>
</svg>`;

const adaptiveSvg = `<svg xmlns="http://www.w3.org/2000/svg" width="1024" height="1024" viewBox="0 0 1024 1024">
  ${DEFS}
  <g transform="translate(512 512) scale(1.0)">
    ${petalMarkup()}
  </g>
  ${coreMarkup()}
  <circle cx="276" cy="300" r="8" fill="#E8D48C" opacity="0.85"/>
  <circle cx="752" cy="704" r="8" fill="#A8D8C8" opacity="0.8"/>
  <circle cx="744" cy="308" r="5" fill="#D9CEED" opacity="0.85"/>
</svg>`;

const splashSvg = `<svg xmlns="http://www.w3.org/2000/svg" width="1242" height="2688" viewBox="0 0 1242 2688">
  ${DEFS}
  <circle cx="621" cy="1160" r="470" fill="url(#glow)"/>
  <g transform="translate(621 1140) scale(1.02)">
    ${petalMarkup()}
  </g>
  <g transform="translate(109 628)"></g>
  <circle cx="621" cy="1140" r="60" fill="url(#core)" stroke="#C8B468" stroke-opacity="0.55" stroke-width="4"/>
  <circle cx="621" cy="1140" r="12" fill="#B85C6B" opacity="0.9"/>
  <text x="621" y="1640" text-anchor="middle" font-family="Georgia, 'Times New Roman', serif" font-style="italic" font-weight="600" font-size="148" fill="#F3EFF4">lilidaya</text>
  <text x="621" y="1728" text-anchor="middle" font-family="'Helvetica Neue', Arial, sans-serif" font-size="29" letter-spacing="7" fill="#ABA4B8">A BEAUTIFUL PLACE FOR YOUR MEMORIES</text>
</svg>`;

const appSvgDir = appAssets;
const webSvgDir = webPublic;

fs.writeFileSync(path.join(appSvgDir, 'icon-source.svg'), mainSvg);

async function writePng(svg, size, outPath, flatten = true) {
  let img = sharp(Buffer.from(svg), { density: 144 }).resize(size, size);
  if (flatten) img = img.flatten({ background: "#100E15" });
  await img.png().toFile(outPath);
  console.log('wrote', path.relative(path.resolve(webRoot, '..'), outPath), `${size}x${size}`);
}

await writePng(mainSvg, 1024, path.join(appAssets, 'icon.png'));
await writePng(mainSvg, 1024, path.join(appAssets, 'store', 'app-store-icon-1024.png'));
await writePng(mainSvg, 512, path.join(appAssets, 'store', 'play-icon-512.png'));
await writePng(mainSvg, 512, path.join(webPublic, 'icon-512.png'));
await writePng(mainSvg, 192, path.join(webPublic, 'icon-192.png'));
await writePng(mainSvg, 180, path.join(webPublic, 'apple-touch-icon.png'));
await writePng(mainSvg, 64, path.join(webPublic, 'favicon.png'));
await writePng(mainSvg, 48, path.join(appAssets, 'favicon.png'));
await writePng(adaptiveSvg, 1024, path.join(appAssets, 'adaptive-icon.png'), false);

await sharp(Buffer.from(splashSvg), { density: 144 })
  .resize(1242, 2688)
  .png()
  .toFile(path.join(appAssets, 'splash.png'));
console.log('wrote lilidaya_app/assets/splash.png 1242x2688');

fs.writeFileSync(path.join(appSvgDir, 'icon-source.svg'), mainSvg);
void appSvgDir;
void webSvgDir;
