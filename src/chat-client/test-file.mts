import readline from 'node:readline';

const rl = readline.createInterface({
  input: process.stdin,
  output: process.stdout,
  prompt: '',
});

rl.on('line', (line) => {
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
    const current = rl.line.slice(0, -1);
    // process.stdout.write(current);
    console.log(completer(current));
  }
});
