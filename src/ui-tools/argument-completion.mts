import readline from 'node:readline';

/**
 * Prints the arguments for the current command so that the user knows what to enter.
 */
export function printArguments(command: string, rl: readline.Interface): void {
  const numberOfSpaces = rl.line.split(' ').length - 1;
  const wordCount = rl.line.trim().split(/\s+/).length;
  const args = getArguments(command);

  // The program only prints the next argument before the user begins to write it. This statement
  // checks: 1) Will be entering an argument 2) Has not given all arguments 3) Is not in the middle
  // writing an argument
  if (numberOfSpaces > 0 && numberOfSpaces - 1 < args.length && numberOfSpaces === wordCount) {
    const nextArg = args.at(numberOfSpaces - 1);
    let messageLength = 0;

    process.stdout.write('  \x1b[2m' + nextArg + '\x1b[0m');
    messageLength = nextArg!.length + 2;
    readline.moveCursor(process.stdout, -messageLength, 0);
  } else {
    // Remove argument suggestion when starting to type by clearing the end of the line
    const cursorX = rl.cursor;
    readline.cursorTo(process.stdout, rl.line.length);
    readline.clearScreenDown(process.stdout); // Mask previous arguments by printing spaces
    readline.cursorTo(process.stdout, cursorX);
  }
  return;

  /**
   * HELPER-function
   * Fetches the right arguments that need to be printed to the terminal
   */
  function getArguments(command: string): string[] {
    switch (command) {
      case '/signup': {
        return ['<email>', '<nickname>', '<password>'];
      }
      case '/login': {
        return ['<email>', '<password>'];
      }
      case '/create': {
        return ['<ChannelName>'];
      }
      case '/joinRequest': {
        return ['<channel>'];
      }
      case '/acceptRequest': {
        return ['<user>', '<?channel>'];
      }
      case '/rejectRequest': {
        return ['<user>', '<?channel>'];
      }
      case '/switch': {
        return ['<channel>'];
      }
      case '/alive': {
        return ['<channel>'];
      }
      case '/showParticipants': {
        return ['<?channel>'];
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
      case '/makeModerator': {
        return ['<user>', '<?channel>'];
      }
      case '/ban': {
        return ['<user>', '<?channel>'];
      }
      case '/unban': {
        return ['<user>', '<?channel>'];
      }
      case '/removeMessages': {
        return ['<user>', '<?channel>'];
      }
      default: {
        return [];
      }
    }
  }
}
