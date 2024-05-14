// @author Briek Morel
// @date 2024-04-27
import { describe, it, expect } from 'vitest';

import { x25519 } from '@noble/curves/ed25519';
import { randomBytes } from '@noble/hashes/utils';
import { decryptMessage, encryptMessage } from './encryption.mjs';

describe('Encryption', () => {
  it('Encryption sanity check', () => {
    const privateKey_alice = randomBytes(32);
    const privateKey_bob = randomBytes(32);

    const publicKey_alice = x25519.getPublicKey(privateKey_alice);
    const publicKey_bob = x25519.getPublicKey(privateKey_bob);

    const message = 'Hello Bob!';

    const enc_msg = encryptMessage(privateKey_alice, publicKey_bob, message);

    const dec_msg = decryptMessage(privateKey_bob, publicKey_alice, enc_msg);

    expect(dec_msg).toEqual(message);
  });
});
