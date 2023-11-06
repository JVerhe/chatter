import { expect, describe, it } from 'vitest';
import { hashPassword, verifyPassword } from './hashing.mjs';

describe('Password hashing', () => {
  it('Does hashPassword return the password hashed', async () => {
    const myPassword = 'SecurePassword';
    const myHashedPassword = await hashPassword(myPassword);
    expect(myHashedPassword).toEqual(
      '$argon2id$v=19$m=65536,t=3,p=4$rEOt299VQqRc/HrzhA52iw$/kqqECzgt+VUGBUAqRf5Vxj352AI4ggbzoZPUetDrZo',
    );
  });
});

describe('Password verify', () => {
  it('Does verifyPassword recognize the hashed password', async () => {
    const myPassword = 'foobar';
    const myHashedPassword = await hashPassword(myPassword);
    expect(verifyPassword(myHashedPassword, myPassword)).toEqual(true);
  });
});
