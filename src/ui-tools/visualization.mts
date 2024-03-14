// @author Thomas Borry
// 2023-11-27

import { Channel } from '../chat-server/channel.mjs';
import {
  createFileMessageInColorStyle,
  createJoinRequestAcceptedInColorStyle,
  createJoinRequestRejectedInColorStyle,
  createPersonalJoinRequestRejectedInColorStyle,
  createJoinRequestInColorStyle,
  createTextMessageInColorStyle,
  printBanInColorStyle,
  printChannelInColorStyle,
  printMakeModeratorInColorStyle,
  printMessageInColorStyle,
  printRemoveMessagesInColorStyle,
  printUnBanInColorStyle,
  printUserInColorStyle,
} from './print-color.mjs';
import { TextMessage } from '../chat-server/message.mjs';
import { User } from '../chat-server/user.mjs';
import type { Snowflake } from '../protocol/common.mjs';

/**
 * This function creates an overview of all channels of a user in the console.
 * It prints the Channel name, the ID, and the corresponding amount of Users and Messages
 * @param channelData An array with the Channel name, the ID, and the amount of Users and Messages
 * @param format [OPTIONAL] If the shorter format should be used :D
 */
export function createChannelsOverview(channelData: Array<[string, Snowflake, number, number]>, format = false): void {
  // Giving a nested array ensures that the lengths of the arrays match, and thus does't crash when they aren't

  const possibleColors = ['magenta', 'red', 'cyan', 'blue', 'green'];
  console.log('\nYou are currently a member of these channels:');
  for (let i = 0; i < channelData.length; i++) {
    const channel = channelData[i]!;
    const channelName = channel[0]!;
    const channelID = channel[1]!.toString();
    const numberofUsers = channel[2]!.toString();
    const numberOfMessageChannel = channel[3]!.toString();

    const j = i % possibleColors.length;
    const s_Users = numberofUsers === '1' ? '' : 's';
    const s_Messages = numberOfMessageChannel === '1' ? '' : 's';

    const prefix = ' - ';
    let suffix =
      ' (' +
      channelID +
      ') with ' +
      numberofUsers +
      ' User' +
      s_Users +
      ' and ' +
      numberOfMessageChannel +
      ' Message' +
      s_Messages +
      '.';
    if (format) {
      suffix = ': ' + numberofUsers + '㋡ and ' + numberOfMessageChannel + '🖂';
    }
    printChannelInColorStyle(channelName, possibleColors[j]!, 'bold', prefix, suffix);
  }
  console.log('');
}

/**
 * This function creates an overview of all users in a channel in the console.
 * It prints the Channel name, and for each User the name, the ID, and Member/Moderator/Banned-status
 * @param channelName The name of the Channel
 * @param userData An array with the Username, the ID, and if they are Moderator and/or Banned
 * @param format [OPTIONAL] If the shorter format should be used :D
 */
export function createParticipantsOverview(
  channelName: string,
  userData: Array<[string, Snowflake, boolean, boolean]>,
  format = false,
) {
  console.log("\nThese users are currently in the channel '" + channelName + "':");
  const possibleColors = ['magenta', 'red', 'blue', 'green'];
  for (let i = 0; i < userData.length; i++) {
    const user = userData[i]!;
    const color = possibleColors[i % possibleColors.length]!;
    printUserInColorStyle(user[0], color, 'bold', ' - ', '');
  }
  console.log('');
}

/*
 *  This function creates an overview of all messages in a certain channel in the console.
 */
export function createMessagesOverview(
  channel: Channel,
  messages: TextMessage[],
  users: User[],
  possibleColors: string[],
  channelColor: string,
) {
  printChannelInColorStyle(channel.displayName, channelColor, 'underline', '', '');
  for (let i = 0; i++; i < channel.messagesIDs.length) {
    const message = messages[0]!; // TODO
    const userID = parseInt(''); // TODO
    const user = users[userID]!; // TODO
    const color = possibleColors[userID % possibleColors.length]!;
    printMessageInColorStyle(user.username, color, 'bold', message.text, '');
  }
}

