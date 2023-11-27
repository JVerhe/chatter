// @author Thomas Borry
// 2023-11-27

import { Channel } from './channel.mjs';
import { printChannelInColorStyle, printMessageInColorStyle } from './print-color.mjs';
import { Message, TextMessage } from './message.mjs';
import { User } from './user.mjs';

/*
 *  This function creates an overview of all channels of a user in the console.
 */
export function createChannelsOverview(channels: Channel[], possibleColors: string[]) {
  // Nog aan te passen
  for (let i = 0; i < channels.length; i++) {
    const channel = channels[i]!;
    const j = i % possibleColors.length;
    printChannelInColorStyle(
      channel.displayName,
      possibleColors[j]!,
      'underline',
      channel.messagesIDs.length.toString(),
    );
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
