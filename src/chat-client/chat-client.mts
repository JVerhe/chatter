// @author Briek Morel, Alec Van Deuren, Kobus Michielsen
// @date 2023-11-01

import readline from 'node:readline';
import { ServerConnection } from './server-connection.mjs';
import { readFileSync } from 'node:fs';
// import {doCompressed} from '../compression/compression-use.mjs'
// import {readFile} from 'somewhere'
import { doCompression } from '../compression/compression-use.mjs';
import { fileToString } from '../file-tools/read-file.mjs';

import Debug from 'debug';
export const debug = Debug('chatter:ChatClient');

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
  const requestType = inputRequest.split(' ')[0];
  switch (requestType) {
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
    case '\\create':
      await conn.createChannel(Number(inputRequest.split(' ')[1]) || -1, String(inputRequest.split(' ')[2]) || '');
      break;
    case '\\join':
      await conn.channelJoin(Number(inputRequest.split(' ')[1]) || -1);
      break;
    case '\\leave':
      await conn.channelLeave();
      break;
    case '\\switch':
      await conn.channelSwitch(Number(inputRequest.split(' ')[1]) || -1);
      break;
    case '\\active':
      await conn.channelActive();
      break;
    case '\\alive':
      await conn.channelAlive(Number(inputRequest.split(' ')[1]) || -1);
      break;
    case '\\help':
      printHelpMessage();
      break;
    case '\\sendfile': {
      const directory = inputRequest.split(' ')[1] ?? '';
      const filename = (directory ?? '').split('/')[(directory ?? '').split('/').length - 1] ?? '';
      console.log(directory + ' - ' + filename.length);
      const filepath = directory.substring(0, directory.length - filename.length);
      /*
      let filepath = '';
      for (let i=0; i<directoryLength - filename.length; i++) {
        filepath += directory[i];
      }*/
      console.log(filepath + ' - ' + filename);
      try {
        const text = await fileToString(filepath ?? '');
        const compressed = doCompression(text);
        const bits = compressed[0];
        const bitsToNumbers: number[] = Array.from(bits, (byte) => byte);
        const bitLength = compressed[1];
        const frequencyTable = compressed[2];
        await conn.sendText(filename, bitsToNumbers, bitLength, frequencyTable);
      } catch (error) {
        console.log(error);
      }
      break;
    }
    case '\\askfile': {
      const id = Number(inputRequest.split(' ')[1]);
      await conn.askText(id);
      break;
    }
    case '\\lookup': {
      const date = inputRequest.split(' ')[1];
      if (typeof date === 'undefined') {
        console.error('You did not pass a date argument.');
      } else {
        await conn.lookupMessages(new Date(date));
      }
      break;
    }
    default:
      await conn.sendMessage(getCurChannel(), inputRequest);
  }
}

// Connect to the server
const conn = await ServerConnection.connect('ws://127.0.0.1:8080/', (notif) => {
  const authorNick = ''; // somehow lookup author nickname
  switch (notif.notification_kind) {
    case 'newMessage':
      console.log('New message from %s: %s', authorNick, notif.contents);
      break;
    case 'newFileMessage':
      console.log('File shared by %s. ID = %o', notif.author, notif.file_id);
      break;
  }
});

// DEBUG: Initial login and sendMessage call
// await conn.signUp('joe@mail', 'joeyAK', '123');
// await conn.login('joe@mail', '123');
// // await conn.signUp('joe@mail', 'jb', '123');
// // await conn.logout();
// // await conn.signUp('joe@mail', 'jb', '123');

const rl = readline.createInterface({
  input: process.stdin,
  output: process.stdout,
  prompt: '',
});

/**
 * On line event: sortRequest()
 * DEBUG: console.log()
 */

rl.on('line', (input) => {
  // void console.log(input);
  void sortRequest(input.toString());
});
