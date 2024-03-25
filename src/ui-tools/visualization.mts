// @author Thomas Borry
// 2023-11-27

//import { Channel } from '../chat-server/channel.mjs';
import { getPrintInColorStyleFormat } from './print-color.mjs';
//import { TextMessage } from '../chat-server/message.mjs';
//import { User } from '../chat-server/user.mjs';
import type { Snowflake } from '../protocol/common.mjs';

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

  console.log('You are currently a member of these channels:');
  for (const channel of channelData) {
    const channelName = channel[0]!;
    const channelID = channel[1]!;
    const numberofUsers = channel[2]!.toString();
    const numberOfMessageChannel = channel[3]!.toString();

    const color = channelColor(channelID);
    const s_Users = numberofUsers === '1' ? '' : 's';
    const s_Messages = numberOfMessageChannel === '1' ? '' : 's';

    const prefix = ' - ';
    let suffix =
      ' with ' +
      numberofUsers +
      ' User' +
      s_Users +
      ' and ' +
      numberOfMessageChannel +
      ' Message' +
      s_Messages +
      getPrintInColorStyleFormat(' (' + channelID.toString() + ')', color, 'fontSizeSmall');
    if (fancy) {
      suffix = ': ' + numberofUsers + '㋡ and ' + numberOfMessageChannel + '🖂';
    }
    console.log(prefix + getPrintInColorStyleFormat(channelName, color, 'bold') + suffix);
  }
  console.log('');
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
  console.log('These users are currently in ' + getPrintInColorStyleFormat(channelName, 'cyan', 'bold') + ':');
  for (let i = 0; i < userData.length; i++) {
    const user = userData[i]!;
    const color = possibleColors[i % possibleColors.length]!;

    const prefix = ' - ';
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
      console.log(prefix + getPrintInColorStyleFormat(user[0], color, 'bold') + suffix);
    }
  }
  console.log('');
}

export function printMakeModerator(
  channelName: string,
  channelID: Snowflake,
  newModerator: string,
  acceptingName: string,
) {
  const color = channelColor(channelID);
  const string =
    getPrintInColorStyleFormat(acceptingName, 'cyan', 'bold') +
    ' made ' +
    getPrintInColorStyleFormat(newModerator, 'green', 'bold') +
    ' a moderator in ' +
    getPrintInColorStyleFormat(channelName, color, 'underline') +
    ' ' +
    getPrintInColorStyleFormat('(' + channelID.toString() + ')', color, 'fontSizeSmall');
  console.log(string);
}

export function printJoinRequestAccepted(
  channelName: string,
  channelID: Snowflake,
  joiningName: string,
  acceptingName: string,
) {
  const color = channelColor(channelID);
  const string =
    getPrintInColorStyleFormat(acceptingName, 'cyan', 'bold') +
    ' accepted the joinrequest of ' +
    getPrintInColorStyleFormat(joiningName, 'green', 'bold') +
    ' in ' +
    getPrintInColorStyleFormat(channelName, color, 'underline') +
    ' ' +
    getPrintInColorStyleFormat('(' + channelID.toString() + ')', color, 'fontSizeSmall');
  console.log(string);
}

export function printJoinRequestRejected(
  channelName: string,
  channelID: Snowflake,
  joiningName: string,
  rejectingName: string,
) {
  const color = channelColor(channelID);
  const string =
    getPrintInColorStyleFormat(rejectingName, 'cyan', 'bold') +
    ' rejected the joinrequest of ' +
    getPrintInColorStyleFormat(joiningName, 'red', 'bold') +
    ' in ' +
    getPrintInColorStyleFormat(channelName, color, 'underline') +
    ' ' +
    getPrintInColorStyleFormat('(' + channelID.toString() + ')', color, 'fontSizeSmall');
  console.log(string);
}

export function printPersonalJoinRequestRejected(channelName: string, channelID: Snowflake) {
  const string =
    'Your joinrequest to ' +
    getPrintInColorStyleFormat(channelName, 'red', 'underline') +
    ' ' +
    getPrintInColorStyleFormat('(' + channelID.toString() + ')', 'red', 'fontSizeSmall') +
    ' has been rejected.';
  console.log(string);
}

export function printBan(channelName: string, channelID: Snowflake, bannedName: string, modName: string) {
  const color = channelColor(channelID);
  const string =
    getPrintInColorStyleFormat(modName, 'cyan', 'bold') +
    ' banned ' +
    getPrintInColorStyleFormat(bannedName, 'red', 'bold') +
    ' in ' +
    getPrintInColorStyleFormat(channelName, color, 'underline') +
    ' ' +
    getPrintInColorStyleFormat('(' + channelID.toString() + ')', color, 'fontSizeSmall');
  console.log(string);
}

export function printPersonalBan(channelName: string, channelID: Snowflake) {
  const string =
    'You have been banned from ' +
    getPrintInColorStyleFormat(channelName, 'red', 'underline') +
    ' ' +
    getPrintInColorStyleFormat('(' + channelID.toString() + ')', 'red', 'fontSizeSmall');
  console.log(string);
}

