import EventEmitter from 'node:events';

/**
 * Set up a loadingbar for the compression
 */
export function setUpLoadingBar() {
  const loadingProgressEmitter = new EventEmitter();
  let progress = 1;

  loadingProgressEmitter.on('load', () => {
    progress += 1;
    const left = 20 - progress;
    const percentage = progress * 5;
    if (left >= 0) {
      process.stdout.write('\r[' + '*'.repeat(progress) + ' '.repeat(left) + ']' + '   ' + `%${percentage}`);
    }
    if (left === 0) {
      process.stdout.write('\r[' + '*'.repeat(progress) + ' '.repeat(left) + ']' + '   ' + `%${percentage}`);
    }
  });

  loadingProgressEmitter.on('init', () => {
    process.stdout.write('[' + ' '.repeat(20) + ']');
  });

  // Currently not in use
  loadingProgressEmitter.on('end', () => {
    progress = 0;
    console.log('\n> Transfering File...');
  });

  loadingProgressEmitter.on('rate', (rate) => {
    console.log('\n> Transfered the file with compression rate ' + rate);
  });

  return loadingProgressEmitter;
}
