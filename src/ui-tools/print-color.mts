// @author Thomas Borry
// 2023-11-27

import type { Snowflake } from '../protocol/common.mjs';

// ANSI escape codes for colors in hexadicmal
const colors = new Map([
  ['reset', '\x1b[0m'],
  ['black', '\x1b[30m'],
  ['red', '\x1b[31m'],
  ['green', '\x1b[32m'],
  ['yellow', '\x1b[33m'],
  ['blue', '\x1b[34m'],
  ['magenta', '\x1b[35m'],
  ['cyan', '\x1b[36m'],
  ['white', '\x1b[37m'],
]);

const styles = new Map([
  ['reset', '\x1b[0m'],
  ['bold', '\x1b[1m'],
  ['fontSizeSmall', '\x1b[2m'],
  ['italic', '\x1b[3m'],
  ['underline', '\x1b[4m'],
]);

/*
 * This functions prints a Channel name in a certain style between a given prefix and suffix.
 * It prints a given string in the console in a certain color and style. If the color or style doesn't exists, it will use the default settings.
 */
export function printChannelInColorStyle(
  channelName: string,
  color: string,
  style: string,
  prefix: string,
  suffix: string,
) {
  // Sorry Thomas, Ik heb deze functie een beetje aangepast om wat meer vrijheid te geven aan de caller -. Tom
  // PS. Waarom is deze file 500 lijnen lang o_O

  const selectedColor = colors.get(color) || colors.get('reset');
  const selectedStyle = styles.get(style) || colors.get('reset');

  // Print the text and reset the color afterwards to default
  console.log(`${prefix}${selectedColor}${selectedStyle}${channelName}${colors.get('reset')}${suffix}`);
}

/*
 * This functions prints a User data in a certain style between a given prefix and suffix.
 * It prints a given string in the console in a certain color and style. If the color or style doesn't exists, it will use the default settings.
 */
export function printUserInColorStyle(userName: string, color: string, style: string, prefix: string, suffix: string) {
  const selectedColor = colors.get(color) || colors.get('reset');
  const selectedStyle = styles.get(style) || colors.get('reset');

  // Print the text and reset the color afterwards to default
  console.log(`${prefix}${selectedColor}${selectedStyle}${userName}${colors.get('reset')}${suffix}`);
}

/*
 * This functions needs to print a text message in a certain style.
 * It prints a given string in the console in a certain color, style and backgroundcolor. If the color or style doesn't exists, it will use the default settings.
 */
export function printMessageInColorStyle(
  userName: string,
  color: string,
  style: string,
  message: string,
  backgroundColor: string,
) {
  // ANSI escape codes for colors
  const colors = new Map([
    ['reset', '\x1b[0m'],
    ['black', '\x1b[30m'],
    ['red', '\x1b[31m'],
    ['green', '\x1b[32m'],
    ['yellow', '\x1b[33m'],
    ['blue', '\x1b[34m'],
    ['magenta', '\x1b[35m'],
    ['cyan', '\x1b[36m'],
    ['white', '\x1b[37m'],
  ]);

  const styles = new Map([
    ['reset', '\x1b[0m'],
    ['bold', '\x1b[1m'],
    ['fontSizeSmall', '\x1b[2m'],
    ['italic', '\x1b[3m'],
    ['underline', '\x1b[4m'],
  ]);

  const backgroundColors = new Map([
    ['reset', '\u001b[40m'],
    ['bright green', '\u001b[42;1m'],
    ['bright blue', '\u001b[44;1m'],
    ['bright magenta', '\u001b[45;1m'],
    ['bright cyan', '\u001b[46;1m'],
  ]);

  const selectedColor = colors.get(color) || colors.get('reset');
  const selectedStyle = styles.get(style) || colors.get('reset');
  const selectBackgroundColor = backgroundColors.get(backgroundColor) || backgroundColors.get('reset');
  message = ': ' + message;

  // Print the text and reset the color afterwards to default
  console.log(
    `${selectBackgroundColor}${selectedColor}${selectedStyle}${userName}${colors.get(
      'reset',
    )}${message}${backgroundColors.get('reset')}`,
  );
}

