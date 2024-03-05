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