export function printUnBan(channelName: string, channelID: Snowflake, unbannedName: string, modName: string) {
  const color = channelColor(channelID);
  const string =
    getPrintInColorStyleFormat(modName, 'cyan', 'bold') +
    ' lifted the ban of ' +
    getPrintInColorStyleFormat(unbannedName, 'green', 'bold') +
    ' in ' +
    getPrintInColorStyleFormat(channelName, color, 'underline') +
    ' ' +
    getPrintInColorStyleFormat('(' + channelID.toString() + ')', color, 'fontSizeSmall');
  console.log(string);
}

export function printPersonalUnBan(channelName: string, channelID: Snowflake) {
  const string =
    'Your ban from ' +
    getPrintInColorStyleFormat(channelName, 'green', 'underline') +
    ' ' +
    getPrintInColorStyleFormat('(' + channelID.toString() + ')', 'green', 'fontSizeSmall') +
    ' has been lifted.';
  console.log(string);
}

export function printRemoveMessages(
  channelName: string,
  channelID: Snowflake,
  removedName: string,
  moderatorName: string,
) {
  const color = channelColor(channelID);
  const string =
    getPrintInColorStyleFormat(moderatorName, 'cyan', 'bold') +
    ' removed all the messages sent by ' +
    getPrintInColorStyleFormat(removedName, 'red', 'bold') +
    ' in ' +
    getPrintInColorStyleFormat(channelName, color, 'underline') +
    ' ' +
    getPrintInColorStyleFormat('(' + channelID.toString() + ')', color, 'fontSizeSmall');
  console.log(string);
}

export function printCreatedChannel(name: string, id: Snowflake) {
  const color = channelColor(id);
  const string =
    'Successfully created and switched to the channel ' +
    getPrintInColorStyleFormat(name, color, 'bold') +
    ' ' +
    getPrintInColorStyleFormat('(' + id.toString() + ')', color, 'fontSizeSmall');
  console.log(string);
}

export function printActiveChannel(name: string, id: Snowflake) {
  const color = channelColor(id);
  const string =
    'You are currently active in ' +
    getPrintInColorStyleFormat(name, color, 'bold') +
    ' ' +
    getPrintInColorStyleFormat('(' + id.toString() + ')', color, 'fontSizeSmall');
  console.log(string);
}

export function printReceivedJoinRequest(
  channelName: string,
  channelID: Snowflake,
  joiningName: string,
  joiningID: Snowflake,
) {
  const color = channelColor(channelID);
  const string =
    'New joinrequest in ' +
    getPrintInColorStyleFormat(channelName, color, 'underline') +
    ' ' +
    getPrintInColorStyleFormat('(' + channelID.toString() + ')', color, 'fontSizeSmall') +
    ' > ' +
    getPrintInColorStyleFormat(joiningName, 'green', 'bold') +
    ' ' +
    getPrintInColorStyleFormat('(' + joiningID.toString() + ')', 'green', 'fontSizeSmall') +
    ' wants to join!';
  console.log(string);
}

/**
export function createMessagesOverview(
  channel: Channel,
  messages: TextMessage[],
  users: User[],
  possibleColors: string[],
  channelColor: string,
) {
  console.log(' ' + getPrintInColorStyleFormat(channel.displayName, channelColor, 'underline') + ' ');

  for (let i = 0; i++; i < channel.messagesIDs.length) {
    const message = messages[0]!; // TODO
    const userID = parseInt(''); // TODO
    const user = users[userID]!; // TODO
    const color = possibleColors[userID % possibleColors.length]!;

    const string = getPrintInColorStyleFormat(user.username, color, 'bold') + ': ' + message.text;
    console.log(string);
  }
}
*/

export function printReceivedTextMessage(
  channelName: string,
  channelID: Snowflake,
  messageAuthor: string,
  messageContent: string,
) {
  const color = channelColor(channelID);
  const string =
    getPrintInColorStyleFormat(channelName, color, 'underline') +
    ' ' +
    getPrintInColorStyleFormat('(' + channelID.toString() + ')', color, 'fontSizeSmall') +
    ' < ' +
    getPrintInColorStyleFormat(messageAuthor, 'green', 'bold') +
    ': ' +
    messageContent;
  console.log(string);
}

export function printReceivedFileMessage(
  channelName: string,
  channelID: Snowflake,
  messageAuthor: string,
  fileIndex: Snowflake,
) {
  const color = channelColor(channelID);
  const string =
    'New file sent in ' +
    getPrintInColorStyleFormat(channelName, color, 'underline') +
    ' ' +
    getPrintInColorStyleFormat('(' + channelID.toString() + ')', color, 'fontSizeSmall') +
    ' < ' +
    getPrintInColorStyleFormat(messageAuthor, 'green', 'bold') +
    ': Download the file with /askfile and ID ' +
    getPrintInColorStyleFormat(fileIndex.toString(), 'magenta');
  console.log(string);
}

/**
 * Chooses a color for the Channel based on the ID
 * @param channelID
 */
function channelColor(channelID: Snowflake): string {
  const possibleColors: Array<string> = ['magenta', 'red', 'blue', 'green'];
  const index: bigint = (channelID >> 16n) % BigInt(possibleColors.length);
  return possibleColors[Number(index)]!;
}
