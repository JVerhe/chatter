// @author Kobus Michielsen
// @date 2023-11-06

import argon2 from 'argon2';

/**
 * Hashes the password so it can be stored in the database
 *
 * @param password the user inputted password
 * @returns a hash of the password
 */
export async function hashPassword(password: string, memoryCost = 65536): Promise<string> {
  const hashedPassword = await argon2.hash(password, { memoryCost: memoryCost });
  return hashedPassword;
}
/**
 * Looks if the user password matches the stored password
 *
 * @param password the user inputted password
 * @param hashedPassword the password stored in the database
 * @returns true if the passwords match and false if the passwords dont match
 */
export async function verifyPassword(hashedPassword: string, password: string, memoryCost = 65536): Promise<boolean> {
  const passwordMatch = await argon2.verify(hashedPassword, password, { memoryCost: memoryCost });
  return passwordMatch;
}
