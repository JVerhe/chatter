// @author Thomas Borry
// 2023-11-27

import { getPrintInColorStyleFormat } from './print-color.mjs';
import { extractTimestamp, type Snowflake } from '../protocol/common.mjs';
import { uiManager } from '../chat-client/chat-client.mjs';
import type { LookupMessageResult, MessageData } from '../protocol/proto.mjs';
import { decryptMessage } from '../lib/encryption.mjs';

const COLOUR_GRAY = '#777777';
const OPEN_GRAY = '{' + COLOUR_GRAY + '-fg}';
const CLOSE_GRAY = '{/' + COLOUR_GRAY + '-fg}';

/**
 * Replaces console.log(text)
 * Prints to the mainScreen dialogBox
 */
export function printServerResponse(text: string) {
  uiManager.print('{red-fg} Server: {/red-fg}\n' + text + '\n');
}

/**
 * This function creates an overview of all channels of a user in the console.
 * It prints the Channel name, the ID, and the corresponding amount of Users and Messages
 * @param channelData An array with the Channel name, the ID, and the amount of Users and Messages
 * @param fancy [OPTIONAL] If the fancy shorter format should be used :D
 */
export function createChannelsOverview(
  channelData: Array<[string, Snowflake, number, number]>,
  fancy: boolean = false,
): void {
  // Giving a nested array ensures that the lengths of the arrays match, and thus does't crash when they aren't

  uiManager.print('You are currently a member of these channels:');
  for (const channel of channelData) {
    const channelName = channel[0]!;
    const channelID = channel[1]!;
    const numberofUsers = channel[2]!.toString();
    const numberOfMessageChannel = channel[3]!.toString();

    const color = channelColor(channelID);
    //const s_Users = numberofUsers === '1' ? '' : 's';
    //const s_Messages = numberOfMessageChannel === '1' ? '' : 's';

    const prefix = ' • ';
    let suffix =
      // ' with ' +
      // numberofUsers +
      // ' User' +
      // s_Users +
      // ' and ' +
      // numberOfMessageChannel +
      // ' Message' +
      // s_Messages +
      ' ' + getPrintInColorStyleFormat(' (' + channelID.toString() + ')', color, 'fontSizeSmall');
    if (fancy) {
      suffix = ': ' + numberofUsers + '㋡ and ' + numberOfMessageChannel + '🖂';
    }
    uiManager.print(prefix + getPrintInColorStyleFormat(channelName, color, 'bold') + suffix);
  }
  uiManager.print('');
}

export function createInvitesOverview(channelData: Array<[string, Snowflake, string, string, Snowflake]>): void {
  // Giving a nested array ensures that the lengths of the arrays match, and thus does't crash when they aren't

  uiManager.print('You currently received the following invites:');
  for (const channel of channelData) {
    const channelName = channel[0]!;
    const channelID = channel[1]!;
    const inviting_username = channel[2]!;
    const inviting_email = channel[3]!;
    const inviting_userID = channel[3]!;

    const channel_color = channelColor(channelID);
    const user_color = userColor(inviting_userID);

    const prefix = ' • ';
    const text =
      getPrintInColorStyleFormat(inviting_username + ' (' + inviting_email + ')', user_color, 'bold') +
      ' to the channel: ';
    const suffix = getPrintInColorStyleFormat(channelName + ' (' + channelID.toString() + ')', channel_color, 'bold');
    uiManager.print(prefix + text + suffix);
  }
  uiManager.print('');
}

/**
 * This function creates an overview of all users in a channel in the console.
 * It prints the Channel name, and for each User the name, the ID, and Member/Moderator/Banned-status
 * @param channelName The name of the Channel
 * @param userData An array with the Username, the ID, and if they are Moderator and/or Banned
 * @param fancy [OPTIONAL] If the fancy shorter format should be used
 * @param showBanned [OPTIONAL] If the users that are banned from this channel should be displayed
 */
