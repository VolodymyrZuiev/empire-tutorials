// scripts/gen-manifest.mjs
import { promises as fs } from 'node:fs';
import path from 'node:path';
import url from 'node:url';

const __dirname = path.dirname(url.fileURLToPath(import.meta.url));
const DOCS_DIR = path.resolve(__dirname, '..', 'public', 'docs');
const OUT_FILE = path.resolve(DOCS_DIR, 'manifest.json');

const isPdf = (name) => name.toLowerCase().endsWith('.pdf');

async function main() {
  // убедимся что docs есть
  await fs.mkdir(DOCS_DIR, { recursive: true });

  const entries = await fs.readdir(DOCS_DIR, { withFileTypes: true });

  const sections = {};
  for (const entry of entries) {
    if (!entry.isDirectory()) continue;

    const sectionName = entry.name; // как названа папка — так и раздел
    const sectionDir = path.join(DOCS_DIR, sectionName);
    const files = await fs.readdir(sectionDir, { withFileTypes: true });

    const pdfs = files
      .filter(f => f.isFile() && isPdf(f.name))
      .map(f => `./docs/${encodeURIComponent(sectionName)}/${encodeURIComponent(f.name)}`);

    sections[sectionName] = pdfs;
  }

  const manifest = {
    generatedAt: new Date().toISOString(),
    sections
  };

  await fs.writeFile(OUT_FILE, JSON.stringify(manifest, null, 2), 'utf-8');
  console.log(`✓ manifest.json создан: ${path.relative(process.cwd(), OUT_FILE)}`);
}

main().catch(err => {
  console.error(err);
  process.exit(1);
});
