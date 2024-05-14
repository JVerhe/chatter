// @author Briek Morel
// @date 2024-04-27

import { xchacha20poly1305 } from '@noble/ciphers/chacha';
import { x25519 } from '@noble/curves/ed25519';
import { hkdf } from '@noble/hashes/hkdf';
import { sha256 } from '@noble/hashes/sha256';
import { randomBytes, utf8ToBytes } from '@noble/hashes/utils';
import type { EncryptedMessage } from '../protocol/proto.mjs';
import { bytesToUtf8 } from '@noble/ciphers/utils';

const CONTEXT_STRING = 'CodeConvo Sat Apr 27 15:13:27 CEST 2024 encryption keys v1';
const KEY_LENGTH = 32; // XChaCha uses a 256-bit key (32 bytes)
const NONCE_LENGTH = 24; // XChaCha uses a 192-bit nonce (24 bytes)

export function encryptMessage(privateKey: Uint8Array, publicKey: Uint8Array, message: string): EncryptedMessage {
  const sharedSecret = x25519.getSharedSecret(privateKey, publicKey);

  const salt = randomBytes(KEY_LENGTH);

  // x25519 key exchange returns a secret with high entropy, but which is not uniformly random
  // derive a uniformly random key using HKDF
  // a salt is included to make the key unique per message
  const encryptionKey = hkdf(sha256, sharedSecret, salt, CONTEXT_STRING, KEY_LENGTH);

  // XChaCha20-Poly1305 requires a nonce that should be unique for each message encrypted with a given key
  // The large nonce size of XChaCha20 makes it okay to use a randomly generate nonce
  // The encryption key is unique too so nonce reuse should be exceedingly unlikely
  const nonce = randomBytes(NONCE_LENGTH);
  const chacha = xchacha20poly1305(encryptionKey, nonce);

  const plaintext = utf8ToBytes(message);
  const ciphertext = chacha.encrypt(plaintext);

  return { ciphertext, nonce, salt };
}

export function decryptMessage(privateKey: Uint8Array, publicKey: Uint8Array, message: EncryptedMessage): string {
  const { nonce, salt, ciphertext } = message;

  const sharedSecret = x25519.getSharedSecret(privateKey, publicKey);
  const encryptionKey = hkdf(sha256, sharedSecret, salt, CONTEXT_STRING, KEY_LENGTH);

  const chacha = xchacha20poly1305(encryptionKey, nonce);

  const plaintext = chacha.decrypt(ciphertext);

  return bytesToUtf8(plaintext);
}
