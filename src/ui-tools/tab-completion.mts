import readline from 'node:readline';
import { printArguments } from './argument-completion.mjs';

/**
 * MAIN-function
 * Records key inputs and suggests different things:
 *    line 16-28 prints the possible commands automatically to the terminal
 *    line 33-38 is responsible for the autocompletion when only 1 suggestion is possible
 *    line 45-48 gives all the commands when multiple suggestions are possible
 *
 * TODO
 *      going back in word with arrows and typing something hides rest of the word
 *      make completions not caseSensitive
 */
export function startTabCompletion(rl: readline.Interface): void {
  const allCommands =
    '/signup /login /logout /deleteuser /create /joinRequest /acceptRequest /rejectRequest /leave /switch /active /alive /showParticipants /sendfile /askfile /lookup /muteChannel /unmuteChannel /muteUser /unmuteUser /makeModerator /ban /unban /removeMessages /help /showChannels'.split(
      ' ',
    );

  process.stdin.on('keypress', (str, key) => {
    // eslint-disable-next-line @typescript-eslint/no-unsafe-member-access
    if (key.name !== 'left' && key.name !== 'right') {
      //
      // Auto-Completion
      //
      const input = rl.line;
      const autocompletions = completer(input);
      const stopAutocompletions = !input.includes('/') || completer(input)[0]?.length === allCommands.length;

      if (autocompletions[0]?.length === 1 && !stopAutocompletions) {
        // Dimly write rest of command if 1 option left
        const suggestion = String(autocompletions[0][0]);
        const addition = suggestion.substring(input.length);
        printAutocompletion(addition);
      }
      if (stopAutocompletions && rl.line.split(' ').length === 1) {
        // User made typo in the command
        readline.clearScreenDown(process.stdout); // Clear the command suggestion
      }
      //
      // Tab-Completion
      //
      // eslint-disable-next-line @typescript-eslint/no-unsafe-member-access
      if (key.name === 'tab') {
        rl.pause();
        rl.write(null, { name: 'backspace' });
        const current = rl.line;
        const completions = completer(rl.line);
        const stopCompletions =
          current.includes(' ') || rl.line.length === 0 || completer(current)[0]?.length === allCommands.length; // Function can only autocomplete the command, not arguments
        if (completions[0]?.length === 1 && !stopCompletions) {
          // Only 1 completion possible: Fill in command
          const suggestion = String(completions[0][0]);
          rl.write(null, { ctrl: true, name: 'u' }); // Delete everything to the left of line
          rl.write(null, { ctrl: true, name: 'k' }); // Delete everything to the right of line
          rl.write(suggestion + ' ');
        } else if (!stopCompletions) {
          printSuggestions(completions[0]!);
        }
        rl.resume();
      }
      //
      // Argument Suggestion
      //
      const command = rl.line.split(' ')[0];
      if (allCommands.includes(command!)) {
        printArguments(command!, rl);
      }
    }
  });

  /**
   * HELPER-function for Auto-completion
   * Prints the rest of the current command in gray
   */
  function printAutocompletion(addition: string): void {
    process.stdout.write('\x1b[2m' + addition + '\x1b[0m');
    readline.moveCursor(process.stdout, -addition.length, 0);
  }

  /**
   * HELPER-function for Tab-completion
   * Searches for command completions, if no completion is possible: return allCommands
   */
  function completer(line: string) {
    const hits = allCommands.filter((c) => c.startsWith(line));
    // Show all completions if none found
    return [hits.length ? hits : allCommands, line];
  }

  /**
   * HELPER-function for Tab-completion
   * Prints suggestions when multiple suggestions are possible
   */
  function printSuggestions(suggestions: string | string[]): void {
    process.stdout.write(' '.repeat(15));

    let suggestionsLeft = suggestions.length; // Keep track of suggestions that are not printed
    let cursorX = rl.line.length + 15; // Used to not print on next line

    for (const s of suggestions) {
      if (cursorX + s.length + 1 < process.stdout.columns - 30) {
        process.stdout.write(s);
        process.stdout.write(' ');
        suggestionsLeft -= 1;
        cursorX += s.length + 1;
      }
    }
    if (suggestionsLeft >= 1) {
      process.stdout.write(`and ${suggestionsLeft} more...`);
    }
    readline.cursorTo(process.stdout, rl.line.length);
  }
}

export function findClosestCommand(line: string): string {
  // List with all possible command commands
  const commands =
    '/signup /login /logout /deleteuser /create /joinRequest /acceptRequest /rejectRequest /leave /switch /active /alive /showParticipants /sendfile /askfile /lookup /muteChannel /unmuteChannel /muteUser /unmuteUser /makeModerator /ban /unban /removeMessages /help /showChannels'.split(
      ' ',
    );
  const distances = commands.map((cmd) => stringLevenshteinDistance(cmd, line));
  let MIN = distances[0]!;
  let command = commands[0];
  for (let i = 0; i < distances.length; i++) {
    if (distances[i]! < MIN) {
      MIN = distances[i]!;
      command = commands[i];
    }
  }
  return command || '/deleteuser';

  /**
   * HELPER-function
   * Calculates the Levenshtein Distance between two strings
   */
  function stringLevenshteinDistance(line1: string, line2: string): number {
    if (line1.length === 0) return line2.length;
    if (line2.length === 0) return line1.length;

    const charsX = [' '].concat(line1.split(''));
    const charsY = [' '].concat(line2.split(''));

    const distanceMatrix: Array<Array<number>> = new Array<Array<number>>(charsY.length);
    for (let y = 0; y < charsY.length; y++) {
      const row = new Array<number>(charsX.length);
      distanceMatrix[y] = row;
    }
    for (let x = 0; x < charsX.length; x++) {
      distanceMatrix[0]![x] = x;
    }
    for (let y = 1; y < charsY.length; y++) {
      distanceMatrix[y]![0] = y;
      for (let x = 1; x < charsX.length; x++) {
        const same: number = charsX[x] === charsY[y] ? 0 : 1;
        distanceMatrix[y]![x] = Math.min(
          distanceMatrix[y]![x - 1]! + 1,
          distanceMatrix[y - 1]![x]! + 1,
          distanceMatrix[y - 1]![x - 1]! + same,
        );
      }
    }
    return distanceMatrix[charsY.length - 1]![charsX.length - 1]!;
  }
}
