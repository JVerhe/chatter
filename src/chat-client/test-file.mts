import readline from 'node:readline';

const rl = readline.createInterface({
  input: process.stdin,
  output: process.stdout,
  prompt: '',
});

rl.on('line', (line) => {
  console.log(`Received: ${line}`);
  console.log(line.length);
  line = line.replace(/\t/g, '');
  console.log(`Received: ${line}`);
  console.log(line.length);
});

function completer(line: string) {
  const completions = '/join /leave /login /signup .error .exit .help .q .wtf .omgomgomg'.split(' ');
  const hits = completions.filter((c) => c.startsWith(line));
  // Show all completions if none found
  return [hits.length ? hits : completions, line];
}

readline.emitKeypressEvents(process.stdin, rl); // Creates event when user types something
if (process.stdin.setRawMode !== null) {
  process.stdin.setRawMode(true);
}

// Add protetction for repeated tabbing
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
      printSuggestions(completions[0]!);
    }
  }
});

function printSuggestions(current: string | string[]) {
  let length = 24;
  process.stdout.write('\t\t\t');

  for (const suggestion of current) {
    process.stdout.write(suggestion);
    length += suggestion.length;
  }
  readline.moveCursor(process.stdout, -length, 0);
}
