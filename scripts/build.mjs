import {execFileSync} from 'node:child_process';
import {createHash} from 'node:crypto';
import {readdir,readFile,writeFile} from 'node:fs/promises';
for(const file of await readdir('src'))if(file.endsWith('.js'))execFileSync(process.execPath,['--check','src/'+file],{stdio:'inherit'});
import {rm,mkdir,cp} from 'node:fs/promises';
await rm('dist',{recursive:true,force:true});await mkdir('dist',{recursive:true});await cp('public','dist',{recursive:true});await cp('src','dist/src',{recursive:true});await mkdir('dist/vendor',{recursive:true});await cp('node_modules/xlsx/dist/xlsx.full.min.js','dist/vendor/xlsx.full.min.js');await cp('node_modules/xlsx/LICENSE','dist/vendor/LICENSE.sheetjs');await cp('node_modules/qrcode-generator/qrcode.js','dist/vendor/qrcode.js');console.log('Built static client in dist/');
// GitHub Pages caches assets for ten minutes. Version the whole module graph so
// an updated entry page cannot mix old and new modules after a deployment.
const files=(await readdir('src')).filter(f=>/\.(js|css)$/.test(f)).sort(),hash=createHash('sha256');
for(const file of files)hash.update(file).update(await readFile('src/'+file));
// This key is intentionally browser-visible after deployment, never logged or committed.
const driveKey=(process.env.KD_DRIVE_API_KEY||'').trim();
if(driveKey&&!/^[-\w]{20,200}$/.test(driveKey))throw Error('Invalid KD_DRIVE_API_KEY format');
const driveConfig='export const DRIVE_API_KEY='+JSON.stringify(driveKey)+';\n';
hash.update(driveConfig);
await writeFile('dist/src/drive-player-config.js',driveConfig);
console.log('Drive API playback:',driveKey?'configured (website-restricted browser key)':'not configured; original viewer remains available');
const version=hash.digest('hex').slice(0,12);
for(const file of files.filter(f=>f.endsWith('.js'))){
 const path='dist/src/'+file,source=await readFile(path,'utf8');
 await writeFile(path,source.replace(/(\bfrom\s*)(['"])(\.{1,2}\/[^'"]+\.js)\2/g,(_,prefix,quote,url)=>`${prefix}${quote}${url}?v=${version}${quote}`));
 execFileSync(process.execPath,['--check',path],{stdio:'inherit'});
}
for(const file of (await readdir('dist')).filter(f=>f.endsWith('.html'))){
 const path='dist/'+file,source=await readFile(path,'utf8');
 await writeFile(path,source.replace(/((?:src|href)=["'])(\.\/src\/[^"']+\.(?:js|css))(["'])/g,`$1$2?v=${version}$3`));
}
console.log('Asset version:',version);

await cp('node_modules/quill/dist/quill.js','dist/vendor/quill.js');
await cp('node_modules/quill/dist/quill.snow.css','dist/vendor/quill.snow.css');
await cp('node_modules/quill/LICENSE','dist/vendor/LICENSE.quill');
await cp('node_modules/katex/dist','dist/vendor/katex',{recursive:true});
await cp('node_modules/katex/LICENSE','dist/vendor/LICENSE.katex');

// PDF.js browser distribution (pinned in the Pages workflow; no runtime CDN).
await mkdir('dist/vendor/pdfjs',{recursive:true});
for(const f of ['pdf.mjs','pdf.worker.mjs'])await cp('node_modules/pdfjs-dist/legacy/build/'+f,'dist/vendor/pdfjs/'+f);
for(const d of ['cmaps','standard_fonts','wasm'])await cp('node_modules/pdfjs-dist/'+d,'dist/vendor/pdfjs/'+d,{recursive:true});
await cp('node_modules/pdfjs-dist/LICENSE','dist/vendor/pdfjs/LICENSE');

// Locally hosted, pinned visual math editor; load on demand only.
const mathRoot=(await readdir('node_modules/mathlive')).includes('mathlive.min.js')?'node_modules/mathlive':'node_modules/mathlive/dist';
await mkdir('dist/vendor/mathlive',{recursive:true});
await cp(mathRoot+'/mathlive.min.js','dist/vendor/mathlive/mathlive.min.js');
await cp(mathRoot+'/fonts','dist/vendor/mathlive/fonts',{recursive:true});
const mathLicense=(await readdir('node_modules/mathlive')).find(f=>/^license/i.test(f));
if(mathLicense)await cp('node_modules/mathlive/'+mathLicense,'dist/vendor/mathlive/LICENSE.txt');

import {build as bundle} from 'esbuild';
await bundle({entryPoints:['scripts/kd-code-engine.js'],outfile:'dist/vendor/kd-code-engine.js',bundle:true,format:'esm',minify:true,legalComments:'linked',target:'es2022'});
// Fail deployment on module initialization errors, not just syntax errors.
const codeEngine=await import('../dist/vendor/kd-code-engine.js');if(typeof codeEngine.createEditor!=='function'||typeof codeEngine.highlight!=='function')throw Error('KD Code engine exports missing');
