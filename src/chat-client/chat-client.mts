// @author Briek Morel, Alec Van Deuren, Kobus Michielsen, Thomas Borry, Jens Verherstraeten, Laurens Lempens
// @date 2023-12-01

import readline from 'node:readline';
import { ServerConnection, type Response } from './server-connection.mjs';
import { readFileSync } from 'node:fs';
// import {doCompressed} from '../compression/compression-use.mjs'
// import {readFile} from 'somewhere'
import { doCompression } from '../compression/compression-use.mjs';
import { fileToString } from '../file-tools/read-file.mjs';
import { writeToNewFile } from '../file-tools/write-file.mjs';
import { doDecompression } from '../compression/compression-use.mjs';
import Debug from 'debug';
import assert from 'assert';
import type { ServerResponse } from '../protocol/proto.mjs';
import { censor } from '../censor/censor.mjs';
import {
  createChannelsOverview,
  printBan,
  createParticipantsOverview,
  printJoinRequestAccepted,
  printJoinRequestRejected,
  printPersonalJoinRequestRejected,
  printMakeModerator,
  printReceivedFileMessage,
  printReceivedJoinRequest,
  printReceivedTextMessage,
  printRemoveMessages,
  printUnBan,
} from './visualization.mjs';
export const debug = Debug('chatter:ChatClient');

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
    case '\\login': {
      const username = inputRequest.split(' ')[1] || '';
      const password = inputRequest.split(' ')[2] || '';
      if (username === '') {
        console.error('> Please enter an email');
        break;
      }
      const resp = await conn.login(inputRequest.split(' ')[1] || '', inputRequest.split(' ')[2] || '');
      if (resp.status === 'success') {
        console.log('> Logged in successfully');
      } else if (resp.status === 'failed') {
        if (resp.pretty_error === 'Already logged in.') {
          console.error('> Already logged in.');
        } else if (resp.pretty_error === 'Unknown email') {
          console.error('> Unknown email');
        } else if (password === '') {
          console.error('> Please enter a password');
        } else if (resp.pretty_error === 'Invalid password') {
          console.error('> Invalid password');
        } else {
          console.error('> Login failed');
        }
      }
      break;
    }
    case '\\logout': {
      const resp = await conn.logout();
      if (resp.status === 'success') {
        console.log('> Logged out successfully');
      } else {
        console.error('> Logout failed');
      }
      break;
    }
    case '\\signup': {
      const email = inputRequest.split(' ')[1] || '';
      const nickname = inputRequest.split(' ')[2] || '';
      const password = inputRequest.split(' ')[3] || '';
      if (email === '') {
        console.error('> Give a valid email.');
      } else if (!email.includes('@')) {
        console.error('> This is not a valid email.');
      } else if (nickname === '') {
        console.error('> Give a valid nickname.');
      } else if (password === '') {
        console.error('> Give a password.');
      } else {
        const resp = await conn.signUp(email, nickname, password);
        if (resp.status === 'success') {
          console.log('> Signed up successfully');
        } else {
          console.error('> Signup failed');
        }
      }
      break;
    }
    case '\\deleteuser': {
      const resp = await conn.deleteUser();
      if (resp.status === 'success') {
        console.log('> Account deleted');
      } else {
        console.error('> Failed to delete account');
      }
      break;
    }
    case '\\create': {
      const channel_id = Number(inputRequest.split(' ')[1]) || -1;
      const channel_name = String(inputRequest.split(' ')[2]) || '';
      const resp = await conn.createChannel(channel_id, channel_name);
      if (resp.status === 'success') {
        console.log('> Created channel');
      } else {
        console.error('> Failed to create channel');
      }
      break;
    }
    case '\\joinRequest': {
      const resp = await conn.channelJoinRequest(Number(inputRequest.split(' ')[1]) || -1);
      if (resp.status === 'success') {
        console.log('> Sent join request');
      } else {
        console.error('> Failed to send join request');
      }
      break;
    }
    case '\\acceptRequest': {
      const channel_id = Number(inputRequest.split(' ')[1]) || -1;
      const joiningEmail = String(inputRequest.split(' ')[2]) || '';
      const resp = await conn.channelJoin(channel_id, joiningEmail);
      if (resp.status === 'success') {
        console.log('> Accepted join request');
      } else {
        console.error('> Failed to accept join request');
      }
      break;
    }
    case '\\rejectRequest': {
      const channel_id = Number(inputRequest.split(' ')[1]) || -1;
      const joiningEmail = String(inputRequest.split(' ')[2]) || '';
      const resp = await conn.channelRejectRequest(channel_id, joiningEmail);
      if (resp.status === 'success') {
        console.log('> Rejected join request');
      } else {
        console.error('> Failed to reject join request');
      }
      break;
    }
    case '\\leave': {
      const resp = await conn.channelLeave();
      if (resp.status === 'success') {
        console.log('> Left channel');
      } else {
        console.error('> Failed to leave channel');
      }
      break;
    }
    case '\\switch': {
      const resp = await conn.channelSwitch(Number(inputRequest.split(' ')[1]) || -1);
      if (resp.status === 'success') {
        console.log('> Switched channel');
      } else {
        console.error('> Failed to switch channels');
      }
      break;
    }
    case '\\active': {
      const resp = await conn.channelActive();
      if (resp.status === 'success') {
        console.log(
          '> You are currently in channel %i with name "%i"' /* TODO: switch all this active channel stuff to client side */,
        );
      } else {
        console.error('> Login failed');
      }
      break;
    }
    case '\\alive': {
      const resp = await conn.channelAlive(Number(inputRequest.split(' ')[1]) || -1);
      if (resp.status === 'success') {
        console.log('> Channel is alive');
      } else {
        console.error('> Failed to check liveness of channel');
      }
      break;
    }
    case '\\help': {
      printHelpMessage();
      break;
    }
    case '\\showParticipants': {
      const resp = await conn.showParticipants(Number(inputRequest.split(' ')[1]) || -1);
      if (resp.status === 'success') {
        // const names = resp.response.members.map((item) => item.username);
        // TODO
        // const
      } else {
        console.error('> Failed to fetch channel member list.');
      }
      // sortResponse(resp);
      break;
    }

    case '\\lookup': {
      const datum = inputRequest.split(' ')[1];
      if (typeof datum === 'undefined') {
        console.error('> You did not pass a date argument.');
      } else {
        const date = new Date(datum);
        if (isNaN(date.getTime())) {
          console.error('> You did not pass a valid date argument');
        } else {
          const messages = await conn.lookupMessages(date);
          if (messages.status !== 'success') {
            console.log('> Message lookup failed.');
            break;
          }
          console.log('> Here are the messages you were looking for:');
          for (const msg of messages.response) {
            switch (msg.message_type) {
              case 'TextMessage':
                console.log(
                  'Message from %s at %o: %s',
                  msg.senderNick,
                  new Date(msg.sendAtUtcTimestamp).toString(),
                  msg.text,
                );
                break;
              case 'FileMessage':
                console.log(
                  'File from %s at %o with id: %s',
                  msg.senderNick,
                  new Date(msg.sendAtUtcTimestamp).toString(),
                  msg.id,
                );
                break;
            }
          }
        }
      }
      break;
    }
    case '\\sendfile': {
      const filepath = inputRequest.split(' ')[1] ?? '';
      const filename = (filepath ?? '').split('/')[(filepath ?? '').split('/').length - 1] ?? '';
      try {
        const text = await fileToString(filepath ?? '');
        const compressed = doCompression(text);
        const bits = compressed[0];
        const bitsToNumbers: number[] = Array.from(bits, (byte) => byte);
        const bitLength = compressed[1];
        const frequencyTable = compressed[2];
        const resp = await conn.sendText(filename, bitsToNumbers, bitLength, frequencyTable);
        if (resp.status === 'success') {
          console.log('> Sent file');
        } else {
          console.error('> Failed to send file');
        }
      } catch (error) {
        console.log('> Something went wrong, try checking if your filepath is correct.');
      }
      break;
    }
    case '\\askfile': {
      const id = Number(inputRequest.split(' ')[1]);
      const resp = await conn.askText(id);
      if (resp.status === 'success') {
        // TODO
        // console.log('> Logged in successfully');
      } else {
        console.error('> Failed to lookup file');
      }
      break;
    }
    case '\\makemoderator': {
      const id = Number(inputRequest.split(' ')[1]);
      if (Number.isNaN(id)) {
        console.log('invalid channel ID');
        break;
      }
      const email = String(inputRequest.split(' ')[2]);
      const res = await conn.makeModerator(id, email);
      if (res.status === 'success') {
        console.log('> %s is now a moderator.', email);
      } else {
        console.log('> Failed to make %s a moderator.');
      }
      break;
    }
    case '\\ban': {
      const id = Number(inputRequest.split(' ')[1]);
      if (Number.isNaN(id)) {
        console.log('invalid channel ID');
        break;
      }
      const email = String(inputRequest.split(' ')[2]);
      const res = await conn.banUser(id, email);
      if (res.status === 'success') {
        console.log('> Banned user.');
      } else {
        console.error('> Failed to ban user.');
      }
      break;
    }
    case '\\unban': {
      const id = Number(inputRequest.split(' ')[1]);
      if (Number.isNaN(id)) {
        console.log('invalid channel ID');
        break;
      }
      const email = String(inputRequest.split(' ')[2]);
      const res = await conn.unBanUser(id, email);
      if (res.status === 'success') {
        console.log('> Unbanned user.');
      } else {
        console.error('> Failed to unban user.');
      }
      break;
    }
    case '\\removemessages': {
      const id = Number(inputRequest.split(' ')[1]);
      if (Number.isNaN(id)) {
        console.log('invalid channel ID');
        break;
      }
      const email = String(inputRequest.split(' ')[2]);
      const resp = await conn.removeMessages(id, email);
      if (resp.status === 'success') {
        console.log('> Removed messages');
      } else {
        console.error('> Failed to remove messages');
      }
      break;
    }
    default: {
      const resp = await conn.sendMessage(censor(inputRequest));
      if (resp.status !== 'success') {
        console.error('Failed to send message.');
      }
      break;
    }
  }
}

