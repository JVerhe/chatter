// @author Briek Morel, Alec Van Deuren, Kobus Michielsen, Thomas Borry, Jens Verherstraeten, Laurens Lempens
// @date 2023-12-01

import readline from 'node:readline';
import { ServerConnection } from './server-connection.mjs';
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
      const resp = await conn.login(inputRequest.split(' ')[1] || '', inputRequest.split(' ')[2] || '');
      sortResponse(resp);
      break;
    }
    case '\\logout': {
      const resp = await conn.logout();
      sortResponse(resp);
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
        sortResponse(resp);
      }
      break;
    }
    case '\\deleteuser': {
      const resp = await conn.deleteUser();
      sortResponse(resp);
      break;
    }
    case '\\create': {
      const channel_id = Number(inputRequest.split(' ')[1]) || -1;
      const channel_name = String(inputRequest.split(' ')[2]) || '';
      const resp = await conn.createChannel(channel_id, channel_name);
      sortResponse(resp);
      break;
    }
    case '\\joinRequest': {
      const resp = await conn.channelJoinRequest(Number(inputRequest.split(' ')[1]) || -1);
      sortResponse(resp);
      break;
    }
    case '\\acceptRequest': {
      const channel_id = Number(inputRequest.split(' ')[1]) || -1;
      const joiningEmail = String(inputRequest.split(' ')[2]) || '';
      const resp = await conn.channelJoin(channel_id, joiningEmail);
      sortResponse(resp);
      break;
    }
    case '\\rejectRequest': {
      const channel_id = Number(inputRequest.split(' ')[1]) || -1;
      const joiningEmail = String(inputRequest.split(' ')[2]) || '';
      const resp = await conn.channelRejectRequest(channel_id, joiningEmail);
      sortResponse(resp);
      break;
    }
    case '\\leave': {
      const resp = await conn.channelLeave();
      sortResponse(resp);
      break;
    }
    case '\\switch': {
      const resp = await conn.channelSwitch(Number(inputRequest.split(' ')[1]) || -1);
      sortResponse(resp);
      break;
    }
    case '\\active': {
      const resp = await conn.channelActive();
      sortResponse(resp);
      break;
    }
    case '\\alive': {
      const resp = await conn.channelAlive(Number(inputRequest.split(' ')[1]) || -1);
      sortResponse(resp);
      break;
    }
    case '\\help': {
      printHelpMessage();
      break;
    }
    case '\\showParticipants': {
      const resp = await conn.showParticipants(Number(inputRequest.split(' ')[1]) || -1);
      sortResponse(resp);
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
          console.log('> Here are the messages you were looking for:');
          for (const msg of messages.messages) {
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
        sortResponse(resp);
      } catch (error) {
        console.log('> Something went wrong, try checking if your filepath is correct.');
      }
      break;
    }
    case '\\askfile': {
      const id = Number(inputRequest.split(' ')[1]);
      const resp = await conn.askText(id);
      sortResponse(resp);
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
      sortResponse(res);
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
      sortResponse(res);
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
      sortResponse(res);
      break;
    }
    case '\\removemessages': {
      const id = Number(inputRequest.split(' ')[1]);
      if (Number.isNaN(id)) {
        console.log('invalid channel ID');
        break;
      }
      const email = String(inputRequest.split(' ')[2]);
      const res = await conn.removeMessages(id, email);
      sortResponse(res);
      break;
    }
    default: {
      const resp = await conn.sendMessage(censor(inputRequest));
      sortResponse(resp);
      break;
    }
  }
}

