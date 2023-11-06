import { expect, describe, it } from 'vitest';
import { hashPassword, verifyPassword } from './hashing.mjs';

describe('Password hashing', () => {
  it('Does hashPassword return the password hashed', async () => {
    const myPassword = 'SecurePassword';
    const myHashedPassword = await hashPassword(myPassword);
    expect(myHashedPassword.length).toEqual(96);
  });
});

describe('Password verify', () => {
  it('Does verifyPassword recognize the hashed password', async () => {
    const myPassword = 'foobar';
    const myHashedPassword = await hashPassword(myPassword);
    expect(await verifyPassword(myHashedPassword, myPassword)).toEqual(true);
  });
});
