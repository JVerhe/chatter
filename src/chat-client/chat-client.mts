// @author Briek Morel, Alec Van Deuren, Kobus Michielsen, Thomas Borry, Jens Verherstraeten, Laurens Lempens
// @date 2023-12-01

import readline from 'node:readline';
import { ServerConnection } from './server-connection.mjs';
import { readFileSync } from 'node:fs';
// import {doCompressed} from '../compression/compression-use.mjs'
// import {readFile} from 'somewhere'
import { doCompression, doDecompression } from '../compression/Huffcompression-use.mjs';
import { fileToString } from '../file-tools/read-file.mjs';
import Debug from 'debug';
import {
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
  createChannelsOverview,
  printPersonalBan,
  printPersonalUnBan,
  printActiveChannel,
} from '../ui-tools/visualization.mjs';
import { findClosestCommand, startTabCompletion } from '../ui-tools/tab-completion.mjs';
import { basename } from 'node:path';
import type { Snowflake } from '../protocol/common.mjs';
import type { ChannelIdentifier } from '../protocol/proto.mjs';
import { writeToNewFile } from '../file-tools/write-file.mjs';
import { setUpLoadingBar } from '../compression/loading-bar.mjs';
import { error } from 'node:console';
import { readFile } from 'node:fs/promises';
export const debug = Debug('chatter:ChatClient');

const mutedChannels: Set<bigint> = new Set<bigint>();
const mutedUsers: Set<number> = new Set<number>();

