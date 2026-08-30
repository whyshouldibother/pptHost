import bcrypt from 'bcryptjs';

const PASSWORD_HASH = '$2b$12$sqm71/CquSAHYPJxVVXfh.L5MGgSRz7q2lTHuRaHZlUbYX6hOsmJu';

export async function verifyPassword(password: string): Promise<boolean> {
  return bcrypt.compare(password, PASSWORD_HASH);
}

export async function hashPassword(password: string): Promise<string> {
  return bcrypt.hash(password, 12);
}