export function createParticipantsOverview(
  channelName: string,
  userData: Array<[string, Snowflake, boolean, boolean]>,
  fancy: boolean = false,
  showBanned: boolean = false,
) {
  const possibleColors = ['magenta', 'red', 'blue', 'green'];
  uiManager.print('These users are currently in ' + getPrintInColorStyleFormat(channelName, 'cyan', 'bold') + ':');
  for (let i = 0; i < userData.length; i++) {
    const user = userData[i]!;
    const color = possibleColors[i % possibleColors.length]!;

    const prefix = ' • ';
    let suffix = '';
    if (user[2]) {
      // Moderator-status
      suffix = fancy ? ' ' + getPrintInColorStyleFormat('★', 'yellow', 'bold') : ': Moderator';
    } else if (user[3]) {
      // Banned-status
      suffix = fancy ? ' ' + getPrintInColorStyleFormat('✖︎', 'red', 'bold') : ': Banned';
    } else {
      // Peasant-status
      suffix = fancy ? '' : ': Member';
    }
    // Append the ID when NOT Fancy (--f)
    suffix = fancy
      ? suffix
      : suffix + getPrintInColorStyleFormat(' (' + user[1].toString() + ')', color, 'fontSizeSmall');
    if (showBanned || !user[3]) {
      // If only the not-banned Users should be printed, they need to be not-banned
      uiManager.print(prefix + getPrintInColorStyleFormat(user[0], color, 'bold') + suffix);
    }
  }
  uiManager.print('');
}

export function printMakeModerator(
  channelName: string,
  channelID: Snowflake,
  newModerator: string,
  acceptingName: string,
) {
  const color = channelColor(channelID);
  const string =
    getPrintInColorStyleFormat(acceptingName, userColor(acceptingName), 'bold') +
    ' made ' +
    getPrintInColorStyleFormat(newModerator, userColor(newModerator), 'bold') +
    ' a moderator in ' +
    getPrintInColorStyleFormat(channelName, color) +
    ' ';
  // getPrintInColorStyleFormat('(' + channelID.toString() + ')', color, 'fontSizeSmall');
  return string;
}

export function printJoinRequestAccepted(
  channelName: string,
  channelID: Snowflake,
  joiningName: string,
  acceptingName: string,
): string {
  const color = channelColor(channelID);
  const string =
    getPrintInColorStyleFormat(acceptingName, userColor(acceptingName), 'bold') +
    ' accepted the joinrequest of ' +
    getPrintInColorStyleFormat(joiningName, userColor(acceptingName), 'bold') +
    ' in ' +
    getPrintInColorStyleFormat(channelName, color);
  // ' ' +
  // getPrintInColorStyleFormat('(' + channelID.toString() + ')', color, 'fontSizeSmall');
  return string;
}

export function printJoinRequestRejected(
  channelName: string,
  channelID: Snowflake,
  joiningName: string,
  rejectingName: string,
): string {
  const color = channelColor(channelID);
  const string =
    getPrintInColorStyleFormat(rejectingName, 'cyan', 'bold') +
    ' rejected the joinrequest of ' +
    getPrintInColorStyleFormat(joiningName, 'red', 'bold') +
    ' in ' +
    getPrintInColorStyleFormat(channelName, color) +
    ' ' +
    getPrintInColorStyleFormat('(' + channelID.toString() + ')', color, 'fontSizeSmall');
  return string;
}

export function printPersonalJoinRequestRejected(channelName: string, _channelID: Snowflake): string {
  const string =
    'Your joinrequest to ' +
    getPrintInColorStyleFormat(channelName, 'red') +
    // ' ' +
    // getPrintInColorStyleFormat('(' + channelID.toString() + ')', 'red', 'fontSizeSmall') +
    ' has been rejected.';
  return string;
}

export function printBan(channelName: string, channelID: Snowflake, bannedName: string, modName: string): string {
  //const color = channelColor(channelID);
  const string =
    getPrintInColorStyleFormat(modName, userColor(modName), 'bold') +
    ' banned ' +
    getPrintInColorStyleFormat(bannedName, userColor(bannedName), 'bold');
  // ' in ' +
  // getPrintInColorStyleFormat(channelName, color) +
  // ' ' +
  // getPrintInColorStyleFormat('(' + channelID.toString() + ')', color, 'fontSizeSmall');
  return string;
}

