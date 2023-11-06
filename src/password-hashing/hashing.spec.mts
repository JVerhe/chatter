//import { expect, describe, it } from 'vitest';
import { hashPassword, verifyPassword } from './hashing.mjs';

console.log(hashPassword('SecurePassword'));
/*

describe('Password hashing', () => {
  it('Does hashPassword return the password hashed', () => {
    const myPassword = 'SecurePassword';
    const myHashedPassword = hashPassword(myPassword);
    expect('').toEqual(myHashedPassword);
  });
});
*/
