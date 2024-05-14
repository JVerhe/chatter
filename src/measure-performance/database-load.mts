import { performance } from 'perf_hooks';
import { Database } from '../database/database.mjs';
import { unlink, existsSync, writeFileSync } from 'fs';
import { EntityUser } from '../database/entity-user.mjs';
import { writeToNewFile } from '../file-tools/write-file.mjs';
// Script to measure the average time to load the database in function of the number of users in total in database

const numberOfIterations = 10; // Amount of times it'll try the same load so we can calculate average (in case of rare outliers)
const n = 2000; // Maximum amount of users.
const output: [number, number][] = new Array<[number, number]>();
const filePath = './assets/measuredatabase/database-load.cbor';

for (let numberOfUsers = n; numberOfUsers >= 10; numberOfUsers--) {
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
    // Adding i users to the databases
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

  for (let iteration = 0; iteration < numberOfIterations; iteration++) {
    let startTime = performance.now();
    let succesfull = await db.load();
    let finishTime = performance.now();
    while (!succesfull) {
      console.log('There is a fail! °____°');
      startTime = performance.now(); // Als database load mislukt, proberen we opnieuw en herstarten we timers
      succesfull = await db.load();
      finishTime = performance.now();
    }
    const currValue = finishTime - startTime; // Tijd gemeten in millisecondes
    value += currValue;
  }
  value = value / numberOfIterations; // We behouden nu de gemiddelde tijd over alle iteraties
  output.push([numberOfUsers, value]);
}
if (existsSync('./assets/measuredatabase/load-times.txt')) {
  unlink('./assets/measuredatabase/load-times.txt', (err) => {
    // Delete the output of the previous iteration
    if (err) {
      console.error('Error deleting the file:', err);
    }
  });
}
writeToNewFile('./assets/measuredatabase/', 'load-times.txt', JSON.stringify(output));
