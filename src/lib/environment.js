export function requirePublicEnv(value, name) {
  if (typeof value !== 'string' || value.trim() === '') {
    throw new Error(`Missing public environment variable: ${name}`);
  }

  return value.trim();
}
