'use strict';

const fs = require('fs');
const path = require('path');

const BACKUP_SUFFIX = '.agybak';

const X64_ORIGINAL = Buffer.from([0x80, 0x78, 0x08, 0x00, 0x74, 0x00, 0x48, 0x8b, 0x00, 0x24, 0x00, 0x48, 0x89, 0x00, 0x60]);
const X64_PATCHED = Buffer.from([0xc6, 0x40, 0x08, 0x01, 0x90, 0x90, 0x48, 0x8b, 0x00, 0x24, 0x00, 0x48, 0x89, 0x00, 0x60]);
const X64_MASK = [1, 1, 1, 1, 1, 0, 1, 1, 0, 1, 0, 1, 1, 0, 1];
const X64_FIX = Buffer.from([0xc6, 0x40, 0x08, 0x01, 0x90, 0x90]);

function resolveManagerPath(input) {
  if (!input || !String(input).trim()) return null;
  const rawPath = String(input).trim().replace(/^"|"$/g, '').replace(/%([^%]+)%/g, (match, name) => process.env[name] || match);
  let resolved = path.resolve(rawPath);
  try {
    if (fs.existsSync(resolved) && fs.statSync(resolved).isDirectory()) {
      resolved = path.join(resolved, 'resources', 'bin', 'language_server.exe');
    }
    if (path.basename(resolved).toLowerCase() !== 'language_server.exe') return null;
    return fs.existsSync(resolved) && fs.statSync(resolved).isFile() ? resolved : null;
  } catch (_) {
    return null;
  }
}

function findManagerBinary() {
  const local = process.env.LOCALAPPDATA || '';
  const roots = [
    path.join(local, 'Programs', 'Antigravity'),
    path.join(local, 'Programs', 'antigravity'),
    path.join(process.env.PROGRAMFILES || 'C:\\Program Files', 'Antigravity'),
    path.join(process.env['PROGRAMFILES(X86)'] || 'C:\\Program Files (x86)', 'Antigravity'),
  ];
  for (const root of roots) {
    const found = resolveManagerPath(root);
    if (found) return found;
  }

  const scanRoots = [path.join(local, 'Programs'), process.env.PROGRAMFILES, process.env['PROGRAMFILES(X86)']].filter(Boolean);
  const candidates = [];
  for (const scanRoot of scanRoots) {
    try {
      for (const name of fs.readdirSync(scanRoot)) {
        if (!name.toLowerCase().includes('antigravity')) continue;
        const found = resolveManagerPath(path.join(scanRoot, name));
        if (found) candidates.push(found);
      }
    } catch (_) { }
  }
  return candidates.sort((a, b) => fs.statSync(b).mtimeMs - fs.statSync(a).mtimeMs)[0] || null;
}

function findMatches(data, signature, mask) {
  const hits = [];
  const needle = Buffer.from([signature[0]]);
  let offset = 0;
  while (offset <= data.length - signature.length) {
    const candidate = data.indexOf(needle, offset);
    if (candidate < 0 || candidate > data.length - signature.length) break;
    let matches = true;
    for (let i = 0; i < signature.length; i += 1) {
      if (mask[i] && data[candidate + i] !== signature[i]) { matches = false; break; }
    }
    if (matches) hits.push(candidate);
    offset = candidate + 1;
  }
  return hits;
}

function inspectBuffer(data) {
  const patched = findMatches(data, X64_PATCHED, X64_MASK);
  const original = findMatches(data, X64_ORIGINAL, X64_MASK);
  if (patched.length === 1 && original.length === 0) return { state: 'patched', offset: patched[0], architecture: 'x64' };
  if (patched.length === 0 && original.length === 1) return { state: 'unpatched', offset: original[0], architecture: 'x64' };
  return { state: 'unknown', offset: null, architecture: 'x64' };
}

function getRegionStatus(inputPath) {
  const managerPath = resolveManagerPath(inputPath) || (!inputPath ? findManagerBinary() : null);
  if (!managerPath) return { found: false, managerPath: null, backupPath: null, backupExists: false, state: 'missing', size: null, architecture: null };
  const stat = fs.statSync(managerPath);
  const scan = inspectBuffer(fs.readFileSync(managerPath));
  const backupPath = managerPath + BACKUP_SUFFIX;
  return {
    found: true,
    managerPath,
    backupPath,
    backupExists: fs.existsSync(backupPath),
    state: scan.state,
    size: stat.size,
    architecture: scan.architecture,
  };
}

function applyRegionPatch(inputPath) {
  const managerPath = resolveManagerPath(inputPath);
  if (!managerPath) throw new Error('فایل language_server.exe آنتی‌گراویتی پیدا نشد.');
  const data = fs.readFileSync(managerPath);
  const scan = inspectBuffer(data);
  if (scan.state === 'patched') return { success: true, alreadyPatched: true, status: getRegionStatus(managerPath) };
  if (scan.state !== 'unpatched') throw new Error('این نسخه از Antigravity پشتیبانی نمی‌شود.');

  const backupPath = managerPath + BACKUP_SUFFIX;
  if (fs.existsSync(backupPath)) throw new Error('یک نسخهٔ پشتیبان قبلی پیدا شد؛ برای جلوگیری از بازنویسی آن، پچ متوقف شد.');
  fs.copyFileSync(managerPath, backupPath, fs.constants.COPYFILE_EXCL);
  const fd = fs.openSync(managerPath, 'r+');
  try {
    fs.writeSync(fd, X64_FIX, 0, X64_FIX.length, scan.offset);
    fs.fsyncSync(fd);
  } finally {
    fs.closeSync(fd);
  }
  return { success: true, alreadyPatched: false, status: getRegionStatus(managerPath) };
}

function restoreRegionPatch(inputPath) {
  const managerPath = resolveManagerPath(inputPath);
  if (!managerPath) throw new Error('فایل language_server.exe آنتی‌گراویتی پیدا نشد.');
  const backupPath = managerPath + BACKUP_SUFFIX;
  if (!fs.existsSync(backupPath)) throw new Error('نسخهٔ پشتیبان برای این فایل پیدا نشد.');
  const current = fs.readFileSync(managerPath);
  const currentGate = inspectBuffer(current);
  if (currentGate.state !== 'patched') throw new Error('فایل فعلی امضای پچ‌شدهٔ شناخته‌شده ندارد؛ برای جلوگیری از بازگردانی نسخهٔ نامرتبط، عملیات متوقف شد.');
  const data = fs.readFileSync(backupPath);
  const backupGate = inspectBuffer(data);
  if (data.length !== current.length || backupGate.state !== 'unpatched' || backupGate.offset !== currentGate.offset) {
    throw new Error('نسخهٔ پشتیبان با فایل فعلی تطبیق ندارد؛ بازگردانی خودکار انجام نشد.');
  }
  for (let i = 0; i < current.length; i += 1) {
    if (i >= currentGate.offset && i < currentGate.offset + X64_FIX.length) continue;
    if (current[i] !== data[i]) throw new Error('نسخهٔ پشتیبان متعلق به همین نسخهٔ فایل نیست؛ بازگردانی متوقف شد.');
  }
  const tempPath = managerPath + '.agytmp';
  try {
    fs.writeFileSync(tempPath, data);
    fs.renameSync(tempPath, managerPath);
  } catch (error) {
    try { if (fs.existsSync(tempPath)) fs.unlinkSync(tempPath); } catch (_) { }
    throw error;
  }
  return { success: true, status: getRegionStatus(managerPath) };
}

module.exports = { findManagerBinary, resolveManagerPath, getRegionStatus, applyRegionPatch, restoreRegionPatch };
