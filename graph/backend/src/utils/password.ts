import bcrypt from 'bcryptjs';

const SALT_ROUNDS = 12;

export async function hashPassword(password: string): Promise<string> {
  return bcrypt.hash(password, SALT_ROUNDS);
}

export async function verifyPassword(password: string, hash: string): Promise<boolean> {
  return bcrypt.compare(password, hash);
}

export function validatePassword(password: string): { valid: boolean; errors: string[] } {
  const errors: string[] = [];
  if (password.length < 8) errors.push('Password Must Be at Least 8 Characters');
  if (!/[A-Z]/.test(password)) errors.push('Password Must Contain an Uppercase Letter');
  if (!/[a-z]/.test(password)) errors.push('Password Must Contain a Lowercase Letter');
  if (!/[0-9]/.test(password)) errors.push('Password Must Contain a Number');
  return { valid: errors.length === 0, errors };
}