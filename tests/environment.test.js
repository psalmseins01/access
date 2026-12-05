import test from 'node:test';
import assert from 'node:assert/strict';
import { requirePublicEnv } from '../src/lib/environment.js';

test('requirePublicEnv accepts a configured value', () => {
  assert.equal(requirePublicEnv(' https://example.supabase.co ', 'VITE_SUPABASE_URL'), 'https://example.supabase.co');
});

test('requirePublicEnv rejects missing values with the variable name', () => {
  assert.throws(
    () => requirePublicEnv(undefined, 'VITE_SUPABASE_ANON_KEY'),
    /VITE_SUPABASE_ANON_KEY/,
  );

  assert.throws(
    () => requirePublicEnv('  ', 'VITE_SUPABASE_ANON_KEY'),
    /VITE_SUPABASE_ANON_KEY/,
  );
});
