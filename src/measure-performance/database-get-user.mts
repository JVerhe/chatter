import { performance } from 'perf_hooks';
import { Database } from '../database/database.mjs';
import { unlink, existsSync } from 'fs';
import { EntityUser } from '../database/entity-user.mjs';
import { writeToNewFile } from '../file-tools/write-file.mjs';
// Script to measure the average time to look up a user in function of the number of users in total in database

const numberOfIterations = 100; // Amount of times it'll try the same load so we can calculate average (in case of rare outliers)
const n = 2000; // Maximum amount of users.
const output: [number, number][] = new Array<[number, number]>();
const filePath = './assets/measuredatabase/database-get-user.cbor';

for (let numberOfUsers = 10; numberOfUsers <= n; numberOfUsers++) {
  console.log(numberOfUsers);
  let value = 0; // The value which we will store;
  if (existsSync(filePath)) {
    unlink(filePath, (err) => {
      // Delete the database of the previous iteration
      if (err) {
        console.error('Error deleting the file:', err);
      }
    });
  }

  const db = new Database(filePath); // We make a new database

  for (let j = 0; j < numberOfUsers; j++) {
    // Adding i users to the database
    EntityUser.addUser(
      db,
      BigInt(j),
      'user' + j + '@gmail.com',
      'user' + j,
      new Date('April 16, 2024 17:03:00'),
      new Uint8Array(),
      new Uint8Array(),
      new Date('April 16, 2034 17:03:00'),
      false,
      new Uint8Array(),
    );
  }
  await db.commit();

  const userIDs = EntityUser.getAllUserIDs(db);
  for (let iteration = 0; iteration < numberOfIterations; iteration++) {
    let currValue = 0;

    for (const userID of userIDs) {
      const startTime = performance.now();
      EntityUser.getUsername(db, userID);
      const finishTime = performance.now();
      currValue += finishTime - startTime;
    }
    currValue = currValue / numberOfUsers; // Gemiddelde tijd over alle gebruikers in deze iteratie
    value += currValue;
  }
  value = value / numberOfIterations; // We behouden nu de gemiddelde tijd over alle iteraties
  output.push([numberOfUsers, value]);
}
if (existsSync('./assets/measuredatabase/get-user-times.txt')) {
  unlink('./assets/measuredatabase/get-user-times.txt', (err) => {
    // Delete the database of the previous iteration
    if (err) {
      console.error('Error deleting the file:', err);
    }
  });
}
writeToNewFile('./assets/measuredatabase/', 'get-user-times.txt', JSON.stringify(output));
