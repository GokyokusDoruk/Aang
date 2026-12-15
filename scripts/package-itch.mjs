// itch.io HTML5 paketi: dist/ içeriğini (index.html zip'in kökünde olacak şekilde) release/ altına zipler.
// Kullanım: npm run package:itch  (önce production build alır)
import { execFileSync } from 'node:child_process';
import { existsSync, mkdirSync, readdirSync, rmSync, statSync } from 'node:fs';
import { join, resolve } from 'node:path';

const root = resolve(import.meta.dirname, '..');
const dist = join(root, 'dist');
const outDir = join(root, 'release');
const out = join(outDir, 'element-arena-itch.zip');

if (!existsSync(join(dist, 'index.html'))) {
  console.error('dist/index.html yok: önce "npm run build" çalıştır.');
  process.exit(1);
}

const entries = readdirSync(dist);
const sizeOf = (p) => (statSync(p).isDirectory() ? readdirSync(p).reduce((s, f) => s + sizeOf(join(p, f)), 0) : statSync(p).size);
const total = entries.reduce((s, e) => s + sizeOf(join(dist, e)), 0);

mkdirSync(outDir, { recursive: true });
rmSync(out, { force: true });

// Windows 10+ ve macOS'taki bsdtar "-a" ile .zip üretir; GNU tar (Linux) üretemediği için zip'e düşülür.
try {
  execFileSync('tar', ['-a', '-cf', out, ...entries], { cwd: dist, stdio: 'inherit' });
} catch {
  rmSync(out, { force: true });
  execFileSync('zip', ['-rq', out, ...entries], { cwd: dist, stdio: 'inherit' });
}

const mb = (n) => (n / 1024 / 1024).toFixed(1);
console.log(`\nitch.io paketi hazır: ${out}`);
console.log(`İçerik ${mb(total)} MB, zip ${mb(statSync(out).size)} MB (itch.io sınırı: 1000 dosya, dosya başına 200 MB).`);
console.log('itch.io: Kind of project = HTML, zip\'i yükle, "This file will be played in the browser" işaretle.');
console.log('Önerilen gömme: 1280x720, "Fullscreen button" ve "Mobile friendly" (yatay) açık.');
