import assert from 'node:assert/strict';
import { readFile, readdir, stat } from 'node:fs/promises';
import { resolve } from 'node:path';
import { spawnSync } from 'node:child_process';
const root = resolve(import.meta.dirname, '..');
const at = path => resolve(root,path);
const html = await readFile(at('index.html'),'utf8');
const pkg = JSON.parse(await readFile(at('package.json'),'utf8'));
const version = pkg.version;
const base = 'https://example.test/retro-siege/';
const localPath = ref => new URL(ref,base).pathname.slice(new URL(base).pathname.length);
assert.ok(html.includes(`name="retro-siege-release" content="${version}"`), 'HTML release marker must match package.');
assert.ok(html.includes(`>v${version}</span>`), 'Visible release version must match package.');
for (const id of ['battlefield','wall','cannon','heavyCannon','repair','tower','upgrade','gate','toggleGate','mortar','trap','piece','undo','rotate','difficulty','map','difficultyPanel','sound','threat','updateBanner','updateStatus','applyUpdate','dismissUpdate','intel','intelPanel','report','reportPanel','target','mortarStatus','weaponDetails','ready','pause','restart','phase','wallet','score','fort','hint','wave','timer','highscore','mode','campaignHub','canvasViewport','missionList','skillList','campaignProgress','campaignPoints','missionsTab','skillsTab','respec','campaignResult','missionResultStars','objectiveStatus','battleStats','mapSetting']) {
  assert.ok(new RegExp(`id=["']${id}["']`).test(html), `Missing #${id}`);
}
const references = [...html.matchAll(/(?:src|href)=["']([^"']+)["']/g)].map(m=>m[1]);
assert.ok(references.every(ref => ref.startsWith('./')), 'HTML asset URLs must be relative for project Pages hosting.');
for(const ref of references) assert.equal(new URL(ref,base).searchParams.get('v'),version,`Unversioned HTML asset: ${ref}`);
assert.ok(/id="piece"[\s\S]*?data-label[\s\S]*?data-cost/.test(html),'Missing wall-piece label/cost contract.');
assert.ok(/id="piece"[^>]*data-shape="pair"[^>]*data-rotation="0"/.test(html),'Missing default footprint/rotation contract.');
assert.ok(html.includes('id="target"') && html.includes('Tap the same ship again') && html.includes('nearby infantry automatically'), 'Manual targeting instructions missing.');
for (const mode of ['easy','normal','hard']) assert.ok(html.includes(`value="${mode}"`), `Missing difficulty option ${mode}`);
const styles = await readFile(at('styles.css'),'utf8');
assert.ok(html.includes('viewport-fit=cover'), 'Missing iOS safe-area viewport behavior.');
for(const shape of ['pair','corner','single','straight3','square','junction','stagger','cross']) assert.ok(styles.includes(`data-shape="${shape}"`), `Missing footprint style: ${shape}`);
assert.ok(styles.includes('safe-area-inset-left') && styles.includes('100dvh') && styles.includes('touch-action:none'), 'Missing mobile layout or canvas touch protections.');
const manifest = JSON.parse(await readFile(at('manifest.webmanifest'),'utf8'));
assert.equal(manifest.start_url,'./play.html','PWA start must use project-relative online recovery path.');
assert.equal(manifest.scope,'./','Scope must stay project-relative on GitHub Pages.');
assert.equal(manifest.display,'standalone');
references.push(...manifest.icons.map(icon=>icon.src));
for (const icon of manifest.icons) {
  assert.equal(new URL(icon.src,base).searchParams.get('v'),version,'Unversioned manifest icon.');
  const png = await readFile(at(localPath(icon.src)));
  assert.equal(png.subarray(1,4).toString(),'PNG');
  assert.equal(`${png.readUInt32BE(16)}x${png.readUInt32BE(20)}`,icon.sizes,`Wrong icon dimensions: ${icon.src}`);
}
const sw = await readFile(at('sw.js'),'utf8');
assert.ok(sw.includes(`const RELEASE = '${version}'`) && sw.includes(`retro-siege-v${version}`),'Service worker version must match package.');
assert.ok(sw.includes("event.data?.type === 'ACTIVATE_UPDATE'"), 'Explicit worker activation protocol missing.');
assert.ok(sw.includes("const PLAY = url('./play.html')"), 'Recovery shell not precached.');
assert.ok(html.includes('data-sound-label'),'Sound UI contract missing.');
for(const mode of ['arcade','campaign']) assert.ok(html.includes(`value="${mode}"`), `Missing mode option ${mode}`);
assert.ok(html.includes('id="campaignHub"')&&html.includes('id="skillList"')&&html.includes('id="missionList"'), 'Campaign hub contract missing.');
for(const map of ['harbor','cape','inlet']) assert.ok(html.includes(`value="${map}"`), `Missing map option ${map}`);
const buildScript = await readFile(at('scripts/build.mjs'),'utf8');
const localServer = await readFile(at('scripts/serve.mjs'),'utf8');
assert.ok(buildScript.includes("cp(resolve(root,'index.html'),resolve(dist,'play.html'))"),'Build must generate identical play alias.');
assert.ok(localServer.includes("['/','/play.html']"),'Local server must alias play.html.');
for(const ref of references) assert.ok(sw.includes(`'./${localPath(ref)}'`), `Missing precached asset: ${ref}`);
references.push(...[...sw.matchAll(/['"](\.\/[^'"]*?\.(?:html|css|js|png|svg|webmanifest))['"]/g)].map(m=>m[1]));
for (const reference of new Set(references)) assert.ok((await stat(at(localPath(reference)==='play.html'?'index.html':localPath(reference)))).isFile(), `Broken path: ${reference}`);
async function checkJs(dir) {
  for (const item of await readdir(dir,{withFileTypes:true})) {
    const path = resolve(dir,item.name);
    if (item.isDirectory()) await checkJs(path);
    else if (/\.(m?js)$/.test(item.name)) {
      const result = spawnSync(process.execPath,['--check',path],{encoding:'utf8'});
      assert.equal(result.status,0,result.stderr);
    }
  }
}
await checkJs(at('src'));
// Ensure every relative ES module specifier inside src/ is version-pinned and precached by sw.js.
for (const item of await readdir(at('src'), { withFileTypes: true })) {
  if (!item.isFile() || !/\.(m?js)$/.test(item.name)) continue;
  const source = await readFile(resolve(at('src'), item.name), 'utf8');
  for (const match of source.matchAll(/\b(?:import|export)\b[^'"]*?\bfrom\s+['"](\.[^'"]+)['"]/g)) {
    const spec = match[1];
    assert.equal(new URL(spec, `${base}src/${item.name}`).searchParams.get('v'), version, `Unversioned module import in src/${item.name}: ${spec}`);
    const rel = localPath(new URL(spec, `${base}src/${item.name}`).href);
    assert.ok(sw.includes(`'./${rel}'`), `Missing precached module dependency: ${rel}`);
    assert.ok((await stat(at(rel))).isFile(), `Broken module import in src/${item.name}: ${spec}`);
  }
}
await checkJs(at('scripts'));
assert.equal(spawnSync(process.execPath,['--check',at('sw.js')]).status,0);
console.log('✓ HUD/campaign contracts, local asset paths, relative PWA scope, and JS syntax verified');
