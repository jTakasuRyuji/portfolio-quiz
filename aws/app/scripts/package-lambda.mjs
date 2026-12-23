import fs from 'node:fs/promises';
import path from 'node:path';
import { execFileSync } from 'node:child_process';
import { fileURLToPath } from 'node:url';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const appRoot = path.resolve(__dirname, '..');
const conceptDemoDir = path.resolve(appRoot, '../../concept/demo-data');
const conceptQuizSetsDir = path.resolve(appRoot, '../../concept/quiz-sets');
const iacDistDir = path.resolve(appRoot, '../iac/dist');
const stageDir = path.join(iacDistDir, 'lambda-stage');
const zipPath = path.join(iacDistDir, 'lambda.zip');

await fs.rm(stageDir, { recursive: true, force: true });
await fs.rm(zipPath, { force: true });
await fs.mkdir(path.join(stageDir, 'api/src'), { recursive: true });
await fs.mkdir(path.join(stageDir, 'api/demo-data'), { recursive: true });
await fs.mkdir(path.join(stageDir, 'api/quiz-sets'), { recursive: true });

await fs.copyFile(path.join(appRoot, 'package.json'), path.join(stageDir, 'package.json'));
await fs.cp(path.join(appRoot, 'api/src'), path.join(stageDir, 'api/src'), { recursive: true });
await fs.cp(conceptDemoDir, path.join(stageDir, 'api/demo-data'), { recursive: true });
for (const entry of await fs.readdir(conceptQuizSetsDir)) {
  if (entry.endsWith('.yaml') || entry.endsWith('.yml') || entry.endsWith('.xml')) {
    await fs.copyFile(
      path.join(conceptQuizSetsDir, entry),
      path.join(stageDir, 'api/quiz-sets', entry),
    );
  }
}
await fs.cp(path.join(appRoot, 'node_modules'), path.join(stageDir, 'node_modules'), { recursive: true });

// Use python zipfile (available everywhere on Linux/macOS) to avoid external zip binary dependency
execFileSync(
  'python3',
  [
    '-c',
    `import os, sys, zipfile
src, dst = sys.argv[1], sys.argv[2]
with zipfile.ZipFile(dst, "w", zipfile.ZIP_DEFLATED) as zf:
    for root, _, files in os.walk(src):
        for fn in files:
            full = os.path.join(root, fn)
            zf.write(full, os.path.relpath(full, src))`,
    stageDir,
    zipPath,
  ],
  { stdio: 'inherit' },
);

await fs.rm(stageDir, { recursive: true, force: true });
const stat = await fs.stat(zipPath);
console.log(`Built Lambda artifact: ${zipPath} (${(stat.size / 1024).toFixed(1)} KB)`);
