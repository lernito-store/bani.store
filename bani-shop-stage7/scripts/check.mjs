import { readFileSync, existsSync } from 'node:fs';
import { spawnSync } from 'node:child_process';
const files = ['src/server.js','src/db.js','src/pricing.js','src/migrate.js','scripts/check.mjs','public/admin/admin-app.js','public/admin/admin.js','public/admin/admin-loader.js','public/admin/admin-console.js','public/assets/theme-sync.js','public/vr.js'];
let failed = false;
for (const file of files) {
  const r = spawnSync(process.execPath, ['--check', file], { encoding: 'utf8' });
  if (r.status !== 0) { failed = true; console.error(`FAIL ${file}\n${r.stderr}`); }
  else console.log(`PASS syntax ${file}`);
}
const html = readFileSync('public/index.html','utf8');
const inlineScripts = [...html.matchAll(/<script(?![^>]*\bsrc=)[^>]*>([\s\S]*?)<\/script>/gi)].map(m => m[1]).filter(x => x.trim());
for (let i=0;i<inlineScripts.length;i++) { const r=spawnSync(process.execPath,['--check'],{input:inlineScripts[i],encoding:'utf8'}); if(r.status!==0){failed=true;console.error(`FAIL inline browser script ${i+1}\n${r.stderr}`)} else console.log(`PASS syntax inline browser script ${i+1}`); }
const vrHtml = readFileSync('public/vr.html','utf8');
const pkg = JSON.parse(readFileSync('package.json','utf8'));
const browserStart = html.indexOf('// Bani Shop AI assistant floating chat panel');
const browserEnd = html.indexOf('</script>', browserStart);
if (browserStart >= 0 && browserEnd > browserStart) {
  const browserCode = html.slice(browserStart, browserEnd);
  const browserSyntax = spawnSync(process.execPath, ['--check'], { input: browserCode, encoding: 'utf8' });
  if (browserSyntax.status !== 0) { failed = true; console.error(`FAIL browser feature syntax\n${browserSyntax.stderr}`); }
  else console.log('PASS syntax browser voice and 3D features');
} else { failed = true; console.error('FAIL browser feature block not found'); }
for (const [label, ok] of [
  ['AI chat UI', html.includes('چت با دستیار هوش مصنوعی') && html.includes('/api/assistant/chat')],
  ['voice UI', html.includes('baniAiMic') && html.includes('/api/assistant/transcribe') && html.includes('/api/assistant/speech')],
  ['3D showroom UI', html.includes('bani3dFab') && html.includes('نمایشگاه سه‌بعدی') && html.includes('model-viewer')],
  ['AR model fields', html.includes('model_glb_url') || html.includes('model-usdz')],
  ['health endpoint', readFileSync('src/server.js','utf8').includes('/api/health')],
  ['AI server endpoint', readFileSync('src/server.js','utf8').includes('/api/assistant/chat')],
  ['voice server endpoints', readFileSync('src/server.js','utf8').includes('/api/assistant/transcribe') && readFileSync('src/server.js','utf8').includes('/api/assistant/speech')],
  ['multer dependency', JSON.parse(readFileSync('package.json','utf8')).dependencies.multer !== undefined],
  ['environment example', existsSync('.env.example')],
  ['secure standalone admin entry', existsSync('public/admin.html') && readFileSync('public/admin.html','utf8').includes('/admin/admin-console.js')],
  ['separate admin CSS and JS', existsSync('public/admin/admin.css') && existsSync('public/admin/admin.js') && existsSync('public/admin/admin-app.js') && existsSync('public/admin/admin-loader.js')],
  ['legacy admin retired', !readFileSync('public/index.html','utf8').includes('/admin/admin-loader.js') && !readFileSync('public/index.html','utf8').includes('const BH=')],
  ['bcrypt server authentication', readFileSync('src/server.js','utf8').includes('bcrypt.hash(password, 12)') && readFileSync('src/server.js','utf8').includes('bcrypt.compare')],
  ['database-backed admin sessions', readFileSync('src/server.js','utf8').includes('admin_sessions') && readFileSync('db/schema.sql','utf8').includes('CREATE TABLE IF NOT EXISTS admin_sessions')],
  ['protected admin product/order APIs', readFileSync('src/server.js','utf8').includes('app.get("/api/admin/products", requireAdmin') && readFileSync('src/server.js','utf8').includes('app.get("/api/admin/orders", requireAdmin')],
  ['Render deployment blueprint', existsSync('render.yaml')],
  ['shared theme bridge', existsSync('public/assets/theme-sync.js') && readFileSync('public/assets/theme-sync.js','utf8').includes('bani_cfg')],
  ['admin console UI', readFileSync('public/admin.html','utf8').includes('loginForm') && readFileSync('public/admin/admin-console.js','utf8').includes('/api/admin/login')],
  ['storefront theme controls', readFileSync('public/assets/theme-sync.js','utf8').includes('baniThemeToggle') && readFileSync('public/index.html','utf8').includes('/assets/theme-sync.js')],
  ['admin route', readFileSync('src/server.js','utf8').includes('app.get("/admin"')],
  ['load test script', existsSync('tests/load/bani-shop.js') && readFileSync('tests/load/bani-shop.js','utf8').includes('10000000')],
  ['load test documentation', existsSync('LOAD-TEST.fa.md')],
  ['immersive VR entry', existsSync('public/vr.html') && vrHtml.includes('/vr.js') && readFileSync('public/vr.js','utf8').includes('VRButton')],
  ['VR product catalog integration', readFileSync('public/vr.js','utf8').includes('/api/products') && readFileSync('public/vr.js','utf8').includes('GLTFLoader')],
  ['Three.js dependency', pkg.dependencies.three !== undefined],
  ['storefront VR link', html.includes('ورود به فروشگاه VR') && html.includes('/vr.html')]
]) { console.log(`${ok?'PASS':'FAIL'} ${label}`); if (!ok) failed = true; }
if (failed) process.exit(1);
console.log('Static release checks passed. Live database, browser, payment-provider and device AR tests still require deployment credentials/devices.');
