import EventEmitter from 'node:events';

/**
 * Set up a loadingbar for the compression
 */
export function setUpLoadingBar() {
  const loadingProgressEmitter = new EventEmitter();

  loadingProgressEmitter.on('load', (perc: number) => {
    const stars = Math.floor(perc / 5);
    const spaces = 20 - stars;
    const displayPerc = perc.toFixed(0);
    if (spaces >= 0) {
      process.stdout.write('\r[' + '*'.repeat(stars) + ' '.repeat(20 - stars) + ']' + '   ' + `%${displayPerc}`);
    }
  });

  loadingProgressEmitter.on('init', () => {
    process.stdout.write('[' + ' '.repeat(20) + ']');
  });

  // Currently not in use
  loadingProgressEmitter.on('end', () => {
    process.stdout.write('\r[' + '*'.repeat(20) + ']' + '   ' + `%100  `);
  });

  loadingProgressEmitter.on('rate', (rate) => {
    console.log('\n> Transfered the file with compression rate ' + rate);
  });

  return loadingProgressEmitter;
}
