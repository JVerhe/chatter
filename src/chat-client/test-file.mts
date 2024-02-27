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
  const completions = '.help .error .exit .quit .q'.split(' ');
  const hits = completions.filter((c) => c.startsWith(line));
  // Show all completions if none found
  return [hits.length ? hits : completions, line];
}

readline.emitKeypressEvents(process.stdin, rl); // Creates event when user types something

if (process.stdin.setRawMode !== null) {
  // Necessary for TTY terminals
  process.stdin.setRawMode(true);
}

process.stdin.on('keypress', (str, key) => {
  // eslint-disable-next-line @typescript-eslint/no-unsafe-member-access
  if (key.name === 'tab') {
    // Slice tab from input
    const current = rl.line.slice(0, -1);

    // process.stdout.write(current);
    // Search in completions for input
    const completions = completer(current);

    // Only 1 completion possible
    if (completions[0]?.length === 1) {
      readline.cursorTo(process.stdout, 0);
      process.stdout.write(String(completions[0][0]));
      // console.log(process.stdin);
      // rl.write(String(completions[0][0]));
    } else {
      // next line is not necessary
      process.stdout.write(String(completions));
    }
  }
});
