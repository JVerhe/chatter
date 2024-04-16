import blessed from 'blessed';
import { dialogBox, printServerResponse } from '../ui-tools/main-screen.mjs';
import { screen } from '../ui-tools/main-screen.mjs';

/**
 * Set up a loadingbar for the compression
 * CURRENTLY NOT IN USE, because it has no parent attribute
 * (Loading bar not possible with blessed. Believe me, I tried :)
 */
export const loadingBar = blessed.progressbar({
  bottom: 4,
  left: 'center',
  width: '50%',
  height: 3,
  tags: true,
  label: 'Progress: 0%',
  border: {
    type: 'line',
  },
  pch: '■',
  style: {
    fg: 'white',
    bar: {
      fg: 'green',
    },
    border: {
      fg: '#f0f0f0',
    },
  },
});

// Not functional due to blessed
export function loadPercentage(perc: number): void {
  const round = Math.round(perc);
  loadingBar.setProgress(round);
  loadingBar.setLabel(`Progress: ${round}%`);
  screen.render();
}

export function notifyCompressionRate(rate: string): void {
  printServerResponse(`> Sent the file with compression rate ${rate}`);
}
// loadingProgressEmitter.on('init', () => {
//   loadingBar.setFront();
//   dialogBox.setBack();
//   loadingBar.render();
// });

// loadingProgressEmitter.on('load', (perc: number) => {
//   const round = Math.round(perc);
//   loadingBar.setProgress(round);
//   loadingBar.setLabel(`Progress: ${round}%`);
//   loadingBar.render();
// });

// loadingProgressEmitter.on('end', () => {
//   loadingBar.setProgress(100);
//   loadingBar.setLabel('Progress: 100%');
//   loadingBar.render();

//   setTimeout(() => {
//     loadingBar.detach();
//     loadingBar.render();
//     dialogBox.deleteBottom();
//     dialogBox.deleteBottom();
//   }, 1000);
// });

// Don't ask any questions about this
// loadingProgressEmitter.on('rate', (rate) => {
//   setTimeout(() => {
//     dialogBox.log('> Sent the file with compression rate ' + rate);
//   }, 1000);
// });

export function setUpLoadingBar() {
  return loadingBar;
}
