import readline from 'node:readline';

/**
 * TODO:
 *      -Crash with commands with no arguments
 *      -clear right side of line <channelID> -> <email>
 */
export function printArguments(command: string, rl: readline.Interface): void {
  const spaces = 1;
  const args = getArguments(command);
  if (spaces - 1 < args.length) {
    const arg = args.at(spaces - 1);
    let messageLength = 0;

    process.stdout.write('  \x1b[2m' + arg + '\x1b[0m');
    // Gevaarlijke line!!!
    messageLength = arg!.length + 2;
    readline.moveCursor(process.stdout, -messageLength, 0);
  }
  return;

  function getArguments(command: string): string[] {
    switch (command) {
      case '/signup': {
        return ['<email>', '<nickname>', '<password>'];
      }
      case '/login': {
        return ['<email>', '<password>'];
      }
      case '/create': {
        return ['<channelID>', '<ChannelName>'];
      }
      case '/joinRequest': {
        return ['<channelID>'];
      }
      case '/acceptRequest': {
        return ['<channelID>', '<email>'];
      }
      case '/rejectRequest': {
        return ['<channelID>', '<email>'];
      }
      case '/switch': {
        return ['<channelID>'];
      }
      case '/alive': {
        return ['<channelID>'];
      }
      case '/showParticipants': {
        return ['<channelID>'];
      }
      case '/sendfile': {
        return ['<filepath>'];
      }
      case '/askfile': {
        return ['<fileID>'];
      }
      case '/lookup': {
        return ['<Date>'];
      }
      case '/muteChannel': {
        return ['<channelID>'];
      }
      case '/unmuteChannel': {
        return ['<channelID>'];
      }
      case '/muteUser': {
        return ['<userID>'];
      }
      case '/unmuteUser': {
        return ['<userID>'];
      }
      case '/makemoderator': {
        return ['<channelID>', '<email>'];
      }
      case '/ban': {
        return ['<channelID>', '<email>'];
      }
      case '/unban': {
        return ['<channelID>', '<email>'];
      }
      case '/removemessages': {
        return ['<channelID>', '<email>'];
      }
      default: {
        return [];
      }
    }
  }
}