export function createFileMessageInColorStyle(
  channelName: string,
  channelID: Snowflake,
  color: string,
  style: string,
  MessageAuthor: string,
  FileID: Snowflake,
) {
  const colors = new Map([
    ['reset', '\x1b[0m'],
    ['black', '\x1b[30m'],
    ['red', '\x1b[31m'],
    ['green', '\x1b[32m'],
    ['yellow', '\x1b[33m'],
    ['blue', '\x1b[34m'],
    ['magenta', '\x1b[35m'],
    ['cyan', '\x1b[36m'],
    ['white', '\x1b[37m'],
  ]);
  const styles = new Map([
    ['reset', '\x1b[0m'],
    ['bold', '\x1b[1m'],
    ['fontSizeSmall', '\x1b[2m'],
    ['italic', '\x1b[3m'],
    ['underline', '\x1b[4m'],
  ]);

  const backgroundColors = new Map([
    ['reset', '\u001b[40m'],
    ['bright green', '\u001b[42;1m'],
    ['bright blue', '\u001b[44;1m'],
    ['bright magenta', '\u001b[45;1m'],
    ['bright cyan', '\u001b[46;1m'],
  ]);

  const selectedColor = colors.get(color) || colors.get('reset');
  const selectedStyle = styles.get(style) || colors.get('reset');

  console.log(
    `${'New file send in '}${selectedColor}${selectedStyle}${channelName}${colors.get('reset')}${
      ' (channel ID ' + channelID + ')' + ' < ' + MessageAuthor + ': Download the file with ID = ' + FileID.toString()
    }`,
  );
}

export function createTextMessageInColorStyle(
  channelName: string,
  channelID: Snowflake,
  color: string,
  style: string,
  MessageAuthor: string,
  MessageContent: string,
) {
  const colors = new Map([
    ['reset', '\x1b[0m'],
    ['black', '\x1b[30m'],
    ['red', '\x1b[31m'],
    ['green', '\x1b[32m'],
    ['yellow', '\x1b[33m'],
    ['blue', '\x1b[34m'],
    ['magenta', '\x1b[35m'],
    ['cyan', '\x1b[36m'],
    ['white', '\x1b[37m'],
  ]);
  const styles = new Map([
    ['reset', '\x1b[0m'],
    ['bold', '\x1b[1m'],
    ['fontSizeSmall', '\x1b[2m'],
    ['italic', '\x1b[3m'],
    ['underline', '\x1b[4m'],
  ]);

  const backgroundColors = new Map([
    ['reset', '\u001b[40m'],
    ['bright green', '\u001b[42;1m'],
    ['bright blue', '\u001b[44;1m'],
    ['bright magenta', '\u001b[45;1m'],
    ['bright cyan', '\u001b[46;1m'],
  ]);

  const selectedColor = colors.get(color) || colors.get('reset');
  const selectedStyle = styles.get(style) || colors.get('reset');

  console.log(
    `${selectedColor}${selectedStyle}${channelName}${colors.get('reset')}${
      ' (' + channelID + ')' + ' < ' + MessageAuthor + ': ' + MessageContent
    }`,
  );
}

export function createJoinRequestInColorStyle(
  channelName: string,
  channelID: Snowflake,
  color: string,
  style: string,
  joiningEmail: Snowflake,
) {
  const colors = new Map([
    ['reset', '\x1b[0m'],
    ['black', '\x1b[30m'],
    ['red', '\x1b[31m'],
    ['green', '\x1b[32m'],
    ['yellow', '\x1b[33m'],
    ['blue', '\x1b[34m'],
    ['magenta', '\x1b[35m'],
    ['cyan', '\x1b[36m'],
    ['white', '\x1b[37m'],
  ]);
  const styles = new Map([
    ['reset', '\x1b[0m'],
    ['bold', '\x1b[1m'],
    ['fontSizeSmall', '\x1b[2m'],
    ['italic', '\x1b[3m'],
    ['underline', '\x1b[4m'],
  ]);

  const backgroundColors = new Map([
    ['reset', '\u001b[40m'],
    ['bright green', '\u001b[42;1m'],
    ['bright blue', '\u001b[44;1m'],
    ['bright magenta', '\u001b[45;1m'],
    ['bright cyan', '\u001b[46;1m'],
  ]);

  const selectedColor = colors.get(color) || colors.get('reset');
  const selectedStyle = styles.get(style) || colors.get('reset');

  console.log(
    `${'New join request in '}${selectedColor}${selectedStyle}${channelName}${colors.get('reset')}${
      ' (channel ID ' + channelID + ') <'
    } ${joiningEmail} ${'wants to join'}`,
  );
}

