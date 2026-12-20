// Bygger spillet fra src/ til index.html + assets/ (ingen avhengigheter, bare Node).
// Bruk: node tools/build.mjs
import fs from 'node:fs';
import path from 'node:path';
import crypto from 'node:crypto';

const root = path.resolve(path.dirname(new URL(import.meta.url).pathname), '..');
const rd = p => fs.readFileSync(path.join(root, p), 'utf8');
const hash = s => crypto.createHash('sha256').update(s).digest('hex').slice(0, 10);

// Spillmodulene deler ett felles skop og settes sammen i filnavn-rekkefølge
const gdir = path.join(root, 'src/game');
const files = fs.readdirSync(gdir).filter(f => f.endsWith('.js')).sort();
const game = files.map(f => rd('src/game/' + f).replace(/\n+$/, '')).join('\n') + '\n';
const core = rd('src/core.js');

const assets = path.join(root, 'assets');
fs.mkdirSync(assets, { recursive: true });
const coreName = `core.${hash(core)}.js`, gameName = `game.${hash(game)}.js`;
fs.writeFileSync(path.join(assets, coreName), core);
fs.writeFileSync(path.join(assets, gameName), game);
// Rydd bort gamle byggefiler
for (const f of fs.readdirSync(assets)) if (/^(core|game)\.[0-9a-f]+\.js$/.test(f) && f !== coreName && f !== gameName) fs.unlinkSync(path.join(assets, f));

const importmap = `<script type="importmap">
{ "imports": {
  "three": "./vendor/three/three.module.min.js",
  "three/addons/": "./vendor/three/addons/",
  "three/examples/jsm/": "./vendor/three/addons/",
  "n8ao": "./vendor/n8ao/N8AO.js?v=2",
  "postprocessing": "./vendor/n8ao/postprocessing-stub.js"
} }
</script>`;
let html = rd('src/shell.html')
  .replace('<!--@@CORE@@-->', `<script src="assets/${coreName}"></script>`)
  .replace('<!--@@IMPORTMAP@@-->', importmap)
  .replace('<!--@@GAME@@-->', `<script type="module" src="assets/${gameName}"></script>`);
if (html.includes('@@')) throw new Error('Plassholder mangler i src/shell.html');
fs.writeFileSync(path.join(root, 'index.html'), html);
console.log(`Bygget: index.html, assets/${coreName}, assets/${gameName} (${files.length} moduler, ${(game.length / 1024).toFixed(0)} kB)`);
