import { performance } from 'perf_hooks';
import { existsSync, unlinkSync } from 'fs';
import { writeToNewFile } from '../file-tools/write-file.mjs';
import { ServerState } from '../chat-server/serverState.mjs';
// Script to measure the average time to load the database in function of the number of users in total in database

const numberOfIterations = 5; // Amount of times it'll try the same load so we can calculate average (in case of rare outliers)
const maxMessages = 20000; // Maximum amount of messages.
const output: [number, number][] = new Array<[number, number]>();
const folderpath = 'assets/measuredatabase';
const k = 1; // Amount of messages that gets requested each time
const ss = new ServerState(folderpath); // We have to work with a ServerState here to benchmark the lookupMessages
const [senderID, channelID, queryValue] = await ss.createBenchDatabaseMessageLookup(10); // Creates Test-database to measure on
const step = 200;

for (let numberOfMessages = 20; numberOfMessages <= maxMessages; numberOfMessages += step) {
  console.log(numberOfMessages);
  let value = 0; // The value which we will store;
  // We have to add <step> messages to the database
  await ss.sendManyRandomMessagesAtOnce(senderID, channelID, step, false);
  for (let iteration = 1; iteration <= numberOfIterations; iteration++) {
    const startTime = performance.now();
    //await ss.getChannelMessages(channelID, undefined, false);
    await ss.messageLookup(channelID, k, 'around', queryValue, false);
    const finishTime = performance.now();
    const currValue = finishTime - startTime; // Tijd gemeten in millisecondes
    value += currValue;
  }
  value = value / numberOfIterations; // We behouden nu de gemiddelde tijd over alle iteraties
  output.push([numberOfMessages, value]);
}
if (existsSync('./assets/measuredatabase/lookup-times.txt')) {
  unlinkSync('./assets/measuredatabase/lookup-times.txt');
}
writeToNewFile('./assets/measuredatabase/', 'lookup-times.txt', JSON.stringify(output));