export function createJoinRequestAcceptedInColorStyle(
  channelName: string,
  channelID: Snowflake,
  color: string,
  style: string,
  joiningEmail: Snowflake,
  acceptinName: string,
) {
  const colors = new Map([
    ['reset', '\x1b[0m'],
    ['black', '\x1b[30m'],
    ['red', '\x1b[31m'],
    ['green', '\x1b[32m'],
    ['yellow', '\x1b[33m'],
    ['blue', '\x1b[34m'],
    ['magenta', '\x1b[35m'],
    ['cyan', '\x1b[36m'],
    ['white', '\x1b[37m'],
  ]);
  const styles = new Map([
    ['reset', '\x1b[0m'],
    ['bold', '\x1b[1m'],
    ['fontSizeSmall', '\x1b[2m'],
    ['italic', '\x1b[3m'],
    ['underline', '\x1b[4m'],
  ]);

  const backgroundColors = new Map([
    ['reset', '\u001b[40m'],
    ['bright green', '\u001b[42;1m'],
    ['bright blue', '\u001b[44;1m'],
    ['bright magenta', '\u001b[45;1m'],
    ['bright cyan', '\u001b[46;1m'],
  ]);

  const selectedColor = colors.get(color) || colors.get('reset');
  const selectedStyle = styles.get(style) || colors.get('reset');

  console.log(
    `${acceptinName} ${'accepted'} ${joiningEmail} ${'to join in '}${selectedColor}${selectedStyle}${channelName}${colors.get(
      'reset',
    )}${' (channel ID ' + channelID + ')'}`,
  );
}
export function createJoinRequestRejectedInColorStyle(
  channelName: string,
  channelID: Snowflake,
  color: string,
  style: string,
  joiningEmail: Snowflake,
  rejectingName: string,
) {
  const colors = new Map([
    ['reset', '\x1b[0m'],
    ['black', '\x1b[30m'],
    ['red', '\x1b[31m'],
    ['green', '\x1b[32m'],
    ['yellow', '\x1b[33m'],
    ['blue', '\x1b[34m'],
    ['magenta', '\x1b[35m'],
    ['cyan', '\x1b[36m'],
    ['white', '\x1b[37m'],
  ]);
  const styles = new Map([
    ['reset', '\x1b[0m'],
    ['bold', '\x1b[1m'],
    ['fontSizeSmall', '\x1b[2m'],
    ['italic', '\x1b[3m'],
    ['underline', '\x1b[4m'],
  ]);

  const backgroundColors = new Map([
    ['reset', '\u001b[40m'],
    ['bright green', '\u001b[42;1m'],
    ['bright blue', '\u001b[44;1m'],
    ['bright magenta', '\u001b[45;1m'],
    ['bright cyan', '\u001b[46;1m'],
  ]);

  const selectedColor = colors.get(color) || colors.get('reset');
  const selectedStyle = styles.get(style) || colors.get('reset');

  console.log(
    `${rejectingName} ${'rejected'} ${joiningEmail} ${'to join in '}${selectedColor}${selectedStyle}${channelName}${colors.get(
      'reset',
    )}${' (channel ID ' + channelID + ')'}`,
  );
}
export function createPersonalJoinRequestRejectedInColorStyle(
  channelName: string,
  channelID: Snowflake,
  style: string,
  joiningEmail: Snowflake,
  rejectingName: string,
) {
  const colors = new Map([
    ['reset', '\x1b[0m'],
    ['black', '\x1b[30m'],
    ['red', '\x1b[31m'],
    ['green', '\x1b[32m'],
    ['yellow', '\x1b[33m'],
    ['blue', '\x1b[34m'],
    ['magenta', '\x1b[35m'],
    ['cyan', '\x1b[36m'],
    ['white', '\x1b[37m'],
  ]);
  const styles = new Map([
    ['reset', '\x1b[0m'],
    ['bold', '\x1b[1m'],
    ['fontSizeSmall', '\x1b[2m'],
    ['italic', '\x1b[3m'],
    ['underline', '\x1b[4m'],
  ]);

  const backgroundColors = new Map([
    ['reset', '\u001b[40m'],
    ['bright green', '\u001b[42;1m'],
    ['bright blue', '\u001b[44;1m'],
    ['bright magenta', '\u001b[45;1m'],
    ['bright cyan', '\u001b[46;1m'],
  ]);

  const selectedColor = colors.get('red') || colors.get('reset');
  const selectedStyle = styles.get(style) || colors.get('reset');

  console.log(
    `${rejectingName} ${'rejected your request to join in '}${selectedColor}${selectedStyle}${channelName}${colors.get(
      'reset',
    )}${' (channel ID ' + channelID + ')'}`,
  );
}