export function printPersonalBan(channelName: string, _channelID: Snowflake): string {
  const string = 'You have been banned from ' + getPrintInColorStyleFormat(channelName, 'red') + ' ';
  // getPrintInColorStyleFormat('(' + channelID.toString() + ')', 'red', 'fontSizeSmall');
  return string;
}

export function printUnBan(channelName: string, channelID: Snowflake, unbannedName: string, modName: string): string {
  const color = channelColor(channelID);
  const string =
    getPrintInColorStyleFormat(modName, userColor(modName), 'bold') +
    ' unbanned ' +
    getPrintInColorStyleFormat(unbannedName, userColor(unbannedName), 'bold') +
    ' in ' +
    getPrintInColorStyleFormat(channelName, color);
  // ' ' +
  // getPrintInColorStyleFormat('(' + channelID.toString() + ')', color, 'fontSizeSmall');
  return string;
}

export function printPersonalUnBan(channelName: string, channelID: Snowflake): string {
  const string = 'You were unbanned from ' + getPrintInColorStyleFormat(channelName, channelColor(channelID));
  // ' ' +
  // getPrintInColorStyleFormat('(' + channelID.toString() + ')', 'green', 'fontSizeSmall') +
  // ' has been lifted.';
  return string;
}

export function printRemoveMessages(
  channelName: string,
  channelID: Snowflake,
  removedName: string,
  moderatorName: string,
) {
  const color = channelColor(channelID);
  const string =
    getPrintInColorStyleFormat(moderatorName, userColor(moderatorName), 'bold') +
    ' removed all the messages sent by ' +
    getPrintInColorStyleFormat(removedName, 'red', 'bold') +
    ' in ' +
    getPrintInColorStyleFormat(channelName, color);
  // ' ' +
  // getPrintInColorStyleFormat('(' + channelID.toString() + ')', color, 'fontSizeSmall');
  return string;
}

export function printCreatedChannel(name: string, id: Snowflake): string {
  const color = channelColor(id);
  const string = 'Successfully created and switched to the channel ' + getPrintInColorStyleFormat(name, color, 'bold');
  return string;
}

// Not necessary
export function printActiveChannel(name: string, id: Snowflake) {
  const color = channelColor(id);
  const string =
    'You are currently active in ' +
    getPrintInColorStyleFormat(name, color, 'bold') +
    ' ' +
    getPrintInColorStyleFormat('(' + id.toString() + ')', color, 'fontSizeSmall');
  uiManager.print(string);
}

export function printReceivedJoinRequest(
  channelName: string,
  channelID: Snowflake,
  joiningName: string,
  _joiningID: Snowflake,
): string {
  const color = channelColor(channelID);
  const string =
    'New joinrequest in ' +
    getPrintInColorStyleFormat(channelName, color) +
    ' ' +
    // getPrintInColorStyleFormat('(' + channelID.toString() + ')', color, 'fontSizeSmall') +
    // ' > ' +
    getPrintInColorStyleFormat(joiningName, userColor(joiningName), 'bold') +
    // ' ' +
    // getPrintInColorStyleFormat('(' + joiningID.toString() + ')', 'white', 'fontSizeSmall') +
    ' wants to join!';
  return string;
}

export function printReceivedJoin(
  channelName: string,
  channelID: Snowflake,
  joiningName: string,
  _joiningID: Snowflake,
): string {
  const color = channelColor(channelID);
  return (
    'User ' +
    getPrintInColorStyleFormat(joiningName, userColor(joiningName), 'bold') +
    ' joined in ' +
    getPrintInColorStyleFormat(channelName, color)
  );
}

export function printReceivedLeave(channelName: string, channelID: Snowflake, username: string): string {
  const color = channelColor(channelID);
  return (
    'User ' +
    getPrintInColorStyleFormat(username, userColor(username), 'bold') +
    ' left ' +
    getPrintInColorStyleFormat(channelName, color)
  );
}

