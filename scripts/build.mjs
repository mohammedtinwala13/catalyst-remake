import { cp, mkdir, readdir, rm } from 'node:fs/promises';
import { extname, join } from 'node:path';
import { fileURLToPath } from 'node:url';

const root = fileURLToPath(new URL('../', import.meta.url));
const output = join(root, 'dist');
const includedDirectories = ['assets', 'css', 'design', 'fonts', 'js', 'public'];
const htmlFiles = (await readdir(root, { withFileTypes: true }))
  .filter((entry) => entry.isFile() && extname(entry.name) === '.html')
  .map((entry) => entry.name);

await rm(output, { recursive: true, force: true });
await mkdir(output, { recursive: true });

for (const file of htmlFiles) {
  await cp(join(root, file), join(output, file));
}

for (const directory of includedDirectories) {
  await cp(join(root, directory), join(output, directory), { recursive: true });
}

console.log(`Built ${htmlFiles.length} HTML pages and ${includedDirectories.length} asset directories into dist/`);
