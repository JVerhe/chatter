import readline from 'node:readline';

export function startTabCompletion(rl: readline.Interface): void {
  process.stdin.on('keypress', (str, key) => {
    // eslint-disable-next-line @typescript-eslint/no-unsafe-member-access
    if (key.name === 'tab') {
      rl.write(null, { name: 'backspace' });
      const current = rl.line;
      const completions = completer(rl.line);

      if (completions[0]?.length === 1) {
        // Only 1 completion possible
        const suggestion = String(completions[0][0]);
        const addition = suggestion.substring(current.length);

        readline.cursorTo(process.stdout, current.length);
        rl.write(addition);
      } else {
        // make tab cycle through options?
        printSuggestions(completions[0]!);
      }
    }
  });

  /**
   * HELPER-function
   * Searches for command completions
   */
  function completer(line: string) {
    // List with all possible command completions
    const completions =
      '/signup /login /logout /deleteuser /create /joinRequest /acceptRequest /rejectRequest /leave /switch /active /alive /showParticipants /sendfile /askfile /lookup /makemoderator /ban /unban /removemessages /help'.split(
        ' ',
      );
    const hits = completions.filter((c) => c.startsWith(line));
    // Show all completions if none found
    return [hits.length ? hits : completions, line];
  }

  /**
   * HELPER-function
   * Prints suggestions when multiple suggestions are possible
   *
   * TODO: make sure that terminal isn't cluttered when typing / + TAB
   */
  function printSuggestions(current: string | string[]) {
    process.stdout.write('\t\t\t');

    for (const suggestion of current) {
      process.stdout.write(suggestion);
      process.stdout.write(' ');
    }
    readline.cursorTo(process.stdout, rl.line.length);
  }
}

export function findClosestCommand(line: string): string {
  // List with all possible command commands
  const commands =
    '/signup /login /logout /deleteuser /create /joinRequest /acceptRequest /rejectRequest /leave /switch /active /alive /showParticipants /sendfile /askfile /lookup /makemoderator /ban /unban /removemessages /help'.split(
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
