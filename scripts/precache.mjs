import {readdir,readFile,writeFile} from 'node:fs/promises';
import {createHash} from 'node:crypto';
const assets=(await readdir('dist/assets')).map(f=>'./assets/'+f);const hash=createHash('sha256').update(assets.join()).digest('hex').slice(0,12);let sw=await readFile('public/sw.js','utf8');sw=sw.replace("'avatar-v1'",`'avatar-${hash}'`).replace("'./icon-512.png']",`'./icon-512.png',${assets.map(x=>JSON.stringify(x)).join(',')}]`);await writeFile('dist/sw.js',sw);
