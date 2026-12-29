// Copies the web app (the files at the repo root that GitHub Pages serves) into www/, which Capacitor packs into the apps.
const fs = require('fs');
const path = require('path');
const root = path.join(__dirname, '..');
const out = path.join(root, 'www');
const files = ['index.html', 'lab.html', 'practice.html', 'privacy.html', 'manifest.webmanifest'];
fs.rmSync(out, { recursive: true, force: true });
fs.mkdirSync(out, { recursive: true });
for (const f of files) fs.copyFileSync(path.join(root, f), path.join(out, f));
fs.cpSync(path.join(root, 'icons'), path.join(out, 'icons'), { recursive: true });
console.log('www/ ready:', fs.readdirSync(out).join(', '));
