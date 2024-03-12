import { EventEmitter } from 'events';

const loadingProgressEmitter = new EventEmitter();

let progress = 0;

loadingProgressEmitter.on('load', () => {
  progress += 1;
  const left = 20 - progress;
  const percentage = progress * 5;
  process.stdout.write('\r[' + '*'.repeat(progress) + ' '.repeat(left) + ']' + '   ' + `%${percentage}`);
  if (left === 0) {
    loadingProgressEmitter.emit('end');
  }
});

loadingProgressEmitter.on('init', () => {
  process.stdout.write('[' + ' '.repeat(20) + ']');
});

loadingProgressEmitter.on('end', () => {
  progress = 0;
  console.log('\n> Finished');
});

loadingProgressEmitter.emit('init');
for (let i = 0; i < 20; i++) {
  setTimeout(() => loadingProgressEmitter.emit('load'), i * 100);
}

// const loadingBarEmitter = new EventEmitter();
//           loadingBarEmitter.on('load', () => {
//             process.stdout.write('*');
//           });
//           loadingBarEmitter.on('init', () => {
//             console.log('Initializing compression ');
//             process.stdout.write('[' + ' '.repeat(20) + ']');
//             process.stdout.write('[\b]'.repeat(1));
//           });
