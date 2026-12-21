import { execFileSync } from 'child_process';
import fs from 'fs';
import path from 'path';
import { env } from '../config/env.js';

const uploadDir = path.resolve(env.uploadDir);

if (!fs.existsSync(uploadDir)) {
  console.log(`Upload directory does not exist yet: ${uploadDir}`);
  process.exit(0);
}

const timestamp = new Date().toISOString().replace(/[:.]/g, '-').slice(0, 19);
const backupDir = path.resolve(path.dirname(uploadDir), 'backups');
fs.mkdirSync(backupDir, { recursive: true });

const parentDir = path.dirname(uploadDir);
const baseName = path.basename(uploadDir);

const zipOut = path.join(backupDir, `uploads-${timestamp}.zip`);
const tarOut = path.join(backupDir, `uploads-${timestamp}.tar.gz`);

try {
  execFileSync('zip', ['-r', '-q', zipOut, baseName], { cwd: parentDir, stdio: 'inherit' });
  console.log(`Backup created: ${zipOut}`);
} catch (zipErr) {
  if (zipErr?.code !== 'ENOENT') {
    console.warn(`zip failed (${zipErr.message}), trying tar.gz fallback...`);
  }
  try {
    execFileSync('tar', ['-czf', tarOut, '-C', parentDir, baseName], { stdio: 'inherit' });
    console.log(`Backup created: ${tarOut}`);
  } catch (tarErr) {
    console.error(`Backup failed: ${tarErr?.message || 'Neither zip nor tar is available.'}`);
    process.exit(1);
  }
}