export function printUsersColorStyle(
  emails: Snowflake[],
  names: string[],
  moderators: Set<Snowflake>,
  possibleColors: string[],
  style: string,
) {
  // ANSI escape codes for colors
  const colors = new Map([
    ['reset', '\x1b[0m'],
    ['black', '\x1b[30m'],
    ['red', '\x1b[31m'],
    ['green', '\x1b[32m'],
    ['yellow', '\x1b[33m'],
    ['blue', '\x1b[34m'],
    ['magenta', '\x1b[35m'],
    ['cyan', '\x1b[36m'],
    ['white', '\x1b[37m'],
  ]);

  const styles = new Map([
    ['reset', '\x1b[0m'],
    ['bold', '\x1b[1m'],
    ['fontSizeSmall', '\x1b[2m'],
    ['italic', '\x1b[3m'],
    ['underline', '\x1b[4m'],
  ]);

  const backgroundColors = new Map([
    ['reset', '\u001b[40m'],
    ['bright green', '\u001b[42;1m'],
    ['bright blue', '\u001b[44;1m'],
    ['bright magenta', '\u001b[45;1m'],
    ['bright cyan', '\u001b[46;1m'],
  ]);

  const selectedStyle = styles.get(style) || colors.get('reset');
  //const selectBackgroundColor = backgroundColors.get(backgroundColor) || backgroundColors.get('reset');

  let is_moderator = '';
  for (let i = 0; i < emails.length; i++) {
    const color = possibleColors[i % possibleColors.length]!;
    const selectedColor = colors.get(color) || colors.get('reset');
    if (moderators.has(emails[i]!)) {
      is_moderator = 'moderator';
    } else {
      is_moderator = 'member';
    }
    console.log(
      `${selectedColor}${selectedStyle}${names[i]}${colors.get('reset')} ${'('}${emails[i]}${'):'} ${is_moderator}`,
    );
  }
}

export function printMakeModeratorInColorStyle(
  channelName: string,
  channelID: Snowflake,
  color: string,
  style: string,
  newModerator: string,
  acceptinName: string,
) {
  const colors = new Map([
    ['reset', '\x1b[0m'],
    ['black', '\x1b[30m'],
    ['red', '\x1b[31m'],
    ['green', '\x1b[32m'],
    ['yellow', '\x1b[33m'],
    ['blue', '\x1b[34m'],
    ['magenta', '\x1b[35m'],
    ['cyan', '\x1b[36m'],
    ['white', '\x1b[37m'],
  ]);
  const styles = new Map([
    ['reset', '\x1b[0m'],
    ['bold', '\x1b[1m'],
    ['fontSizeSmall', '\x1b[2m'],
    ['italic', '\x1b[3m'],
    ['underline', '\x1b[4m'],
  ]);

  const backgroundColors = new Map([
    ['reset', '\u001b[40m'],
    ['bright green', '\u001b[42;1m'],
    ['bright blue', '\u001b[44;1m'],
    ['bright magenta', '\u001b[45;1m'],
    ['bright cyan', '\u001b[46;1m'],
  ]);

  const selectedColor = colors.get(color) || colors.get('reset');
  const selectedStyle = styles.get(style) || colors.get('reset');

  console.log(
    `${acceptinName} ${'made'} ${newModerator} ${'a moderator in '}${selectedColor}${selectedStyle}${channelName}${colors.get(
      'reset',
    )}${' (channel ID ' + channelID + ')'}`,
  );
}