function sortResponse(resp: ServerResponse): void {
  switch (resp.result_code) {
    case 'login required': {
      console.log('> Login required.');
      break;
    }
    case 'already logged in': {
      console.log('> Already logged in.');
      break;
    }
    case 'email already registered': {
      console.log('> This email is already in use.');
      break;
    }
    case 'unknown_user': {
      console.log('> User does not exist.');
      break;
    }
    case 'invalid_password': {
      console.log('> Incorrect password.');
      break;
    }
    case 'users do not match': {
      console.log('> Users do not match.');
      break;
    }
    case 'invalid_channel_name': {
      console.log('> Give a channel name.');
      break;
    }
    case 'already moderator': {
      console.log('> user is already a moderator');
      break;
    }
    case 'banned from this channel': {
      console.log('> You are banned from this channel');
      break;
    }
    case 'notInChannel': {
      console.log('> You are currently not in a channel.');
      break;
    }
    case 'unban_succes': {
      console.log('> User was unbanned from the channel.');
      break;
    }
    case 'removed_messages_from_user_in_channel_succes': {
      console.log('> The messages of this user have been removed successfully.');
      break;
    }
    case 'other_moderator': {
      console.log('> This user is already a moderator.');
      break;
    }
    case 'messages_from_other_moderator': {
      console.log('> You cannot remove messages from another moderator.');
      break;
    }

    case 'invalid action': {
      console.log('>invalid action');
      break;
    }
    case 'invalid_channel_id': {
      if (resp.result === 'channel<0') {
        console.log('> Channels have an ID greater than 0.');
        break;
      } else if (resp.result === 'ExistingChannel') {
        console.log('> ChannelID already corresponds to an existing channel.');
        break;
      } else if (resp.result === 'nonExistingChannel') {
        console.log('> This channel does not exist.');
        break;
      } else if (resp.result === 'notJoined') {
        console.log('> You have not joined this channel yet.');
        break;
      } else if (resp.result === 'alreadyInChannel') {
        console.log('> User already joined this channel.');
        break;
      } else if (resp.result === 'notInChannel') {
        console.log('> You are currently not in a channel.');
        break;
      } else if (resp.result === 'noActiveChannel') {
        console.log('> You do not have an active channel.');
        break;
      } else {
        console.log('> Request failed.');
        break;
      }
    }
    case 'success': {
      // send message
      break;
    }
    case 'accept_success': {
      console.log('> Request accepted.');
      break;
    }
    case 'invalid_joining_email': {
      console.log('> This email has not sent a join request in this channel.');
      break;
    }
    case 'already_in_channel': {
      console.log('> You already joined the channel.');
      break;
    }
    case 'already_in_joinRequests': {
      console.log('> You already sent a join request.');
      break;
    }
    case 'signup_success': {
      assert(typeof resp.result === 'string');
      console.log(`> Successfully signed up, welcome ${resp.result}!`);
      break;
    }
    case 'login_success': {
      const returnvalues = resp.result;
      assert(Array.isArray(returnvalues) && returnvalues.length === 3);
      assert(Array.isArray(returnvalues[0]));
      assert(Array.isArray(returnvalues[1]));
      assert(typeof returnvalues[2] === 'string');
      const [channels, numberOfMessages, username] = returnvalues as [string[], number[], string];
      console.log(`> Successfully logged in, hello ${username}!`);
      createChannelsOverview(channels, numberOfMessages);
      break;
    }
    case 'logout_success': {
      console.log('> Successfully logged out.');
      break;
    }
    case 'showChannelMembers_success': {
      const returnvalues = resp.result;
      assert(Array.isArray(returnvalues) && returnvalues.length === 3);
      assert(Array.isArray(returnvalues[0]));
      assert(Array.isArray(returnvalues[1]));
      assert(Array.isArray(returnvalues[2]));
      const [emails, names, moderators] = returnvalues as [string[], string[], string[]];
      createParticipantsOverview(emails, names, moderators);
      break;
    }
    case 'delete_success': {
      console.log('> Successfully deleted this account.');
      break;
    }
    case 'create_success': {
      const returnvalues = resp.result;
      assert(Array.isArray(returnvalues) && returnvalues.length === 3);
      assert(Array.isArray(returnvalues[0]));
      assert(Array.isArray(returnvalues[1]));
      assert(typeof returnvalues[2] === 'number');
      const [channels, numberOfMessages, channelID] = returnvalues as [string[], number[], number];
      console.log(`> Created and joined a new channel with channelID ${channelID}.`);
      createChannelsOverview(channels, numberOfMessages);
      break;
    }
    case 'join_request_success': {
      const channelID = resp.result;
      assert(typeof channelID === 'number');
      console.log(`> Join request sent for the channel with channelID ${channelID}.`);
      break;
    }
    case 'join_success': {
      const returnvalues = resp.result;
      assert(Array.isArray(returnvalues) && returnvalues.length === 3);
      assert(Array.isArray(returnvalues[0]));
      assert(Array.isArray(returnvalues[1]));
      assert(typeof returnvalues[2] === 'number');
      const [channels, numberOfMessages, channelID] = returnvalues as [string[], number[], number];
      console.log(`> Joined the channel with channelID ${channelID}.`);
      createChannelsOverview(channels, numberOfMessages);
      break;
    }
    case 'reject_success': {
      console.log('> Request succesfully rejected.');
      break;
    }
    case 'leave_success': {
      const returnvalues = resp.result;
      assert(Array.isArray(returnvalues) && returnvalues.length === 2);
      assert(Array.isArray(returnvalues[0]));
      assert(Array.isArray(returnvalues[1]));
      const [channels, numberOfMessages] = returnvalues as [string[], number[]];
      console.log('> Successfully left this channel.');
      createChannelsOverview(channels, numberOfMessages);
      break;
    }
    case 'switch_success': {
      assert(typeof resp.result === 'number');
      console.log(`> Switched to channel ${resp.result}.`);
      break;
    }
    case 'active_success': {
      if (typeof resp.result === 'number') {
        console.log(`> User is currently active in channel ${resp.result}.`);
        break;
      } else {
        console.log('> User is currently not active in a channel.');
        break;
      }
    }
    case 'alive_success': {
      if (resp.result === true) {
        console.log('> This channel is still alive.');
        break;
      } else {
        console.log('> There is no channel with this channelID.');
        break;
      }
    }
    case 'lookup_success': {
      console.log(resp.result);
      break;
    }
    case 'ban_success': {
      console.log('> User banned from the channel.');
      break;
    }
    case 'join_failed_because_banned': {
      console.log('> You cannot join because you were banned from this channel.');
      break;
    }
    case 'cannot_ban_other_moderator': {
      console.log('> You cannot ban another moderator.');
      break;
    }
    case 'not_banned': {
      console.log('> This user is not banned from the channel.');
      break;
    }
    case 'made_moderator_success': {
      console.log('> User was made moderator of the channel.');
      break;
    }
    case 'moderator_required': {
      console.log('> Only moderators are able to do this.');
      break;
    }
    case 'sendfile_succes': {
      assert(typeof resp.result === 'number');
      console.log(`> Successfully sent your file. It can now be requested with ID ${resp.result}.`);
      break;
    }
    case 'sendfile_fail': {
      console.log('> Failed to send your file.');
      break;
    }
    case 'askfile_succes': {
      // resp.result is of type [Uint8Array, number, [string, number][], string]
      // I have to do this weird if statement or typescript gives weird errors about possibly not having an iterator
      if (Array.isArray(resp.result) && resp.result.length === 4) {
        const [bytestream, bitstreamlength, frequencytable, filename] = resp.result as [
          Uint8Array,
          number,
          [string, number][],
          string,
        ];
        let text: string = '';
        try {
          text = doDecompression(bytestream, bitstreamlength, frequencytable)[0];
        } catch (err) {
          console.log(err);
        }

        writeToNewFile('assets/txtfiles/DEMO/', String(filename).substring(0, String(filename).length - 4), text); // De .txt eraf kappen
        console.log(`> Succesfully retrieved your file. It is saved in the directory assets/txtfiles/DEMO/.`);
      }
      break;
    }
    case 'askfile_fail': {
      if (resp.result === 'non-existent') {
        console.log('> There is no file with this ID.');
        break;
      } else if (resp.result === 'no permission') {
        console.log("> You don't have the authority to download this file");
        break;
      } else {
        console.log('> Request failed');
        break;
      }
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
  switch (notif.notification_kind) {
    case 'newMessage':
      // New message
      rl.write(null, { ctrl: true, name: 'u' }); // Deletes all characters on the line
      printReceivedTextMessage(notif.channel_name, notif.channel_id, notif.channel_index, notif.author, notif.contents); // Write message
      rl.write(currentPrompt); // Rewrite all characters to the line
      break;
    case 'newFileMessage':
      rl.write(null, { ctrl: true, name: 'u' });
      printReceivedFileMessage(notif.channel_name, notif.channel_id, notif.channel_index, notif.author, notif.file_id);
      rl.write(currentPrompt);
      break;
    case 'newJoinRequest':
      rl.write(null, { ctrl: true, name: 'u' });
      printReceivedJoinRequest(notif.channel_name, notif.channel_id, notif.channel_index, notif.joiningEmail);
      rl.write(currentPrompt);
      break;
    case 'newJoinRequestAccepted':
      rl.write(null, { ctrl: true, name: 'u' });
      printJoinRequestAccepted(
        notif.channel_name,
        notif.channel_id,
        notif.channel_index,
        notif.joiningEmail,
        notif.acceptingName,
      );
      rl.write(currentPrompt);
      break;
    case 'newJoinRequestRejected':
      printJoinRequestRejected(
        notif.channel_name,
        notif.channel_id,
        notif.channel_index,
        notif.joiningEmail,
        notif.rejectingName,
      );
      break;
    case 'newPersonalJoinRequestRejected':
      printPersonalJoinRequestRejected(notif.channel_name, notif.channel_id, notif.joiningEmail, notif.rejectingName);
      break;
    case 'newModerator':
      rl.write(null, { ctrl: true, name: 'u' });
      printMakeModerator(notif.channel_name, notif.channel_id, notif.channel_index, notif.new_moderator, notif.author);
      rl.write(currentPrompt);
      break;
    case 'newBan':
      rl.write(null, { ctrl: true, name: 'u' });
      printBan(notif.channel_name, notif.channel_id, notif.channel_index, notif.banned, notif.author);
      rl.write(currentPrompt);
      break;
    case 'newUnban':
      rl.write(null, { ctrl: true, name: 'u' });
      printUnBan(notif.channel_name, notif.channel_id, notif.channel_index, notif.unbanned, notif.author);
      rl.write(currentPrompt);
      break;
    case 'newRemoveMessages':
      rl.write(null, { ctrl: true, name: 'u' });
      printRemoveMessages(notif.channel_name, notif.channel_id, notif.channel_index, notif.removed, notif.author);
      rl.write(currentPrompt);
      break;
  }
});

// DEBUG: Initial login and sendMessage call
// await conn.signUp('joe@mail', 'joeyAK', '123');
// await conn.login('joe@mail', '123');
// // await conn.signUp('joe@mail', 'jb', '123');
// // await conn.logout();
// // await conn.signUp('joe@mail', 'jb', '123');

console.log('> Type \\help for a List of Commands');
const rl = readline.createInterface({
  input: process.stdin,
  output: process.stdout,
  prompt: '',
});

/**
 * On line event: sortRequest()
 * DEBUG: console.log()
 */

readline.emitKeypressEvents(process.stdin);

if (process.stdin.setRawMode !== null) {
  process.stdin.setRawMode(true);
}

let currentPrompt = '';

process.stdin.on('keypress', (str, key) => {
  // eslint-disable-next-line @typescript-eslint/no-unsafe-member-access
  if (key.name === 'backspace') {
    currentPrompt = currentPrompt.substring(0, currentPrompt.length - 1);
  }

  // eslint-disable-next-line @typescript-eslint/no-unsafe-member-access
  else if (key.name === 'return') {
    currentPrompt = '';
  } else {
    // eslint-disable-next-line @typescript-eslint/no-unsafe-argument
    currentPrompt += str;
  }
  // console.log(currentPrompt);
});

rl.on('line', (input) => {
  // void console.log(input);
  void sortRequest(input.toString());
});