/**
export function createMessagesOverview(
  channel: Channel,
  messages: TextMessage[],
  users: User[],
  possibleColors: string[],
  channelColor: string,
) {
  dialogBox.log(' ' + getPrintInColorStyleFormat(channel.displayName, channelColor) + ' ');

  for (let i = 0; i++; i < channel.messagesIDs.length) {
    const message = messages[0]!; // TODO
    const userID = parseInt(''); // TODO
    const user = users[userID]!; // TODO
    const color = possibleColors[userID % possibleColors.length]!;

    const string = getPrintInColorStyleFormat(user.username, color, 'bold') + ': ' + message.text;
    dialogBox.log(string);
  }
}green
*/

export function printReceivedTextMessage(
  channelName: string,
  channelID: Snowflake,
  messageAuthor: string,
  messageContent: string,
) {
  const timestamp = new Date();
  let hours = String(timestamp.getHours());
  if (hours.length === 1) {
    hours = '0' + hours;
  }
  let minutes = String(timestamp.getMinutes());
  if (minutes.length === 1) {
    minutes = '0' + minutes;
  }
  const string =
    hours + ':' + minutes + ' ' + getPrintInColorStyleFormat(messageAuthor, userColor(messageAuthor), 'bold');
  uiManager.print(string);
  uiManager.print(messageContent);
  uiManager.print(' ');

  // const color = channelColor(channelID);
  // getPrintInColorStyleFormat('(' + channelID.toString() + ')', color, 'fontSizeSmall') +
  // ' < ' +
  // getPrintInColorStyleFormat(channelName, color)
  // getPrintInColorStyleFormat(messageAuthor, 'green', 'bold') +
  // ': ' +
  // messageContent;
}

export function printReceivedFileMessage(
  channelName: string,
  channelID: Snowflake,
  messageAuthor: string,
  fileIndex: Snowflake,
) {
  const timestamp = new Date();
  const hours = timestamp.getHours().toLocaleString('en-US', {
    minimumIntegerDigits: 2,
    useGrouping: false,
  });
  const minutes = timestamp.getMinutes().toLocaleString('en-US', {
    minimumIntegerDigits: 2,
    useGrouping: false,
  });
  const string =
    hours +
    ':' +
    minutes +
    ' ' +
    getPrintInColorStyleFormat(messageAuthor, userColor(messageAuthor), 'bold') +
    '\n' +
    'New file sent with fileID: ' +
    getPrintInColorStyleFormat(fileIndex.toString(), 'magenta');
  uiManager.print(string);
}

export function printLastMessagesOnSwitch(messageData: Array<MessageData>, myID: Snowflake | null) {
  for (const message of messageData) {
    const timestamp = new Date(extractTimestamp(message.id));
    const hours = timestamp.getHours().toLocaleString('en-US', {
      minimumIntegerDigits: 2,
      useGrouping: false,
    });
    const minutes = timestamp.getMinutes().toLocaleString('en-US', {
      minimumIntegerDigits: 2,
      useGrouping: false,
    });
    let printString = hours + ':' + minutes + ' ';
    if (message.type === 'file') {
      printString =
        printString +
        getPrintInColorStyleFormat(message.author, userColor(message.author), 'bold') +
        '\n' +
        'New file sent with fileID: ' +
        getPrintInColorStyleFormat(message.id.toString(), 'magenta') +
        '\n';
    } else {
      if (myID === message.authorID) {
        printString =
          '{right}' +
          printString +
          '{bold}{green-fg}You {/green-fg}{/bold}{/right}' +
          '\n' +
          '{right}' +
          message.message +
          '{/right}' +
          '\n';
      } else {
        printString =
          printString +
          getPrintInColorStyleFormat(message.author, userColor(message.author), 'bold') +
          '\n' +
          message.message +
          '\n';
      }
    }
    uiManager.print(printString);
  }
}

export function printDMRequest(
  channelName: string,
  channelID: Snowflake,
  inviting_username: string,
  email: string,
): string {
  const string1 =
    getPrintInColorStyleFormat(inviting_username, userColor(inviting_username), 'bold') +
    '(' +
    getPrintInColorStyleFormat(email, userColor(inviting_username), 'bold') +
    ')' +
    ' invited you for a DM in ' +
    getPrintInColorStyleFormat(channelName, channelColor(channelID), 'bold') +
    '. ';
  const string2 = 'Use /joinDM <email> to start chatting';
  return string1 + string2;
}