async function printHelpMessage(command: string) {
  if (command === 'undefined' || command === '') {
    const message = readFileSync('src/chat-client/help.txt', 'utf-8');
    console.log(message);
  } else {
    try {
      console.log(await readFile('src/chat-client/help-commands/' + command + '.txt', 'utf-8'));
    } catch (err) {
      console.error('> %s is not a known command', command);
    }
  }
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
 *
 * @param text User input string (from the Terminal)
 */
async function sortRequest(inputRequest: string) {
  try {
    // Split the User Input into Arguments
    // Remove the Arguments that are empty or only whitespace
    const user_input: string[] = inputRequest.split(' ').filter((arg) => arg.replaceAll(/(\s)/g, '') !== '');
    const requestType = user_input[0] || '';
    // Execute the correct function based on the first argument
    switch (requestType.toLowerCase()) {
      case '/login': {
        if (user_input.length !== 3) {
          if (user_input.length === 2) {
            console.error('> Login failed. Please enter a password');
          } else {
            console.error('> Login failed. Please provide an email and your password');
          }
          break;
        }
        const email = user_input[1]!;
        const pass = user_input[2]!;
        const resp = await conn.login(email, pass);
        if (resp.status === 'success') {
          console.log('> Logged in successfully');
        } else if (resp.status === 'failed') {
          if (resp.pretty_error === 'Already logged in') {
            console.error('> Login failed. You are already logged in. Use the /logout command to log out');
          } else if (resp.pretty_error === 'Unknown email') {
            console.error('> Login failed. Unknown email');
          } else if (resp.pretty_error === 'Invalid password') {
            console.error('> Login failed. Invalid password');
          } else {
            console.error('> Login failed');
          }
        }
        break;
      }

      case '/logout': {
        const resp = await conn.logout();
        if (resp.status === 'success') {
          console.log('> Logged out successfully');
        } else {
          console.error('> Logout failed');
        }
        break;
      }

      case '/signup': {
        const email = user_input[1] || '';
        const nickname = user_input[2] || '';
        const password = user_input[3] || '';

        if (user_input.length > 4) {
          console.error('> Signup failed. Please enter only an email, a nickname and a password');
        } else if (email === '') {
          console.error('> Signup failed. Give a valid email');
        } else if (!email.includes('@')) {
          console.error('> Signup failed. This is not a valid email');
        } else if (nickname === '') {
          console.error('> Signup failed. Give a valid nickname');
        } else if (password === '') {
          console.error('> Signup failed. Give a password');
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

      case '/deleteuser': {
        const resp = await conn.deleteUser();
        if (resp.status === 'success') {
          console.log('> Account deleted');
        } else {
          console.error('> Failed to delete account');
        }
        break;
      }

      case '/create': {
        if (user_input.length !== 2) {
          console.log('> Failed to create a channel. Please enter only a channel name');
        } else {
          const channel_name = user_input[1]!;
          const resp = await conn.createChannel(channel_name);
          if (resp.status === 'success') {
            console.log('> Successfully created a channel with ID %s', resp.response.channel_id.toString());
          } else {
            console.error('> Failed to create a channel');
          }
        }
        break;
      }

      case '/joinrequest': {
        // The User requests to join a Channel they are not a part of
        // Else, try for Channel Name or Channel Snowflake using ChannelIdentifier
        if (user_input.length !== 2) {
          console.error('> Failed to send a join request. Please refer to a channel.');
        } else {
          const channel_identifier = user_input[1]!;
          const resp = await conn.channelJoinRequest(channel_identifier);
          if (resp.status === 'success') {
            console.log('> Sent join request');
          } else if (resp.status === 'failed') {
            if (resp.pretty_error === 'Login required') {
              console.error('> Failed to send join request, please login first');
            } else if (resp.pretty_error === 'Invalid channel id') {
              console.error('> Failed to send join request, please use a valid channel ID');
            } else if (resp.pretty_error === 'Multiple channels selected') {
              console.error('> Failed to send join request. There are multiple channels with that name');
            } else if (resp.pretty_error === 'Already in channel') {
              console.error('> You are already in this channel');
            } else if (resp.pretty_error === 'Already sent a join request') {
              console.error('> You already sent a join request to this channel');
            } else if (resp.pretty_error === 'You are banned') {
              console.error('> Failed to send join request, you have been banned from this channel');
            } else {
              console.error('> Failed to send join request');
            }
          }
        }
        break;
      }

      case '/acceptrequest': {
        // The User wants to accept a JoinRequest from another User
        // The User supplies a UserIdentifier, and potentially a ChannelIdentifier
        if (user_input.length < 2 || user_input.length > 3) {
          console.error('> Failed to accept join request. Please supply a User and optionally, a Channel.');
        } else {
          const user_identifier: string = user_input[1]!;
          let channel_identifier: ChannelIdentifier | undefined = undefined;
          if (user_input.length === 3) {
            channel_identifier = user_input[2];
          }

          const resp = await conn.channelAcceptRequest(user_identifier, channel_identifier);
          if (resp.status === 'success') {
            console.log('> Accepted join request');
          } else if (resp.status === 'failed') {
            if (resp.pretty_error === 'Login required') {
              console.error('> Failed to accept join request, please login first');
            } else if (resp.pretty_error === 'Channel argument needed') {
              console.error(
                '> Failed to accept join request. Use this command in a channel or supply a channel identifier',
              );
            } else if (resp.pretty_error === 'Invalid channel id') {
              console.error('> Failed to accept join request, please use a valid channel ID');
            } else if (resp.pretty_error === 'Multiple channels selected') {
              console.error('> Failed to accept join request. There are multiple channels that can be selected');
            } else if (resp.pretty_error === 'Invalid email') {
              console.error('> Failed to accept join request, please use a valid user');
            } else if (resp.pretty_error === 'No join requested') {
              console.error('> Failed to accept join request. There is no join request for this user');
            } else if (resp.pretty_error === 'Multiple users selected') {
              console.error('> Failed to accept join request. There are multiple users about to be accepted');
            } else if (resp.pretty_error === 'Moderator required') {
              console.error('> Failed to accept join request. You need to be a moderator in that channel');
            } else if (resp.pretty_error === 'user already in channel') {
              console.error('> Failed to accept join request. The user is already in the channel');
            } else {
              console.error('> Failed to accept join request');
            }
          }
        }
        break;
      }

      case '/rejectrequest': {
        // The User want de reject a JoinRequest
        // See AcceptRequest
        if (user_input.length < 2 || user_input.length > 3) {
          console.error('> Failed to reject join request. Please supply a User and optionally, a Channel');
        } else {
          const user_identifier: string = user_input[1]!;
          let channel_identifier: ChannelIdentifier | undefined = undefined;
          if (user_input.length > 2) {
            channel_identifier = user_input[2];
          }

          const resp = await conn.channelRejectRequest(user_identifier, channel_identifier);
          if (resp.status === 'success') {
            console.log('> Rejected join request');
          } else if (resp.status === 'failed') {
            if (resp.pretty_error === 'Login required') {
              console.error('> Failed to reject join request, please login first');
            } else if (resp.pretty_error === 'Channel argument needed') {
              console.error(
                '> Failed to reject join request. Use this command in a channel or supply a channel identifier',
              );
            } else if (resp.pretty_error === 'Invalid channel id') {
              console.error('> Failed to reject join request, please use a valid channel ID');
            } else if (resp.pretty_error === 'Multiple channels selected') {
              console.error('> Failed to reject join request. There are multiple channels that can be selected');
            } else if (resp.pretty_error === 'Invalid email') {
              console.error('> Failed to reject join request, please use a valid email');
            } else if (resp.pretty_error === 'No join requested') {
              console.error('> Failed to reject join request. There is no join request for this user');
            } else if (resp.pretty_error === 'Multiple users selected') {
              console.error('> Failed to reject join request. There are multiple users about to be rejected');
            } else if (resp.pretty_error === 'Moderator required') {
              console.error('> Failed to reject join request. You need to be a moderator in that channel');
            } else if (resp.pretty_error === 'user already in channel') {
              console.error('> Failed to reject join request. The user is already in the channel');
            } else {
              console.error('> Failed to reject join request');
            }
          }
        }
        break;
      }

      case '/leave': {
        if (user_input.length !== 1) {
          console.error(
            '> Failed to leave channel. You can only leave the active channel, thus no extra arguments are allowed.',
          );
        } else {
          const resp = await conn.channelLeave();
          if (resp.status === 'success') {
            console.log('> Left channel successfully');
          } else if (resp.status === 'failed') {
            if (resp.pretty_error === 'Login required') {
              console.error('> Failed to leave channel, please login first');
            } else {
              console.error('> Failed to leave channel');
            }
          }
        }
        break;
      }

      case '/switch': {
        // The User requests to change to the requested Channel
        // Try for Channel Name or Channel Snowflake using ChannelIdentifier
        if (user_input.length !== 2) {
          console.error('> Failed to switch channels. Please refer to a channel');
        } else {
          const channel_identifier = user_input[1]!;
          const resp = await conn.channelSwitch(channel_identifier);
          if (resp.status === 'success') {
            console.log('> Switched channel');
          } else if (resp.status === 'failed') {
            if (resp.pretty_error === 'Login required') {
              console.error('> Failed to switch channels. Please /login or /signup first');
            } else if (resp.pretty_error === 'Invalid channel id') {
              console.error('> Failed to switch channels. This channel does not exist');
            } else if (resp.pretty_error === 'You are banned from this channel') {
              console.error('> Failed to switch channels. You are banned from this channel');
            } else if (resp.pretty_error === 'You are not in this channel') {
              console.error('> Failed to switch channels. You have not joined this channel');
            } else if (resp.pretty_error === 'Multiple channels selected') {
              console.error('> Failed to switch channels. There are multiple channels with that identifier');
            } else if (resp.pretty_error === 'Already in channel') {
              console.error('> Failed to switch channels. You are already in this channel');
            } else {
              console.error('> Failed to switch channels');
            }
          }
        }
        break;
      }

      case '/active': {
        const resp = await conn.channelActive();
        if (resp.status === 'success') {
          if (resp.response === null) {
            console.log('> You are currently not active in a channel. Use the /switch command to enter a channel');
          } else {
            printActiveChannel(resp.response[1], resp.response[0]);
          }
        } else if (resp.status === 'failed') {
          if (resp.pretty_error === 'Login required') {
            console.error('> Failed to get active channel. Please /login or /signup first');
          } else {
            console.error('> Failed to get active channel');
          }
        }
        break;
      }

      case '/alive': {
        const resp = await conn.channelAlive(BigInt(inputRequest.split(' ')[1] || 0n));
        if (resp.status === 'success') {
          console.log('> Channel is alive');
        } else if (resp.status === 'failed') {
          if (resp.pretty_error === 'Login required') {
            console.error('> Failed to check liveness of channel, please login first');
          } else if (resp.pretty_error === 'Invalid channel id') {
            console.error('> Failed to check liveness of channel, please use a valid channel ID');
          } else if (resp.pretty_error === 'Channel not alive') {
            console.error('> Channel is not alive');
          } else {
            console.error('> Channel is not alive');
          }
        }
        break;
      }

      case '/help': {
        const command = String(inputRequest.split(' ')[1]) || '';
        await printHelpMessage(command);
        break;
      }

      case '/showparticipants': {
        // The User resuests to show a list of all Users in the requested Channel
        // If no Channel was supplied, assume they mean the Active Channel (argument = undefined)
        // Else, try for Channel Name or Channel Snowflake using ChannelIdentifier
        // Then, Format the Result resp
        let channel_identifier = undefined;
        if (user_input.length > 1 && !user_input[1]!.startsWith('--')) {
          channel_identifier = user_input[1];
        }
        const resp = await conn.showParticipants(channel_identifier);
        if (resp.status === 'failed') {
          if (resp.pretty_error === 'Channel argument needed') {
            console.error(
              '> Failed to fetch participants. Use this command in a channel or supply a channel identifier',
            );
          } else if (resp.pretty_error === 'Login required') {
            console.error(
              '> Failed to fetch participants. Please use the command /login or /signup to create an account',
            );
          } else if (resp.pretty_error === 'Invalid channel id') {
            console.error('> Failed to fetch participants. The given channel does not exist');
          } else if (resp.pretty_error === 'Multiple channels selected') {
            console.error('> Failed to fetch participants. There are multiple channels that can be selected');
          } else if (resp.pretty_error === 'Did not join channel') {
            console.error('> Failed to fetch participants. You are not a participant of that channel');
          }
        } else if (resp.status === 'success') {
          const data_array: Array<[string, Snowflake, boolean, boolean]> = [];
          for (const item of resp.response.members) {
            const data: [string, Snowflake, boolean, boolean] = [
              item.username,
              item.user_id,
              item.is_moderator,
              item.is_banned,
            ];
            data_array.push(data);
          }
          if (user_input.length > 1 && user_input[user_input.length - 1]!.startsWith('--')) {
            // --f Flag for Fancy display with IDs
            // --b Flag for display of Banned Users
            createParticipantsOverview(
              resp.response.channel_name,
              data_array,
              user_input[user_input.length - 1]!.includes('f'),
              user_input[user_input.length - 1]!.includes('b'),
            );
          } else {
            createParticipantsOverview(resp.response.channel_name, data_array, false, false);
          }
        } else {
          console.error('> Failed to fetch participants');
        }
        break;
      }

      case '/showchannels': {
        // The User requests their joined Channels
        // Request the Channel Info from their Channels
        // Format this Info, or if None, tell they can Join a Channel
        const resp = await conn.showChannels();
        if (resp.status !== 'success') {
          if (resp.status === 'failed' && resp.pretty_error === 'Login required') {
            console.error(
              '> Failed to fetch channels list. Please use the command /login or /signup to create an account',
            );
          } else {
            console.error('> Failed to fetch channels list');
          }
        } else {
          if (resp.response.channels.length === 0) {
            console.log(
              '> You are not currently a member of any channel. Please use the command /joinRequest or /create to join or create a channel',
            );
          } else {
            const data_array: Array<[string, Snowflake, number, number]> = new Array<
              [string, Snowflake, number, number]
            >();
            for (const item of resp.response.channels) {
              const data: [string, Snowflake, number, number] = [
                item.name,
                item.id,
                item.user_count,
                item.message_count,
              ];
              data_array.push(data);
            }
            const user_input = inputRequest.split(' ');
            if (user_input.length > 1 && user_input[1]?.startsWith('--') && user_input[1].includes('f')) {
              // --v Flag for Full display with IDs
              createChannelsOverview(data_array, true);
            } else {
              createChannelsOverview(data_array, false);
            }
          }
        }
        break;
      }

      case '/lookup': {
        const datum = user_input[1] || undefined;
        if (typeof datum === 'undefined') {
          console.error('> Message lookup failed. You did not pass a date argument');
        } else {
          const date = new Date(datum);
          if (isNaN(date.getTime())) {
            console.error('> Message lookup failed. You did not pass a valid date argument');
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

      case '/sendfile': {
        const filepath = inputRequest.split(' ')[1] ?? '';
        const filename = basename(filepath);

        if (conn.currentUserID === null) {
          const error = '> Failed to send file, please login first';
          throw error;
        }
        if (conn.activeChannel === null) {
          const error = '> Failed to send file, there is no active channel';
          throw error;
        }
        try {
          const loadingBar = setUpLoadingBar();
          const compressed = doCompression(text, loadingBar);
          const text = await fileToString(filepath);
          const bits = Uint8Array.from(compressed[0], (m) => m.codePointAt(0)!);
          const bitLength = compressed[1];
          const frequencyTable = compressed[2];
          const resp = await conn.sendText(filename, bits, bitLength, frequencyTable);
          if (resp.status === 'success') {
            null;
          } else if (resp.status === 'failed') {
            console.error('> Failed to send file');
          }
        } catch (error) {
          console.log('> Something went wrong, try checking if your filepath is correct');
        }
        break;
      }

      case '/askfile': {
        const id = BigInt(inputRequest.split(' ')[1] || 0n);
        const resp = await conn.askText(id);
        if (resp.status === 'success') {
          const { data, data_length, file_name, frequency_table } = resp.response;
          const loadingBar = setUpLoadingBar();
          const [text, _] = doDecompression(
            Array.from(data, (byte) => String.fromCodePoint(byte)).join(''),
            data_length,
            frequency_table,
            loadingBar,
          );
          const path = writeToNewFile('./', file_name, text);
          console.log('Saved file to %s', path);
        } else if (resp.status === 'failed') {
          if (resp.pretty_error === 'Login required') {
            console.error('> Failed to access file, please login first');
          } else if (resp.pretty_error === 'File does not exist') {
            console.error('> Failed to access file, there is no such file');
          } else if (resp.pretty_error === 'No permission') {
            console.error('> You do not have permission to access this file');
          } else {
            console.error('> Failed to lookup file, %s', resp.pretty_error);
          }
        }
        break;
      }

      case '/makemoderator': {
        // The User wants to make another User a Moderator
        // They could supply a UserIdentifier, and an optional ChannelIdentifier
        if (user_input.length < 2 || user_input.length > 3) {
          console.error('> Failed to make anyone moderator. Please supply only a User and an optional Channel');
        } else {
          const user_identifier: string = user_input[1]!;
          let channel_identifier: ChannelIdentifier | undefined = undefined;
          if (user_input.length > 2) {
            channel_identifier = user_input[2];
          }

          const resp = await conn.makeModerator(user_identifier, channel_identifier);
          if (resp.status === 'success') {
            console.log("> '%s' is now a moderator.", user_identifier);
          } else if (resp.status === 'failed') {
            if (resp.pretty_error === 'Login required') {
              console.error(
                "> Failed to make '%s' a moderator. Please use the command /login or /signup to create an account",
                user_identifier,
              );
            } else if (resp.pretty_error === 'Channel argument needed') {
              console.error(
                "> Failed to make '%s' a moderator. Use this command in a channel or supply a channel identifier",
                user_identifier,
              );
            } else if (resp.pretty_error === 'Invalid channel id') {
              console.error("> Failed to make '%s' a moderator. The given channel does not exist", user_identifier);
            } else if (resp.pretty_error === 'Multiple channels selected') {
              console.error("> Failed to make '%s' a moderator. There are multiple channels that can be selected");
            } else if (resp.pretty_error === 'Not a moderator') {
              console.error(
                "> Failed to make '%s' a moderator. You have to be a moderator to use this command",
                user_identifier,
              );
            } else if (resp.pretty_error === 'New moderator not in channel') {
              console.error(
                "> Failed to make '%s' a moderator. The user is not a member of this channel",
                user_identifier,
              );
            } else if (resp.pretty_error === 'Multiple users selected') {
              console.error(
                "> Failed to make '%s' a moderator. There are multiple users that are selected",
                user_identifier,
              );
            } else if (resp.pretty_error === 'Already moderator') {
              console.error(
                "> Failed to make '%s' a moderator. The user is already a moderator of this channel",
                user_identifier,
              );
            } else {
              console.log("> Failed to make '%s' a moderator.", user_identifier);
            }
          }
        }
        break;
      }

      case '/middlefinger': {
        const message = readFileSync('assets/txtfiles/inviteList.txt', 'utf-8');
        console.log(message);
        break;
      }

      case '/ban': {
        // The User wants to ban a User from a Channel
        // They could supply a UserIdentifier, and an optional ChannelIdentifier
        if (user_input.length < 2 || user_input.length > 3) {
          console.error('> Failed to ban anyone. Please supply only a User and an optional Channel');
        } else {
          const user_identifier: string = user_input[1]!;
          let channel_identifier: ChannelIdentifier | undefined = undefined;
          if (user_input.length > 2) {
            channel_identifier = user_input[2];
          }

          const resp = await conn.banUser(user_identifier, channel_identifier);
          if (resp.status === 'success') {
            console.log('> Banned user.');
          } else if (resp.status === 'failed') {
            if (resp.pretty_error === 'Login required') {
              console.error("> Failed to ban '%s', please login first", user_identifier);
            } else if (resp.pretty_error === 'Channel argument needed') {
              console.error(
                "> Failed to ban '%s'. Use this command in a channel or supply a channel identifier",
                user_identifier,
              );
            } else if (resp.pretty_error === 'Invalid channel id') {
              console.error("> Failed to ban '%s', please use a valid channel id", user_identifier);
            } else if (resp.pretty_error === 'Multiple channels selected') {
              console.error("> Failed to ban '%s'. There are multiple channels that can be selected");
            } else if (resp.pretty_error === 'Insufficient permission') {
              console.error("> Failed to ban '%s', you have to be a moderator to use this command", user_identifier);
            } else if (resp.pretty_error === 'user_to_ban not in channel') {
              console.error("> Failed to ban '%s'. The user isn't in this channel", user_identifier);
            } else if (resp.pretty_error === 'Multiple users selected') {
              console.error("> Failed to ban '%s'. There is more than one user selected", user_identifier);
            } else if (resp.pretty_error === 'Cannot ban moderator') {
              console.error("> Failed to ban '%s'. Moderators cannot be banned", user_identifier);
            } else {
              console.log("> Failed to ban '%s'", user_identifier);
            }
          }
        }
        break;
      }

      case '/unban': {
        // The User wants to unban a User from a Channel
        // They could supply a UserIdentifier, and an optional ChannelIdentifier
        if (user_input.length < 2 || user_input.length > 3) {
          console.error('> Failed to unban anyone. Please supply only a User and an optional Channel');
        } else {
          const user_identifier: string = user_input[1]!;
          let channel_identifier: ChannelIdentifier | undefined = undefined;
          if (user_input.length > 2) {
            channel_identifier = user_input[2];
          }
          const resp = await conn.unBanUser(user_identifier, channel_identifier);
          if (resp.status === 'success') {
            console.log('> Unbanned user.');
          } else if (resp.status === 'failed') {
            if (resp.pretty_error === 'Login required') {
              console.error("> Failed to unban '%s', please login first", user_identifier);
            } else if (resp.pretty_error === 'Invalid channel id') {
              console.error("> Failed to unban '%s', please use a valid channel id", user_identifier);
            } else if (resp.pretty_error === 'Multiple channels selected') {
              console.error("> Failed to unban '%s'. There are multiple channels that can be selected");
            } else if (resp.pretty_error === 'Insufficient permission') {
              console.error("> Failed to unban '%s'. You have to be a moderator to use this command", user_identifier);
            } else if (resp.pretty_error === 'user_to_unban not in channel') {
              console.error("> Failed to unban '%s'. The user isn't banned in this channel", user_identifier);
            } else if (resp.pretty_error === 'Multiple users selected') {
              console.error("> Failed to unban '%s'. There is more than one user selected", user_identifier);
            } else if (resp.pretty_error === 'User not banned') {
              console.error("> Failed to unban '%s'. They are not banned in this channel", user_identifier);
            } else {
              console.log("> Failed to unban '%s'", user_identifier);
            }
          }
        }
        break;
      }

      case '/removemessages': {
        // The User wants to remove the messages of a User from a Channel
        // They could supply a UserIdentifier, and an optional ChannelIdentifier
        if (user_input.length < 2 || user_input.length > 3) {
          console.error('> Failed to remove messages from anyone. Please supply only a User and an optional Channel');
        } else {
          const user_identifier: string = user_input[1]!;
          let channel_identifier: ChannelIdentifier | undefined = undefined;
          if (user_input.length > 2) {
            channel_identifier = user_input[2];
          }

          const resp = await conn.removeMessages(user_identifier, channel_identifier);
          if (resp.status === 'success') {
            console.log('> Removed messages');
          } else if (resp.status === 'failed') {
            if (resp.pretty_error === 'Login required') {
              console.error('> Failed to remove messages, please login first');
            } else if (resp.pretty_error === 'Invalid channel id') {
              console.error('> Failed to remove messages, please use a valid channel id');
            } else if (resp.pretty_error === 'Insufficient permission') {
              console.error('> Failed to remove messages, you have to be a moderator to use this command');
            } else if (resp.pretty_error === 'Unknown user') {
              console.error("> Failed to remove messages, '%s' does not exist", user_identifier);
            } else {
              console.log('> Failed to remove messages');
            }
          }
        }
        break;
      }

      case '/mutechannel': {
        const channel_id = BigInt(inputRequest.split(' ')[1] || 0n);
        if (mutedChannels.has(channel_id)) {
          console.error('> Failed to mute channel, channel was already  muted');
        } else {
          mutedChannels.add(channel_id);
          console.log('> Temporarily muted channel');
        }
        break;
      }

      case '/unmutechannel': {
        const channel_id = BigInt(inputRequest.split(' ')[1] || 0n);
        if (mutedChannels.has(channel_id)) {
          mutedChannels.delete(channel_id);
          console.log('> Unmuted channel');
        } else {
          console.error('> Failed to unmute channel, channel was not muted');
        }
        break;
      }

      case '/muteuser': {
        const user_id = Number(inputRequest.split(' ')[1] || 0n);
        if (mutedUsers.has(user_id)) {
          console.error('> Failed to mute user, user was already  muted');
        } else {
          mutedUsers.add(user_id);
          console.log('> Temporarily muted user');
        }
        break;
      }

      case '/unmuteuser': {
        const user_id = Number(inputRequest.split(' ')[1] || 0n);
        if (mutedUsers.has(user_id)) {
          mutedUsers.delete(user_id);
          console.log('> Unmuted user');
        } else {
          console.error('> Failed to unmute user, user was not muted');
        }
        break;
      }

      // The first word does not match any of the previous commands
      // It can be a normal message, or a wrongly-spelled command
      default: {
        if (requestType?.startsWith('/') || requestType?.startsWith('\\')) {
          const closest_command: string = findClosestCommand(requestType);
          console.error('Invalid command! Did you mean ' + closest_command + '?');
        } else {
          const resp = await conn.sendMessage(inputRequest);
          if (resp.status !== 'success') {
            console.error('Failed to send message.');
          }
        }
        break;
      }
    }
  } catch (e) {
    console.error('Error: %s', e);
  }
}

// At Start; Check if the User had given an URL, else connect to Localhost
// Extra arguments are returned in process.argv, staring from index 2
let serverURL = 'ws://localhost:8080/';
if (process.argv.length > 2) {
  serverURL = process.argv[2]!;
}
console.log(`Connecting to ${serverURL}`);

// Connect to the server
// Incoming notifications (not client-requests) are handled here
const conn = await ServerConnection.connect(serverURL, (notif) => {
  const prompt = saveCommandLine();

  switch (notif.notification_kind) {
    case 'newMessage':
      // New message
      if (!mutedChannels.has(notif.channel_id) && !mutedUsers.has(notif.author_id)) {
        printReceivedTextMessage(notif.channel_name, notif.channel_id, notif.author, notif.contents); // Write message
      }
      restoreUserPrompt(prompt);
      break;
    case 'newFileMessage':
      if (!mutedChannels.has(notif.channel_id) && !mutedUsers.has(notif.author_id)) {
        printReceivedFileMessage(notif.channel_name, notif.channel_id, notif.author, notif.file_id);
        restoreUserPrompt(prompt);
      }
      break;
    case 'newJoinRequest':
      printReceivedJoinRequest(notif.channel_name, notif.channel_id, notif.joining_name, notif.joining_id);
      restoreUserPrompt(prompt);
      break;
    case 'newJoinRequestAccepted':
      printJoinRequestAccepted(notif.channel_name, notif.channel_id, notif.joiningName, notif.acceptingName);
      restoreUserPrompt(prompt);
      break;
    case 'newJoinRequestRejected':
      printJoinRequestRejected(notif.channel_name, notif.channel_id, notif.joiningName, notif.rejectingName);
      restoreUserPrompt(prompt);
      break;
    case 'newPersonalJoinRequestRejected':
      printPersonalJoinRequestRejected(notif.channel_name, notif.channel_id);
      restoreUserPrompt(prompt);
      break;
    case 'newModerator':
      printMakeModerator(notif.channel_name, notif.channel_id, notif.new_moderator, notif.author);
      restoreUserPrompt(prompt);
      break;
    case 'newBan':
      printBan(notif.channel_name, notif.channel_id, notif.bannedName, notif.moderatorName);
      restoreUserPrompt(prompt);
      break;
    case 'newPersonalBan':
      printPersonalBan(notif.channel_name, notif.channel_id);
      restoreUserPrompt(prompt);
      break;
    case 'newUnban':
      printUnBan(notif.channel_name, notif.channel_id, notif.unbannedName, notif.moderatorName);
      restoreUserPrompt(prompt);
      break;
    case 'newPersonalUnban':
      printPersonalUnBan(notif.channel_name, notif.channel_id);
      restoreUserPrompt(prompt);
      break;
    case 'newRemoveMessages':
      printRemoveMessages(notif.channel_name, notif.channel_id, notif.removedName, notif.moderatorName);
      restoreUserPrompt(prompt);
      break;
  }
});

console.log('> Type /help for a List of Commands');
const rl = readline.createInterface({
  input: process.stdin,
  output: process.stdout,
  prompt: '',
});

// Autocomplete does only work on TTY terminals, not the case on windows
if (process.stdout.isTTY === true) {
  startTabCompletion(rl);
}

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
 * DEBUG: console.log(input)
 */
rl.on('line', (input) => {
  void sortRequest(input.toString());
});
