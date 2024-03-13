import readline from 'node:readline';

export function printArguments(command: string, rl: readline.Interface) {
  const args = getArguments(command);
}

function getArguments(command: string): string[] {
  switch (command) {
    case '/signup': {
      return ['email', 'nickname', 'password'];
    }
    default: {
      return [];
    }
  }
}
