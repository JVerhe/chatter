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
  printCreatedChannel,
} from '../ui-tools/visualization.mjs';
import { findClosestCommand, startTabCompletion } from '../ui-tools/tab-completion.mjs';
import { basename } from 'node:path';
import type { Snowflake } from '../protocol/common.mjs';
import type { ChannelIdentifier } from '../protocol/proto.mjs';
import { writeToNewFile } from '../file-tools/write-file.mjs';
import { setUpLoadingBar } from '../compression/loading-bar.mjs';
import { readFile } from 'node:fs/promises';
import { createMainScreen, dialogBox, mainScreen, printServerResponse } from '../ui-tools/main-screen.mjs';
export const debug = Debug('chatter:ChatClient');

const mutedChannels: Set<bigint> = new Set<bigint>();
const mutedUsers: Set<number> = new Set<number>();

async function printHelpMessage(command: string) {
  if (command === 'undefined' || command === '') {
    const message = readFileSync('src/chat-client/help.txt', 'utf-8');
    printServerResponse(message);
  } else {
    try {
      printServerResponse(await readFile('src/chat-client/help-commands/' + command + '.txt', 'utf-8'));
    } catch (err) {
      printServerResponse(`> ${command} is not a known command`);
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
export async function sortRequest(inputRequest: string) {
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
            printServerResponse('> Login failed. Please enter a password');
          } else {
            printServerResponse('> Login failed. Please provide an email and your password');
          }
          break;
        }
        const email = user_input[1]!;
        const pass = user_input[2]!;
        const resp = await conn.login(email, pass);
        if (resp.status === 'success') {
          printServerResponse('> Logged in successfully');
        } else if (resp.status === 'failed') {
          if (resp.pretty_error === 'Already logged in') {
            printServerResponse('> Login failed. You are already logged in. Use the /logout command to log out');
          } else if (resp.pretty_error === 'Unknown email') {
            printServerResponse('> Login failed. Unknown email');
          } else if (resp.pretty_error === 'Invalid password') {
            printServerResponse('> Login failed. Invalid password');
          } else {
            printServerResponse('> Login failed');
          }
        }
        break;
      }

      case '/logout': {
        const resp = await conn.logout();
        if (resp.status === 'success') {
          printServerResponse('> Logged out succesfully');
        } else {
          printServerResponse('> Logout failed');
        }
        break;
      }

      case '/signup': {
        const email = user_input[1] || '';
        const nickname = user_input[2] || '';
        const password = user_input[3] || '';

        if (user_input.length > 4) {
          printServerResponse('> Signup failed. Please enter only an email, a nickname and a password');
        } else if (email === '') {
          printServerResponse('> Signup failed. Give a valid email');
        } else if (!email.includes('@')) {
          printServerResponse('> Signup failed. This is not a valid email');
        } else if (nickname === '') {
          printServerResponse('> Signup failed. Give a valid nickname');
        } else if (password === '') {
          printServerResponse('> Signup failed. Give a password');
        } else {
          const resp = await conn.signUp(email, nickname, password);
          if (resp.status === 'success') {
            printServerResponse('> Signed up succesfully');
          } else {
            printServerResponse('> Signup failed');
          }
        }
        break;
      }

      case '/deleteuser': {
        const resp = await conn.deleteUser();
        if (resp.status === 'success') {
          printServerResponse('> Account deleted');
        } else {
          printServerResponse('> Failed to delete account');
        }
        break;
      }

      case '/create': {
        if (user_input.length !== 2) {
          printServerResponse('> Failed to create a channel. Please enter only a channel name');
        } else {
          const channel_name = user_input[1]!;
          const resp = await conn.createChannel(channel_name);
          if (resp.status === 'success') {
            printServerResponse(printCreatedChannel(channel_name, resp.response.channel_id));
          } else {
            printServerResponse('> Failed to create a channel');
          }
        }
        break;
      }

      case '/joinrequest': {
        // The User requests to join a Channel they are not a part of
        // Else, try for Channel Name or Channel Snowflake using ChannelIdentifier
        if (user_input.length !== 2) {
          printServerResponse('> Failed to send a join request. Please refer to a channel');
        } else {
          const channel_identifier = user_input[1]!;
          const resp = await conn.channelJoinRequest(channel_identifier);
          if (resp.status === 'success') {
            printServerResponse('> Sent join request');
          } else if (resp.status === 'failed') {
            if (resp.pretty_error === 'Login required') {
              printServerResponse('> Failed to send join request, please login first');
            } else if (resp.pretty_error === 'Invalid channel id') {
              printServerResponse('> Failed to send join request, please use a valid channel ID');
            } else if (resp.pretty_error === 'Multiple channels selected') {
              printServerResponse('> Failed to send join request. There are multiple channels with that name');
            } else if (resp.pretty_error === 'Already in channel') {
              printServerResponse('> You are already in this channel');
            } else if (resp.pretty_error === 'Already sent a join request') {
              printServerResponse('> You already sent a join request to this channel');
            } else if (resp.pretty_error === 'You are banned') {
              printServerResponse('> Failed to send join request, you have been banned from this channel');
            } else {
              printServerResponse('> Failed to send join request');
            }
          }
        }
        break;
      }

      case '/acceptrequest': {
        // The User wants to accept a JoinRequest from another User
        // The User supplies a UserIdentifier, and potentially a ChannelIdentifier
        if (user_input.length < 2 || user_input.length > 3) {
          printServerResponse('> Failed to accept join request. Please supply a User and optionally, a Channel.');
        } else {
          const user_identifier: string = user_input[1]!;
          let channel_identifier: ChannelIdentifier | undefined = undefined;
          if (user_input.length === 3) {
            channel_identifier = user_input[2];
          }

          const resp = await conn.channelAcceptRequest(user_identifier, channel_identifier);
          if (resp.status === 'success') {
            printServerResponse('> Accepted join request');
          } else if (resp.status === 'failed') {
            if (resp.pretty_error === 'Login required') {
              printServerResponse('> Failed to accept join request, please login first');
            } else if (resp.pretty_error === 'Channel argument needed') {
              printServerResponse(
                '> Failed to accept join request. Use this command in a channel or supply a channel identifier',
              );
            } else if (resp.pretty_error === 'Invalid channel id') {
              printServerResponse('> Failed to accept join request, please use a valid channel ID');
            } else if (resp.pretty_error === 'Multiple channels selected') {
              printServerResponse('> Failed to accept join request. There are multiple channels that can be selected');
            } else if (resp.pretty_error === 'Invalid email') {
              printServerResponse('> Failed to accept join request, please use a valid user');
            } else if (resp.pretty_error === 'No join requested') {
              printServerResponse('> Failed to accept join request. There is no join request for this user');
            } else if (resp.pretty_error === 'Multiple users selected') {
              printServerResponse('> Failed to accept join request. There are multiple users about to be accepted');
            } else if (resp.pretty_error === 'Moderator required') {
              printServerResponse('> Failed to accept join request. You need to be a moderator in that channel');
            } else if (resp.pretty_error === 'user already in channel') {
              printServerResponse('> Failed to accept join request. The user is already in the channel');
            } else {
              printServerResponse('> Failed to accept join request');
            }
          }
        }
        break;
      }

      case '/rejectrequest': {
        // The User want de reject a JoinRequest
        // See AcceptRequest
        if (user_input.length < 2 || user_input.length > 3) {
          printServerResponse('> Failed to reject join request. Please supply a User and optionally, a Channel');
        } else {
          const user_identifier: string = user_input[1]!;
          let channel_identifier: ChannelIdentifier | undefined = undefined;
          if (user_input.length > 2) {
            channel_identifier = user_input[2];
          }

          const resp = await conn.channelRejectRequest(user_identifier, channel_identifier);
          if (resp.status === 'success') {
            printServerResponse('> Rejected join request');
          } else if (resp.status === 'failed') {
            if (resp.pretty_error === 'Login required') {
              printServerResponse('> Failed to reject join request, please login first');
            } else if (resp.pretty_error === 'Channel argument needed') {
              printServerResponse(
                '> Failed to reject join request. Use this command in a channel or supply a channel identifier',
              );
            } else if (resp.pretty_error === 'Invalid channel id') {
              printServerResponse('> Failed to reject join request, please use a valid channel ID');
            } else if (resp.pretty_error === 'Multiple channels selected') {
              printServerResponse('> Failed to reject join request. There are multiple channels that can be selected');
            } else if (resp.pretty_error === 'Invalid email') {
              printServerResponse('> Failed to reject join request, please use a valid email');
            } else if (resp.pretty_error === 'No join requested') {
              printServerResponse('> Failed to reject join request. There is no join request for this user');
            } else if (resp.pretty_error === 'Multiple users selected') {
              printServerResponse('> Failed to reject join request. There are multiple users about to be rejected');
            } else if (resp.pretty_error === 'Moderator required') {
              printServerResponse('> Failed to reject join request. You need to be a moderator in that channel');
            } else if (resp.pretty_error === 'user already in channel') {
              printServerResponse('> Failed to reject join request. The user is already in the channel');
            } else {
              printServerResponse('> Failed to reject join request');
            }
          }
        }
        break;
      }

      case '/leave': {
        if (user_input.length !== 1) {
          printServerResponse(
            '> Failed to leave channel. You can only leave the active channel, thus no extra arguments are allowed.',
          );
        } else {
          const resp = await conn.channelLeave();
          if (resp.status === 'success') {
            printServerResponse('> Left channel successfully');
          } else if (resp.status === 'failed') {
            if (resp.pretty_error === 'Login required') {
              printServerResponse('> Failed to leave channel, please login first');
            } else {
              printServerResponse('> Failed to leave channel');
            }
          }
        }
        break;
      }

      case '/switch': {
        // The User requests to change to the requested Channel
        // Try for Channel Name or Channel Snowflake using ChannelIdentifier
        if (user_input.length !== 2) {
          printServerResponse('> Failed to switch channels. Please refer to a channel');
        } else {
          const channel_identifier = user_input[1]!;
          const resp = await conn.channelSwitch(channel_identifier);
          if (resp.status === 'success') {
            // printServerResponse('> Switched channel');
          } else if (resp.status === 'failed') {
            if (resp.pretty_error === 'Login required') {
              printServerResponse('> Failed to switch channels. Please /login or /signup first');
            } else if (resp.pretty_error === 'Invalid channel id') {
              printServerResponse('> Failed to switch channels. This channel does not exist');
            } else if (resp.pretty_error === 'You are banned from this channel') {
              printServerResponse('> Failed to switch channels. You are banned from this channel');
            } else if (resp.pretty_error === 'You are not in this channel') {
              printServerResponse('> Failed to switch channels. You have not joined this channel');
            } else if (resp.pretty_error === 'Multiple channels selected') {
              printServerResponse('> Failed to switch channels. There are multiple channels with that identifier');
            } else if (resp.pretty_error === 'Already in channel') {
              printServerResponse('> Failed to switch channels. You are already in this channel');
            } else {
              printServerResponse('> Failed to switch channels');
            }
          }
        }
        break;
      }

      case '/active': {
        const resp = await conn.channelActive();
        if (resp.status === 'success') {
          if (resp.response === null) {
            printServerResponse(
              '> You are currently not active in a channel. Use the /switch command to enter a channel',
            );
          } else {
            printActiveChannel(resp.response[1], resp.response[0]);
          }
        } else if (resp.status === 'failed') {
          if (resp.pretty_error === 'Login required') {
            printServerResponse('> Failed to get active channel. Please /login or /signup first');
          } else {
            printServerResponse('> Failed to get active channel');
          }
        }
        break;
      }
      case '/alive': {
        const resp = await conn.channelAlive(BigInt(inputRequest.split(' ')[1] || 0n));
        if (resp.status === 'success') {
          printServerResponse('> Channel is alive');
        } else if (resp.status === 'failed') {
          if (resp.pretty_error === 'Login required') {
            printServerResponse('> Failed to check liveness of channel, please login first');
          } else if (resp.pretty_error === 'Invalid channel id') {
            printServerResponse('> Failed to check liveness of channel, please use a valid channel ID');
          } else if (resp.pretty_error === 'Channel not alive') {
            printServerResponse('> Channel is not alive');
          } else {
            printServerResponse('> Channel is not alive');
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
            printServerResponse(
              '> Failed to fetch participants. Use this command in a channel or supply a channel identifier',
            );
          } else if (resp.pretty_error === 'Login required') {
            printServerResponse(
              '> Failed to fetch participants. Please use the command /login or /signup to create an account',
            );
          } else if (resp.pretty_error === 'Invalid channel id') {
            printServerResponse('> Failed to fetch participants. The given channel does not exist');
          } else if (resp.pretty_error === 'Multiple channels selected') {
            printServerResponse('> Failed to fetch participants. There are multiple channels that can be selected');
          } else if (resp.pretty_error === 'Did not join channel') {
            printServerResponse('> Failed to fetch participants. You are not a participant of that channel');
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
          printServerResponse('> Failed to fetch participants');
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
            printServerResponse(
              '> Failed to fetch channels list. Please use the command /login or /signup to create an account',
            );
          } else {
            printServerResponse('> Failed to fetch channels list');
          }
        } else {
          if (resp.response.channels.length === 0) {
            printServerResponse(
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
          printServerResponse('> Message lookup failed. You did not pass a date argument');
        } else {
          const date = new Date(datum);
          if (isNaN(date.getTime())) {
            printServerResponse('> Message lookup failed. You did not pass a valid date argument');
          } else {
            const messages = await conn.lookupMessages(date);
            if (messages.status !== 'success') {
              printServerResponse('> Message lookup failed.');
              break;
            }
            printServerResponse('> Here are the messages you were looking for:');
            for (const msg of messages.response) {
              switch (msg.message_type) {
                case 'TextMessage':
                  printServerResponse(
                    `Message from ${msg.senderNick} at ${new Date(msg.sendAtUtcTimestamp).toString()}: ${msg.text}`,
                  );
                  break;
                case 'FileMessage':
                  printServerResponse(
                    `File from ${msg.senderNick} at ${new Date(msg.sendAtUtcTimestamp).toString()} with id: ${msg.id}`,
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
          const text = await fileToString(filepath);
          const compressed = doCompression(text);
          const bits = Uint8Array.from(compressed[0], (m) => m.codePointAt(0)!);
          const bitLength = compressed[1];
          const frequencyTable = compressed[2];
          const resp = await conn.sendText(filename, bits, bitLength, frequencyTable);
          if (resp.status === 'success') {
            null;
          } else if (resp.status === 'failed') {
            printServerResponse('> Failed to send file');
          }
        } catch (error) {
          printServerResponse('> Something went wrong, try checking if your filepath is correct');
        }
        break;
      }

      case '/askfile': {
        const id = BigInt(inputRequest.split(' ')[1] || 0n);
        const resp = await conn.askText(id);
        if (resp.status === 'success') {
          const { data, data_length, file_name, frequency_table } = resp.response;
          const [text, _] = doDecompression(
            Array.from(data, (byte) => String.fromCodePoint(byte)).join(''),
            data_length,
            frequency_table,
          );
          const path = writeToNewFile('./', file_name, text);
          printServerResponse(`Saved file to ${path}`);
        } else if (resp.status === 'failed') {
          if (resp.pretty_error === 'Login required') {
            printServerResponse('> Failed to access file, please login first');
          } else if (resp.pretty_error === 'File does not exist') {
            printServerResponse('> Failed to access file, there is no such file');
          } else if (resp.pretty_error === 'No permission') {
            printServerResponse('> You do not have permission to access this file');
          } else {
            printServerResponse(`> Failed to lookup file, ${resp.pretty_error}`);
          }
        }
        break;
      }

      case '/makemoderator': {
        // The User wants to make another User a Moderator
        // They could supply a UserIdentifier, and an optional ChannelIdentifier
        if (user_input.length < 2 || user_input.length > 3) {
          printServerResponse('> Failed to make anyone moderator. Please supply only a User and an optional Channel');
        } else {
          const user_identifier: string = user_input[1]!;
          let channel_identifier: ChannelIdentifier | undefined = undefined;
          if (user_input.length > 2) {
            channel_identifier = user_input[2];
          }

          const resp = await conn.makeModerator(user_identifier, channel_identifier);
          if (resp.status === 'success') {
            printServerResponse(`> '${user_identifier}' is now a moderator.`);
          } else if (resp.status === 'failed') {
            if (resp.pretty_error === 'Login required') {
              printServerResponse(
                `> Failed to make '${user_identifier}' a moderator. Please use the command /login or /signup to create an account`,
              );
            } else if (resp.pretty_error === 'Channel argument needed') {
              printServerResponse(
                `> Failed to make '${user_identifier}' a moderator. Use this command in a channel or supply a channel identifier`,
              );
            } else if (resp.pretty_error === 'Invalid channel id') {
              printServerResponse(
                `> Failed to make '${user_identifier}' a moderator. The given channel does not exist`,
              );
            } else if (resp.pretty_error === 'Multiple channels selected') {
              printServerResponse(
                `> Failed to make '${user_identifier}' a moderator. There are multiple channels that can be selected`,
              );
            } else if (resp.pretty_error === 'Not a moderator') {
              printServerResponse(
                `> Failed to make '${user_identifier}' a moderator. You have to be a moderator to use this command`,
              );
            } else if (resp.pretty_error === 'New moderator not in channel') {
              printServerResponse(
                `> Failed to make '${user_identifier}' a moderator. The user is not a member of this channel`,
              );
            } else if (resp.pretty_error === 'Multiple users selected') {
              printServerResponse(
                `> Failed to make '${user_identifier}' a moderator. There are multiple users that are selected`,
              );
            } else if (resp.pretty_error === 'Already moderator') {
              printServerResponse(
                `> Failed to make '${user_identifier}' a moderator. The user is already a moderator of this channel`,
              );
            } else {
              printServerResponse(`> Failed to make '${user_identifier}' a moderator.`);
            }
          }
        }
        break;
      }

      case '/middlefinger': {
        const message = readFileSync('assets/txtfiles/inviteList.txt', 'utf-8');
        printServerResponse(message);
        break;
      }

      case '/ban': {
        // The User wants to ban a User from a Channel
        // They could supply a UserIdentifier, and an optional ChannelIdentifier
        if (user_input.length < 2 || user_input.length > 3) {
          printServerResponse('> Failed to ban anyone. Please supply only a User and an optional Channel');
        } else {
          const user_identifier: string = user_input[1]!;
          let channel_identifier: ChannelIdentifier | undefined = undefined;
          if (user_input.length > 2) {
            channel_identifier = user_input[2];
          }

          const resp = await conn.banUser(user_identifier, channel_identifier);
          if (resp.status === 'success') {
            printServerResponse('> Banned user.');
          } else if (resp.status === 'failed') {
            if (resp.pretty_error === 'Login required') {
              printServerResponse(`> Failed to ban '${user_identifier}', please login first`);
            } else if (resp.pretty_error === 'Channel argument needed') {
              printServerResponse(
                `> Failed to ban '${user_identifier}'. Use this command in a channel or supply a channel identifier`,
              );
            } else if (resp.pretty_error === 'Invalid channel id') {
              printServerResponse(`> Failed to ban '${user_identifier}', please use a valid channel id`);
            } else if (resp.pretty_error === 'Multiple channels selected') {
              printServerResponse(
                `> Failed to ban '${user_identifier}'. There are multiple channels that can be selected`,
              );
            } else if (resp.pretty_error === 'Insufficient permission') {
              printServerResponse(
                "> Failed to ban '${user_identifier}', you have to be a moderator to use this command",
              );
            } else if (resp.pretty_error === 'user_to_ban not in channel') {
              printServerResponse(`> Failed to ban '${user_identifier}'. The user isn't in this channel`);
            } else if (resp.pretty_error === 'Multiple users selected') {
              printServerResponse(`> Failed to ban '${user_identifier}'. There is more than one user selected`);
            } else if (resp.pretty_error === 'Cannot ban moderator') {
              printServerResponse(`> Failed to ban '${user_identifier}'. Moderators cannot be banned`);
            } else {
              printServerResponse(`> Failed to ban '${user_identifier}'`);
            }
          }
        }
        break;
      }

      case '/unban': {
        // The User wants to unban a User from a Channel
        // They could supply a UserIdentifier, and an optional ChannelIdentifier
        if (user_input.length < 2 || user_input.length > 3) {
          printServerResponse('> Failed to unban anyone. Please supply only a User and an optional Channel');
        } else {
          const user_identifier: string = user_input[1]!;
          let channel_identifier: ChannelIdentifier | undefined = undefined;
          if (user_input.length > 2) {
            channel_identifier = user_input[2];
          }
          const resp = await conn.unBanUser(user_identifier, channel_identifier);
          if (resp.status === 'success') {
            printServerResponse('> Unbanned user.');
          } else if (resp.status === 'failed') {
            if (resp.pretty_error === 'Login required') {
              printServerResponse(`> Failed to unban '${user_identifier}', please login first`);
            } else if (resp.pretty_error === 'Invalid channel id') {
              printServerResponse(`> Failed to unban '${user_identifier}', please use a valid channel id`);
            } else if (resp.pretty_error === 'Multiple channels selected') {
              printServerResponse(
                `> Failed to unban '${user_identifier}'. There are multiple channels that can be selected`,
              );
            } else if (resp.pretty_error === 'Insufficient permission') {
              printServerResponse(
                `> Failed to unban '${user_identifier}'. You have to be a moderator to use this command`,
              );
            } else if (resp.pretty_error === 'user_to_unban not in channel') {
              printServerResponse(`> Failed to unban '${user_identifier}'. The user isn't banned in this channel`);
            } else if (resp.pretty_error === 'Multiple users selected') {
              printServerResponse(`> Failed to unban '${user_identifier}'. There is more than one user selected`);
            } else if (resp.pretty_error === 'User not banned') {
              printServerResponse(`> Failed to unban '${user_identifier}'. They are not banned in this channel`);
            } else {
              printServerResponse(`> Failed to unban '${user_identifier}'`);
            }
          }
        }
        break;
      }

      case '/removemessages': {
        // The User wants to remove the messages of a User from a Channel
        // They could supply a UserIdentifier, and an optional ChannelIdentifier
        if (user_input.length < 2 || user_input.length > 3) {
          printServerResponse(
            '> Failed to remove messages from anyone. Please supply only a User and an optional Channel',
          );
        } else {
          const user_identifier: string = user_input[1]!;
          let channel_identifier: ChannelIdentifier | undefined = undefined;
          if (user_input.length > 2) {
            channel_identifier = user_input[2];
          }

          const resp = await conn.removeMessages(user_identifier, channel_identifier);
          if (resp.status === 'success') {
            printServerResponse('> Removed messages');
          } else if (resp.status === 'failed') {
            if (resp.pretty_error === 'Login required') {
              printServerResponse('> Failed to remove messages, please login first');
            } else if (resp.pretty_error === 'Invalid channel id') {
              printServerResponse('> Failed to remove messages, please use a valid channel id');
            } else if (resp.pretty_error === 'Insufficient permission') {
              printServerResponse('> Failed to remove messages, you have to be a moderator to use this command');
            } else if (resp.pretty_error === 'Unknown user') {
              printServerResponse(`> Failed to remove messages, '${user_identifier}' does not exist`);
            } else {
              printServerResponse('> Failed to remove messages');
            }
          }
        }
        break;
      }

      case '/mutechannel': {
        const channel_id = BigInt(inputRequest.split(' ')[1] || 0n);
        if (mutedChannels.has(channel_id)) {
          printServerResponse('> Failed to mute channel, channel was already  muted');
        } else {
          mutedChannels.add(channel_id);
          printServerResponse('> Temporarily muted channel');
        }
        break;
      }

      case '/unmutechannel': {
        const channel_id = BigInt(inputRequest.split(' ')[1] || 0n);
        if (mutedChannels.has(channel_id)) {
          mutedChannels.delete(channel_id);
          printServerResponse('> Unmuted channel');
        } else {
          printServerResponse('> Failed to unmute channel, channel was not muted');
        }
        break;
      }

      case '/muteuser': {
        const user_id = Number(inputRequest.split(' ')[1] || 0n);
        if (mutedUsers.has(user_id)) {
          printServerResponse('> Failed to mute user, user was already  muted');
        } else {
          mutedUsers.add(user_id);
          printServerResponse('> Temporarily muted user');
        }
        break;
      }

      case '/unmuteuser': {
        const user_id = Number(inputRequest.split(' ')[1] || 0n);
        if (mutedUsers.has(user_id)) {
          mutedUsers.delete(user_id);
          printServerResponse('> Unmuted user');
        } else {
          printServerResponse('> Failed to unmute user, user was not muted');
        }
        break;
      }

      // The first word does not match any of the previous commands
      // It can be a normal message, or a wrongly-spelled command
      default: {
        if (requestType?.startsWith('/') || requestType?.startsWith('\\')) {
          const closest_command: string = findClosestCommand(requestType);
          printServerResponse('Invalid command! Did you mean ' + closest_command + '?');
        } else {
          // Default message behaviour
          const resp = await conn.sendMessage(inputRequest);
          if (resp.status !== 'success') {
            printServerResponse('Failed to send message.');
          }
        }
        break;
      }
    }
  } catch (e: unknown) {
    // eslint-disable-next-line @typescript-eslint/restrict-template-expressions
    printServerResponse(`Error: ${e}`);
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
// TODO: fix this mess
// User responses have a timestamp
// Server responses have a server prefix
const conn = await ServerConnection.connect(serverURL, (notif) => {
  switch (notif.notification_kind) {
    case 'newMessage': // User response
      if (!mutedChannels.has(notif.channel_id) && !mutedUsers.has(notif.author_id)) {
        printReceivedTextMessage(notif.channel_name, notif.channel_id, notif.author, notif.contents); // Write message
      }
      break;
    case 'newFileMessage': // User response
      if (!mutedChannels.has(notif.channel_id) && !mutedUsers.has(notif.author_id)) {
        printReceivedFileMessage(notif.channel_name, notif.channel_id, notif.author, notif.file_id);
      }
      break;
    case 'newJoinRequest': // Server response
      printServerResponse(
        printReceivedJoinRequest(notif.channel_name, notif.channel_id, notif.joining_name, notif.joining_id),
      );
      break;
    case 'newJoinRequestAccepted': // Server response
      printServerResponse(
        printJoinRequestAccepted(notif.channel_name, notif.channel_id, notif.joiningName, notif.acceptingName),
      );
      break;
    case 'newJoinRequestRejected': // Server response
      printServerResponse(
        printJoinRequestRejected(notif.channel_name, notif.channel_id, notif.joiningName, notif.rejectingName),
      );
      break;
    case 'newPersonalJoinRequestRejected': // Server response
      printServerResponse(printPersonalJoinRequestRejected(notif.channel_name, notif.channel_id));
      break;
    case 'newModerator': // Server response
      printServerResponse(printMakeModerator(notif.channel_name, notif.channel_id, notif.new_moderator, notif.author));
      break;
    case 'newBan': // Server response
      printServerResponse(printBan(notif.channel_name, notif.channel_id, notif.bannedName, notif.moderatorName));
      break;
    case 'newPersonalBan': // Server response
      printServerResponse(printPersonalBan(notif.channel_name, notif.channel_id));
      break;
    case 'newUnban': // Server response
      printServerResponse(printUnBan(notif.channel_name, notif.channel_id, notif.unbannedName, notif.moderatorName));
      break;
    case 'newPersonalUnban':
      printServerResponse(printPersonalUnBan(notif.channel_name, notif.channel_id));
      break;
    case 'newRemoveMessages':
      printServerResponse(
        printRemoveMessages(notif.channel_name, notif.channel_id, notif.removedName, notif.moderatorName),
      );
      break;
  }
});

// Render the Main UI screen
// Use the next line for console logging:
// printServerResponse(user_input);
createMainScreen();

// Autocomplete does only work on TTY terminals, not the case on windows
// TODO: modify autocomplete for blessed ui
// if (process.stdout.isTTY === true) {
//   startTabCompletion(rl);
// }
