// @author Briek Morel, Alec Van Deuren, Kobus Michielsen
// @date 2023-11-01

import readline from 'node:readline';
import { ServerConnection } from './server-connection.mjs';

/**
 * Gets the current channel name
 *
 * @param text User input string
 */

function getCurChannel(): string {
  return 'foobar';
}

function getUserEmail(): string {
  return 'foo@bar';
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
      await conn.channelJoin(inputRequest.split(' ')[1] || '', getUserEmail());
      break;
    case '\\leave':
      await conn.channelLeave('currentActiveChannel', getUserEmail());
      break;
    case '\\switch':
      await conn.channelSwitch(inputRequest.split(' ')[1] || '', getUserEmail());
      break;
    case '\\check':
      await conn.channelCheck(inputRequest.split(' ')[1] || '', getUserEmail());
      break;
    case '\\alive':
      await conn.channelAlive(inputRequest.split(' ')[1] || ' ');
      break;
    case '\\sendfile': {
      // const filepath = inputRequest.split(" ")[1];
      const huffmanMapping = new Map<string, string>();
      const encoded = '';
      // [Huffmanboom, encoded] = encode(filepath)
      await conn.sendText(getCurChannel(), huffmanMapping, encoded, 'user@email');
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
// await conn.sendMessage('foobar', 'Hello World!');
// await conn.channelJoin('some_channel', 'foo@bar');
// await conn.channelLeave('some_channel', 'joe@mail');
// await conn.channelCheck('some_channel', 'joey@mail.com');
// await conn.channelAlive('the_best_channel');

const rl = readline.createInterface({
  input: process.stdin,
  output: process.stdout,
});

/**
 * On line event: sortRequest()
 * DEBUG: console.log()
 */

rl.on('line', (input) => {
  // console.log('line event happened');
  // void console.log(input);
  void sortRequest(input.toString());
  // console.log('line event sorted');
});
