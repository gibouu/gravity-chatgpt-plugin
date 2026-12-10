import { resolve } from 'node:path';

// The public demo runs on its packaged panel. Private integration tests opt in.
export function gravityCheckout() {
  return process.env.GRAVITY_REPO ? resolve(process.env.GRAVITY_REPO) : undefined;
}
