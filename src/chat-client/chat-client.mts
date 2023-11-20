// @author Briek Morel, Alec Van Deuren, Kobus Michielsen
// @date 2023-11-01

import readline from 'node:readline';
import { ServerConnection } from './server-connection.mjs';
import { readFileSync } from 'node:fs';
// import {doCompressed} from '../compression/compression-use.mjs'
// import {readFile} from 'somewhere'
import { doCompression } from '../compression/compression-use.mjs';
import { readFile } from 'fs';
import { fileToString } from '../file-tools/read-file.mjs';

/**
 * Gets the current channel name
 *
 * @param text User input string
 */

function getCurChannel(): number {
  return 777;
}

function getUserEmail(): string {
  return 'foo@bar';
}

function printHelpMessage() {
  const message = readFileSync('src/chat-client/help.txt', 'utf-8');
  console.log(message);
}

/**
 * Sorts the input string to the equivalent server-connection function (see server-connection.mts)
 * Current inputs that can be sorted:
 * -login
 * -logout
 * -channelJoin
 * -channelLeave
 * -channelAlive
 * -sendMessage (default case)
 *
 *  TODO:
 * -channelCheck (I need to check what this function is used for)
 * -
 * -
 *
 * @param text User input string
 */
async function sortRequest(inputRequest: string) {
  const possiblerequest = inputRequest.split(' ')[0];
  switch (possiblerequest) {
    case '\\login':
      await conn.login(inputRequest.split(' ')[1] || '', inputRequest.split(' ')[2] || '');
      break;
    case '\\logout':
      await conn.logout();
      break;
    case '\\signup':
      await conn.signUp(
        inputRequest.split(' ')[1] || '',
        inputRequest.split(' ')[2] || '',
        inputRequest.split(' ')[3] || '',
      );
      break;
    case '\\deleteuser':
      await conn.deleteUser();
      break;
    case '\\join':
      await conn.channelJoin(Number(inputRequest.split(' ')[1]) || -1, 'user@email');
      break;
    case '\\leave':
      await conn.channelLeave(0, 'user@email');
      break;
    case '\\switch':
      await conn.channelSwitch(Number(inputRequest.split(' ')[1]) || -1, 'user@email');
      break;
    case '\\active':
      await conn.channelActive(Number(inputRequest.split(' ')[1]) || -1, 'user@email');
      break;
    case '\\alive':
      await conn.channelAlive(Number(inputRequest.split(' ')[1]) || -1);
      break;
    case '\\help':
      printHelpMessage();
      break;
    case '\\sendfile': {
      const filepath = inputRequest.split(' ')[1];
      const filename = (filepath ?? '').split('/')[(filepath ?? '').split('/').length - 1] ?? '';
      const text = await fileToString(filepath ?? '');
      const compressed = doCompression(text);
      const bits = compressed[0];
      const bitsToNumbers: number[] = Array.from(bits, (byte) => byte);
      const bitLength = compressed[1];
      const frequencyTable = compressed[2];
      await conn.sendText(getCurChannel(), filename, bitsToNumbers, bitLength, frequencyTable, getUserEmail());
      break;
    }
    case '\\askfile': {
      const id = Number(inputRequest.split(' ')[1]);
      await conn.askText(getCurChannel(), id, getUserEmail());
      break;
    }
    default:
      // console.log('default case');
      await conn.sendMessage(getCurChannel(), inputRequest);
  }
}

// Connect to the server
const conn = await ServerConnection.connect('ws://127.0.0.1:8080/');

// DEBUG: Initial login and sendMessage call
// await conn.login('test@test.test', 'fancy password');
// await conn.sendMessage(0, 'Hello World!');
// await conn.channelJoin(1, 'foo@bar');
// await conn.channelLeave(2, 'joe@mail');
// await conn.channelActive(3, 'joey@mail.com');
// await conn.channelAlive(4);

const rl = readline.createInterface({
  input: process.stdin,
  output: process.stdout,
});

/**
 * On line event: sortRequest()
 * DEBUG: console.log()
 */

rl.on('line', (input) => {
  // void console.log(input);
  void sortRequest(input.toString());
});
