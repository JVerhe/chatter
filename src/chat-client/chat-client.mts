// @author Briek Morel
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

/**
 * Sorts the input string to the equivalent server-connection function (see server-connection.mts)
 * Current inputs that can be sorted:
 * -login
 * -logout
 * -sendMessage (default case)
 *  TODO:
 * -
 * -
 * -
 *
 * @param text User input string
 */
async function sortRequest(inputRequest: string) {
  const possiblerequest = inputRequest.split(' ')[0];
  switch (possiblerequest) {
    case '\\logout':
      await conn.logout();
      break;
    case '\\login':
      await conn.login(inputRequest.split(' ')[1] || '', inputRequest.split(' ')[2] || '');
      break;
    default:
      console.log('default case');
      await conn.sendMessage(getCurChannel(), inputRequest);
  }
}

// Connect to the server
const conn = await ServerConnection.connect('ws://127.0.0.1:8080/');

// DEBUG: Initial login and sendMessage call
await conn.login('test@test.test', 'fancy password');
await conn.sendMessage('foobar', 'Hello World!');

const rl = readline.createInterface({
  input: process.stdin,
  output: process.stdout,
});

/**
 * On line event: sortRequest()
 * DEBUG: console.log()
 */

rl.on('line', (input) => {
  console.log('line event happened');
  void console.log(input);
  void sortRequest(input.toString());
  console.log('line event sorted');
});