export function printReceivedTextMessage(
  channelName: string,
  channelID: Snowflake,
  channelIndex: number,
  MessageAuthor: string,
  MessageContent: string,
) {
  const possibleColors = ['magenta', 'red', 'blue', 'green'];
  const color = possibleColors[channelIndex % possibleColors.length]!;
  createTextMessageInColorStyle(channelName, channelID, color, 'underline', MessageAuthor, MessageContent);
}

export function printReceivedFileMessage(
  channelName: string,
  channelID: Snowflake,
  channelIndex: number,
  MessageAuthor: string,
  FileIndex: Snowflake,
) {
  const possibleColors = ['magenta', 'red', 'blue', 'green'];
  const color = possibleColors[channelIndex % possibleColors.length]!;
  createFileMessageInColorStyle(channelName, channelID, color, 'underline', MessageAuthor, FileIndex);
}

export function printReceivedJoinRequest(
  channelName: string,
  channelID: Snowflake,
  channelIndex: number,
  JoiningEmail: Snowflake,
) {
  const possibleColors = ['magenta', 'red', 'blue', 'green'];
  const color = possibleColors[channelIndex % possibleColors.length]!;
  createJoinRequestInColorStyle(channelName, channelID, color, 'underline', JoiningEmail);
}

export function printJoinRequestAccepted(
  channelName: string,
  channelID: Snowflake,
  channelIndex: number,
  JoiningEmail: Snowflake,
  acceptingName: string,
) {
  const possibleColors = ['magenta', 'red', 'blue', 'green'];
  const color = possibleColors[channelIndex % possibleColors.length]!;
  createJoinRequestAcceptedInColorStyle(channelName, channelID, color, 'underline', JoiningEmail, acceptingName);
}
export function printJoinRequestRejected(
  channelName: string,
  channelID: Snowflake,
  channelIndex: number,
  JoiningEmail: Snowflake,
  rejectingName: string,
) {
  const possibleColors = ['magenta', 'red', 'blue', 'green'];
  const color = possibleColors[channelIndex % possibleColors.length]!;
  createJoinRequestRejectedInColorStyle(channelName, channelID, color, 'underline', JoiningEmail, rejectingName);
}
export function printPersonalJoinRequestRejected(
  channelName: string,
  channelID: Snowflake,
  JoiningEmail: Snowflake,
  rejectingName: string,
) {
  //const possibleColors = ['magenta', 'red', 'blue', 'green'];
  createPersonalJoinRequestRejectedInColorStyle(channelName, channelID, 'underline', JoiningEmail, rejectingName);
}

export function printMakeModerator(
  channelName: string,
  channelID: Snowflake,
  channelIndex: number,
  newModerator: string,
  acceptingName: string,
) {
  const possibleColors = ['magenta', 'red', 'blue', 'green'];
  const color = possibleColors[channelIndex % possibleColors.length]!;
  printMakeModeratorInColorStyle(channelName, channelID, color, 'underline', newModerator, acceptingName);
}

export function printBan(
  channelName: string,
  channelID: Snowflake,
  channelIndex: number,
  newBan: string,
  acceptingName: string,
) {
  const possibleColors = ['magenta', 'red', 'blue', 'green'];
  const color = possibleColors[channelIndex % possibleColors.length]!;
  printBanInColorStyle(channelName, channelID, color, 'underline', newBan, acceptingName);
}

export function printUnBan(
  channelName: string,
  channelID: Snowflake,
  channelIndex: number,
  newUnban: string,
  acceptingName: string,
) {
  const possibleColors = ['magenta', 'red', 'blue', 'green'];
  const color = possibleColors[channelIndex % possibleColors.length]!;
  printUnBanInColorStyle(channelName, channelID, color, 'underline', newUnban, acceptingName);
}

export function printRemoveMessages(
  channelName: string,
  channelID: Snowflake,
  channelIndex: number,
  newRemove: string,
  acceptingName: string,
) {
  const possibleColors = ['magenta', 'red', 'blue', 'green'];
  const color = possibleColors[channelIndex % possibleColors.length]!;
  printRemoveMessagesInColorStyle(channelName, channelID, color, 'underline', newRemove, acceptingName);
}