export function printBanInColorStyle(
  channelName: string,
  channelID: Snowflake,
  color: string,
  style: string,
  ban: string,
  acceptinName: string,
) {
  const colors = new Map([
    ['reset', '\x1b[0m'],
    ['black', '\x1b[30m'],
    ['red', '\x1b[31m'],
    ['green', '\x1b[32m'],
    ['yellow', '\x1b[33m'],
    ['blue', '\x1b[34m'],
    ['magenta', '\x1b[35m'],
    ['cyan', '\x1b[36m'],
    ['white', '\x1b[37m'],
  ]);
  const styles = new Map([
    ['reset', '\x1b[0m'],
    ['bold', '\x1b[1m'],
    ['fontSizeSmall', '\x1b[2m'],
    ['italic', '\x1b[3m'],
    ['underline', '\x1b[4m'],
  ]);

  const backgroundColors = new Map([
    ['reset', '\u001b[40m'],
    ['bright green', '\u001b[42;1m'],
    ['bright blue', '\u001b[44;1m'],
    ['bright magenta', '\u001b[45;1m'],
    ['bright cyan', '\u001b[46;1m'],
  ]);

  const selectedColor = colors.get(color) || colors.get('reset');
  const selectedStyle = styles.get(style) || colors.get('reset');

  console.log(
    `${acceptinName} ${'banned'} ${ban} ${'in '}${selectedColor}${selectedStyle}${channelName}${colors.get('reset')}${
      ' (channel ID ' + channelID + ')'
    }`,
  );
}

export function printUnBanInColorStyle(
  channelName: string,
  channelID: Snowflake,
  color: string,
  style: string,
  unBan: string,
  acceptinName: string,
) {
  const colors = new Map([
    ['reset', '\x1b[0m'],
    ['black', '\x1b[30m'],
    ['red', '\x1b[31m'],
    ['green', '\x1b[32m'],
    ['yellow', '\x1b[33m'],
    ['blue', '\x1b[34m'],
    ['magenta', '\x1b[35m'],
    ['cyan', '\x1b[36m'],
    ['white', '\x1b[37m'],
  ]);
  const styles = new Map([
    ['reset', '\x1b[0m'],
    ['bold', '\x1b[1m'],
    ['fontSizeSmall', '\x1b[2m'],
    ['italic', '\x1b[3m'],
    ['underline', '\x1b[4m'],
  ]);

  const backgroundColors = new Map([
    ['reset', '\u001b[40m'],
    ['bright green', '\u001b[42;1m'],
    ['bright blue', '\u001b[44;1m'],
    ['bright magenta', '\u001b[45;1m'],
    ['bright cyan', '\u001b[46;1m'],
  ]);

  const selectedColor = colors.get(color) || colors.get('reset');
  const selectedStyle = styles.get(style) || colors.get('reset');

  console.log(
    `${acceptinName} ${'unbanned'} ${unBan} ${'in '}${selectedColor}${selectedStyle}${channelName}${colors.get(
      'reset',
    )}${' (channel ID ' + channelID + ')'}`,
  );
}

export function printRemoveMessagesInColorStyle(
  channelName: string,
  channelID: Snowflake,
  color: string,
  style: string,
  removed: string,
  acceptinName: string,
) {
  const colors = new Map([
    ['reset', '\x1b[0m'],
    ['black', '\x1b[30m'],
    ['red', '\x1b[31m'],
    ['green', '\x1b[32m'],
    ['yellow', '\x1b[33m'],
    ['blue', '\x1b[34m'],
    ['magenta', '\x1b[35m'],
    ['cyan', '\x1b[36m'],
    ['white', '\x1b[37m'],
  ]);
  const styles = new Map([
    ['reset', '\x1b[0m'],
    ['bold', '\x1b[1m'],
    ['fontSizeSmall', '\x1b[2m'],
    ['italic', '\x1b[3m'],
    ['underline', '\x1b[4m'],
  ]);

  const backgroundColors = new Map([
    ['reset', '\u001b[40m'],
    ['bright green', '\u001b[42;1m'],
    ['bright blue', '\u001b[44;1m'],
    ['bright magenta', '\u001b[45;1m'],
    ['bright cyan', '\u001b[46;1m'],
  ]);

  const selectedColor = colors.get(color) || colors.get('reset');
  const selectedStyle = styles.get(style) || colors.get('reset');

  console.log(
    `${acceptinName} ${'removed all messages of'} ${removed} ${'in '}${selectedColor}${selectedStyle}${channelName}${colors.get(
      'reset',
    )}${' (channel ID ' + channelID + ')'}`,
  );
}
