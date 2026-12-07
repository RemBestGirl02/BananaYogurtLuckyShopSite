import crypto from 'node:crypto';
import type { Request, Response, NextFunction } from 'express';
import { getDb } from './db';

const SESSION_SECRET =
  process.env.SESSION_SECRET && process.env.SESSION_SECRET.length >= 16
    ? process.env.SESSION_SECRET
    : crypto.randomBytes(32).toString('hex');

const TOKEN_TTL_MS = 1000 * 60 * 60 * 12; // 12 hours

export function getAdminAuthMode(): {
  mode: 'env' | 'claimed' | 'unclaimed';
  requiresSetup: boolean;
} {
  const envPass = process.env.ADMIN_PASSCODE?.trim();
  if (envPass) {
    return { mode: 'env', requiresSetup: false };
  }
  const db = getDb();
  const row = db.prepare('SELECT id FROM admin_auth WHERE id = 1').get();
  if (row) {
    return { mode: 'claimed', requiresSetup: false };
  }
  return { mode: 'unclaimed', requiresSetup: true };
}

function hashPassword(password: string, salt: string): string {
  return crypto.scryptSync(password, salt, 64).toString('hex');
}

function timingSafeEqualsHex(a: string, b: string): boolean {
  const bufA = Buffer.from(a, 'utf8');
  const bufB = Buffer.from(b, 'utf8');
  if (bufA.length !== bufB.length) return false;
  return crypto.timingSafeEqual(bufA, bufB);
}

export function claimInitialAdminPasscode(passcode: string): { ok: true } | { ok: false; error: string } {
  const clean = passcode.trim();
  if (clean.length < 6) {
    return { ok: false, error: 'Passcode must be at least 6 characters.' };
  }
  const mode = getAdminAuthMode();
  if (mode.mode !== 'unclaimed') {
    return { ok: false, error: 'Admin passcode is already configured.' };
  }
  const salt = crypto.randomBytes(16).toString('hex');
  const passwordHash = hashPassword(clean, salt);
  const db = getDb();
  const info = db
    .prepare(
      `INSERT OR IGNORE INTO admin_auth (id, password_hash, salt, claimed_at) VALUES (1, ?, ?, ?)`
    )
    .run(passwordHash, salt, new Date().toISOString());
  if (info.changes === 0) {
    return { ok: false, error: 'Admin passcode has already been claimed.' };
  }
  return { ok: true };
}

export function verifyAdminPasscode(passcode: string): boolean {
  const clean = passcode.trim();
  if (!clean) return false;

  const envPass = process.env.ADMIN_PASSCODE?.trim();
  if (envPass) {
    return timingSafeEqualsHex(clean, envPass);
  }

  const db = getDb();
  const row = db
    .prepare('SELECT password_hash, salt FROM admin_auth WHERE id = 1')
    .get() as { password_hash: string; salt: string } | undefined;
  if (!row) return false;

  const computed = hashPassword(clean, row.salt);
  return timingSafeEqualsHex(computed, row.password_hash);
}

export function issueAdminToken(): string {
  const payload = JSON.stringify({
    role: 'admin',
    exp: Date.now() + TOKEN_TTL_MS,
    nonce: crypto.randomBytes(8).toString('hex'),
  });
  const encoded = Buffer.from(payload, 'utf8').toString('base64url');
  const sig = crypto
    .createHmac('sha256', SESSION_SECRET)
    .update(encoded)
    .digest('base64url');
  return `${encoded}.${sig}`;
}

export function verifyAdminToken(token: string): boolean {
  if (!token || !token.includes('.')) return false;
  const [encoded, sig] = token.split('.');
  if (!encoded || !sig) return false;
  const expectedSig = crypto
    .createHmac('sha256', SESSION_SECRET)
    .update(encoded)
    .digest('base64url');
  if (!timingSafeEqualsHex(sig, expectedSig)) return false;

  try {
    const parsed = JSON.parse(Buffer.from(encoded, 'base64url').toString('utf8')) as {
      role?: string;
      exp?: number;
    };
    if (parsed.role !== 'admin') return false;
    if (!parsed.exp || Date.now() > parsed.exp) return false;
    return true;
  } catch {
    return false;
  }
}

export function requireAdminAuth(req: Request, res: Response, next: NextFunction): void {
  const authHeader = req.headers.authorization;
  if (!authHeader || !authHeader.startsWith('Bearer ')) {
    res.status(401).json({ error: 'Administrator sign-in required.' });
    return;
  }
  const token = authHeader.slice('Bearer '.length).trim();
  if (!verifyAdminToken(token)) {
    res.status(401).json({ error: 'Administrator session expired or invalid.' });
    return;
  }
  next();
}
