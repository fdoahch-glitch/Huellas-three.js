// Copia la web a app/www y escribe la versión. Uso: node build-www.mjs <número>
import { cpSync, rmSync, mkdirSync, writeFileSync } from 'node:fs';
rmSync('www', { recursive: true, force: true }); mkdirSync('www');
for (const f of ['index.html', 'css', 'js', 'lib', 'img', 'models']) cpSync('../' + f, 'www/' + f, { recursive: true });
writeFileSync('www/version.json', JSON.stringify({ version: Number(process.argv[2] || 0) }));
