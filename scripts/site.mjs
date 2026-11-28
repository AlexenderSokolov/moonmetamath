import {existsSync,mkdirSync,copyFileSync,readFileSync,readdirSync,writeFileSync} from 'node:fs';
import {createHash} from 'node:crypto';
import {join,resolve} from 'node:path';
import {root} from './common.mjs';
const at=process.argv.indexOf('--out');
const out=resolve(root,at<0?'artifacts/site':process.argv[at+1]);
const cWasm=join(root,'dist/metamath-wasm');
const cManifest=join(cWasm,'build.json');
if(!existsSync(cManifest))throw new Error('Build the static C checker first with node scripts/build-c-wasm.mjs.');
const manifestBytes=readFileSync(cManifest);
const manifest=JSON.parse(manifestBytes);
if(manifest.schema_version!==1)throw new Error('Unrecognized static C checker build manifest.');
const cFiles=['metamath.mjs','metamath.wasm','source.tar.gz'].map(name=>{
  const bytes=readFileSync(join(cWasm,name));
  const expected=manifest.files?.[name];
  if(bytes.length!==expected?.bytes||createHash('sha256').update(bytes).digest('hex')!==expected.sha256){
    throw new Error(`Static C checker file differs from its build manifest: ${name}`);
  }
  return [name,bytes];
});
function copy(source,destination){mkdirSync(destination,{recursive:true});for(const e of readdirSync(source,{withFileTypes:true})){const s=join(source,e.name),d=join(destination,e.name);if(e.isDirectory())copy(s,d);else copyFileSync(s,d);}}
copy(join(root,'web'),join(out,'web'));
copy(join(root,'examples/exercises'),join(out,'examples/exercises'));
mkdirSync(join(out,'dist'),{recursive:true});
copyFileSync(join(root,'dist/moonmetamath-core.mjs'),join(out,'dist/moonmetamath-core.mjs'));
const stagedC=join(out,'dist/metamath-wasm');
mkdirSync(stagedC,{recursive:true});
for(const [name,bytes] of cFiles)writeFileSync(join(stagedC,name),bytes);
writeFileSync(join(stagedC,'build.json'),manifestBytes);
const fixtures=join(out,'tests/fixtures/upstream/set-mm');mkdirSync(fixtures,{recursive:true});
for(const name of ['demo0','miu','hol'])copyFileSync(join(root,`tests/fixtures/upstream/set-mm/${name}.mm`),join(fixtures,name+'.mm'));
copyFileSync(join(root,'tests/fixtures/upstream/set-mm/LICENSE'),join(fixtures,'LICENSE'));
copyFileSync(join(root,'LICENSE'),join(out,'LICENSE'));
copy(join(root,'LICENSES'),join(out,'LICENSES'));
mkdirSync(join(out,'docs'),{recursive:true});
const sourceDocs = 'https://github.com/AlexenderSokolov/moonmetamath/blob/main/';
const sourceLinks = new Map([
  ['../tests/fixtures/manifest.json', 'tests/fixtures/manifest.json'],
  ['../scripts/toolchain.lock.json', 'scripts/toolchain.lock.json'],
  ['CLI.md#独立-c-检查', 'docs/CLI.md#独立-c-检查'],
  ['COMPATIBILITY.md', 'docs/COMPATIBILITY.md'],
  ['../REFERENCES.md', 'REFERENCES.md'],
]);
const thirdParty = readFileSync(join(root,'docs/THIRD_PARTY.md'),'utf8')
  .replace(/\]\(([^)]+)\)/g, (link, target) => sourceLinks.has(target)
    ? `](${sourceDocs}${sourceLinks.get(target)})`
    : link);
writeFileSync(join(out,'docs/THIRD_PARTY.md'), thirdParty);
writeFileSync(join(out,'index.html'),'<!doctype html><meta charset="utf-8"><meta http-equiv="refresh" content="0;url=web/"><title>MoonMetamath</title><a href="web/">Open MoonMetamath proof lab</a>');
writeFileSync(join(out,'.nojekyll'),'');console.log(`Static site: ${out}`);
