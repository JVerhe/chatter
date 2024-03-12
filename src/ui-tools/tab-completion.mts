import readline from 'node:readline';

/**
 * MAIN-function
 * Records key inputs and suggests different things:
 *    line 10-18 prints the possible commands automatically to the terminal
 *    line 22-34 is responsible for the autocompletion when only 1 suggestion is possible
 *    line 36-38 gives all the commands when multiple suggestions are possible
 *
 * TODO:
 *  Arrow key bugs
 */
export function startTabCompletion(rl: readline.Interface): void {
  process.stdin.on('keypress', (str, key) => {
    // eslint-disable-next-line @typescript-eslint/no-unsafe-member-access
    if (key.name !== 'left' && key.name !== 'right') {
      // Code for the autocompletion: avoid shenanigans when pressing left or right
      const input = rl.line;
      const autocompletions = completer(input);
      const stopAutocompletions = !input.includes('/');

      if (autocompletions[0]?.length === 1 && !stopAutocompletions) {
        // Dimly write rest of command if 1 option left
        const suggestion = String(autocompletions[0][0]);
        const addition = suggestion.substring(input.length);
        printAutocompletion(addition);
      }

      // eslint-disable-next-line @typescript-eslint/no-unsafe-member-access
      if (key.name === 'tab') {
        rl.write(null, { name: 'backspace' });
        const current = rl.line;
        const completions = completer(rl.line);
        const stopCompletions = current.includes(' ') || rl.line.length === 0; // Function can only autocomplete the command, not arguments
        if (completions[0]?.length === 1 && !stopCompletions) {
          // Only 1 completion possible: Fill in command
          const suggestion = String(completions[0][0]);
          const addition = suggestion.substring(current.length);
          readline.cursorTo(process.stdout, current.length);
          rl.write(addition);
          rl.write(' ');
        } else if (!stopCompletions) {
          printSuggestions(completions[0]!);
        }
      }
    }
  });

  function printAutocompletion(addition: string): void {
    process.stdout.write('\x1b[2m' + addition + '\x1b[0m');
    readline.moveCursor(process.stdout, -addition.length, 0);
  }

  /**
   * HELPER-function for Tab-completion
   * Searches for command completions
   */
  function completer(line: string) {
    const completions =
      '/signup /login /logout /deleteuser /create /joinRequest /acceptRequest /rejectRequest /leave /switch /active /alive /showParticipants /sendfile /askfile /lookup /makemoderator /ban /unban /removemessages /help'.split(
        ' ',
      );
    const hits = completions.filter((c) => c.startsWith(line));
    // Show all completions if none found
    return [hits.length ? hits : completions, line];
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