// At Start; Check if the User had given an URL, else connect to Localhost
// Extra arguments are returned in process.argv, staring from index 2
let serverURL = 'wss://127.0.0.1:8080/';
if (process.argv.length > 2) {
  serverURL = process.argv[2]!;
  console.log(`Connecting to ${serverURL}`);
} else {
  console.log(`Connecting to LocalHost ${serverURL}`);
}

// Connect to the server

const conn = await ServerConnection.connect(serverURL, (notif) => {
  const prompt = saveCommandLine();
  switch (notif.notification_kind) {
    case 'newMessage':
      // New message
      printReceivedTextMessage(notif.channel_name, notif.channel_id, notif.channel_index, notif.author, notif.contents); // Write message
      restoreUserPrompt(prompt);
      break;
    case 'newFileMessage':
      printReceivedFileMessage(notif.channel_name, notif.channel_id, notif.channel_index, notif.author, notif.file_id);
      restoreUserPrompt(prompt);
      break;
    case 'newJoinRequest':
      printReceivedJoinRequest(notif.channel_name, notif.channel_id, notif.channel_index, notif.joiningEmail);
      restoreUserPrompt(prompt);
      break;
    case 'newJoinRequestAccepted':
      printJoinRequestAccepted(
        notif.channel_name,
        notif.channel_id,
        notif.channel_index,
        notif.joiningEmail,
        notif.acceptingName,
      );
      restoreUserPrompt(prompt);
      break;
    case 'newJoinRequestRejected':
      printJoinRequestRejected(
        notif.channel_name,
        notif.channel_id,
        notif.channel_index,
        notif.joiningEmail,
        notif.rejectingName,
      );
      restoreUserPrompt(prompt);
      break;
    case 'newPersonalJoinRequestRejected':
      printPersonalJoinRequestRejected(notif.channel_name, notif.channel_id, notif.joiningEmail, notif.rejectingName);
      restoreUserPrompt(prompt);
      break;
    case 'newModerator':
      printMakeModerator(notif.channel_name, notif.channel_id, notif.channel_index, notif.new_moderator, notif.author);
      restoreUserPrompt(prompt);
      break;
    case 'newBan':
      printBan(notif.channel_name, notif.channel_id, notif.channel_index, notif.banned, notif.author);
      restoreUserPrompt(prompt);
      break;
    case 'newUnban':
      printUnBan(notif.channel_name, notif.channel_id, notif.channel_index, notif.unbanned, notif.author);
      restoreUserPrompt(prompt);
      break;
    case 'newRemoveMessages':
      printRemoveMessages(notif.channel_name, notif.channel_id, notif.channel_index, notif.removed, notif.author);
      restoreUserPrompt(prompt);
      break;
  }
});

console.log('> Type \\help for a List of Commands');
const rl = readline.createInterface({
  input: process.stdin,
  output: process.stdout,
  prompt: '',
});

/**
 * Returns the user's current prompt and prepares the command line to print an incoming message
 */
function saveCommandLine(): string {
  rl.pause();
  const currPrompt = rl.line;
  readline.clearLine(process.stdout, 0);
  readline.moveCursor(process.stdout, -currPrompt.length, 0);
  return currPrompt;
}

/**
 * Writes the user prompt back to the command line
 */
function restoreUserPrompt(userPrompt: string): void {
  process.stdout.write(userPrompt);
  rl.resume();
}

/**
 * On line event: sortRequest()
 * DEBUG: console.log()
 */
rl.on('line', (input) => {
  void sortRequest(input.toString());
});