export function printDMRequestAccepted(
  channelName: string,
  channelID: Snowflake,
  joining_username: string,
  email: string,
): string {
  const string =
    getPrintInColorStyleFormat(joining_username, userColor(joining_username), 'bold') +
    '(' +
    getPrintInColorStyleFormat(email, userColor(joining_username), 'bold') +
    ')' +
    ' accepted your DM request in ' +
    getPrintInColorStyleFormat(channelName, channelColor(channelID), 'bold');
  return string;
}

export function printReceivedInvite(channelID: Snowflake, channelName: string, senderName: string) {
  const string =
    'Invite received from ' +
    getPrintInColorStyleFormat(senderName, userColor(senderName), 'bold') +
    ' for ' +
    getPrintInColorStyleFormat(channelName, channelColor(channelID));

  return string;
}

export function printMessageLookupResult(
  messageData: LookupMessageResult,
  myID: Snowflake | null,
  privateKey: Uint8Array | null,
) {
  for (const message of messageData) {
    const timestamp = new Date(extractTimestamp(message.id));
    const hours = timestamp.getHours().toLocaleString('en-US', {
      minimumIntegerDigits: 2,
      useGrouping: false,
    });
    const minutes = timestamp.getMinutes().toLocaleString('en-US', {
      minimumIntegerDigits: 2,
      useGrouping: false,
    });
    let printString = OPEN_GRAY + hours + ':' + minutes + ' ';
    if (message.message_type === 'FileMessage') {
      printString =
        printString +
        '{bold}' +
        message.senderNick +
        '{/bold}' +
        CLOSE_GRAY +
        '\n' +
        OPEN_GRAY +
        'New file sent with fileID: ' +
        message.id.toString() +
        CLOSE_GRAY +
        '\n {/}';
      uiManager.print(printString);
    } else {
      // It is a TextMessage or a DirectMessage
      let messageContent: string | null = null;
      if (message.message_type === 'TextMessage') {
        messageContent = message.text;
      } else {
        try {
          messageContent = decryptMessage(privateKey as Uint8Array, message.public_key, message.message);
        } catch (e) {
          messageContent = null;
          printServerResponse('Decryption failed');
        }
      }
      if (messageContent !== null) {
        if (myID === message.senderID) {
          printString =
            '{right}' +
            OPEN_GRAY +
            printString +
            '{bold}You {/bold}' +
            CLOSE_GRAY +
            '{/right}\n' +
            '{right}' +
            OPEN_GRAY +
            messageContent +
            CLOSE_GRAY +
            '{/right}\n {/}';
        } else {
          printString =
            OPEN_GRAY +
            printString +
            '{bold}' +
            message.senderNick +
            '{/bold}' +
            CLOSE_GRAY +
            '\n' +
            OPEN_GRAY +
            messageContent +
            CLOSE_GRAY +
            '\n {/}';
        }

        uiManager.print(printString);
      }
    }
  }
}

/**
 * Chooses a color for the Channel based on the ID
 * @param channelID
 */
function channelColor(channelID: Snowflake): string {
  // Red reserved for Server, green reserved for user
  const possibleColors: Array<string> = ['magenta', 'yellow', 'blue', 'cyan'];
  const index: bigint = (channelID >> 16n) % BigInt(possibleColors.length);
  return possibleColors[Number(index)]!;
}

function userColor(text: string): string {
  // Simple hashing algorithm
  let hash = 0,
    i,
    chr;
  for (i = 0; i < text.length; i++) {
    chr = text.charCodeAt(i);
    hash = (hash << 5) - hash + chr;
    hash |= 0; // Convert to 32bit integer
  }
  hash = Math.abs(hash);
  const possibleColors: Array<string> = ['magenta', 'yellow', 'blue', 'cyan'];
  const index = hash % possibleColors.length;
  return possibleColors[index]!;
}
