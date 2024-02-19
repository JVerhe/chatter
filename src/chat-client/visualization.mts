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
  printUsersColorStyle,
} from './print-color.mjs';
import { Message, TextMessage } from '../chat-server/message.mjs';
import { User } from '../chat-server/user.mjs';

/*
 *  This function creates an overview of all channels of a user in the console.
 */
export function createChannelsOverview(channelNames: string[], numberOfMessages: number[]) {
  // Nog aan te passen
  const possibleColors = ['magenta', 'red', 'blue', 'green'];
  for (let i = 0; i < channelNames.length; i++) {
    const channelname = channelNames[i]!;
    const numberOfMessageChannel = numberOfMessages[i]!;
    const j = i % possibleColors.length;
    printChannelInColorStyle(channelname, possibleColors[j]!, 'underline', numberOfMessageChannel.toString());
  }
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
  printChannelInColorStyle(channel.displayName, channelColor, 'underline', '');
  for (const messageID of channel.messagesIDs) {
    const message = messages[messageID]!; // Nog aan te passen
    const userID = parseInt(message.senderID); // Nog aan te passen
    const user = users[userID]!; // Nog aan te passen
    const color = possibleColors[userID % possibleColors.length]!;
    printMessageInColorStyle(user.username, color, 'bold', message.text, '');
  }
}

export function printReceivedTextMessage(
  channelName: string,
  channelID: number,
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
  channelID: number,
  channelIndex: number,
  MessageAuthor: string,
  FileIndex: number,
) {
  const possibleColors = ['magenta', 'red', 'blue', 'green'];
  const color = possibleColors[channelIndex % possibleColors.length]!;
  createFileMessageInColorStyle(channelName, channelID, color, 'underline', MessageAuthor, FileIndex);
}

export function printReceivedJoinRequest(
  channelName: string,
  channelID: number,
  channelIndex: number,
  JoiningEmail: string,
) {
  const possibleColors = ['magenta', 'red', 'blue', 'green'];
  const color = possibleColors[channelIndex % possibleColors.length]!;
  createJoinRequestInColorStyle(channelName, channelID, color, 'underline', JoiningEmail);
}

export function printJoinRequestAccepted(
  channelName: string,
  channelID: number,
  channelIndex: number,
  JoiningEmail: string,
  acceptingName: string,
) {
  const possibleColors = ['magenta', 'red', 'blue', 'green'];
  const color = possibleColors[channelIndex % possibleColors.length]!;
  createJoinRequestAcceptedInColorStyle(channelName, channelID, color, 'underline', JoiningEmail, acceptingName);
}
export function printJoinRequestRejected(
  channelName: string,
  channelID: number,
  channelIndex: number,
  JoiningEmail: string,
  rejectingName: string,
) {
  const possibleColors = ['magenta', 'red', 'blue', 'green'];
  const color = possibleColors[channelIndex % possibleColors.length]!;
  createJoinRequestRejectedInColorStyle(channelName, channelID, color, 'underline', JoiningEmail, rejectingName);
}
export function printPersonalJoinRequestRejected(
  channelName: string,
  channelID: number,
  JoiningEmail: string,
  rejectingName: string,
) {
  const possibleColors = ['magenta', 'red', 'blue', 'green'];
  createPersonalJoinRequestRejectedInColorStyle(channelName, channelID, 'underline', JoiningEmail, rejectingName);
}

export function printMakeModerator(
  channelName: string,
  channelID: number,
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
  channelID: number,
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
  channelID: number,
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
  channelID: number,
  channelIndex: number,
  newRemove: string,
  acceptingName: string,
) {
  const possibleColors = ['magenta', 'red', 'blue', 'green'];
  const color = possibleColors[channelIndex % possibleColors.length]!;
  printRemoveMessagesInColorStyle(channelName, channelID, color, 'underline', newRemove, acceptingName);
}

export function createParticipantsOverview(emails: string[], names: string[], moderators: string[]) {
  const possibleColors = ['magenta', 'red', 'blue', 'green'];
  const moderators_set = new Set(moderators);
  printUsersColorStyle(emails, names, moderators_set, possibleColors, 'bold');
}
