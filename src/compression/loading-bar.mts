// import blessed from 'blessed';
// import { printServerResponse } from '../ui-tools/main-screen.mjs';

import { printServerResponse } from '../ui-tools/visualization.mjs';

// /**
//  * Set up a loadingbar for the compression
//  * CURRENTLY NOT IN USE, because it has no parent attribute
//  * (Loading bar not possible with blessed. Believe me, I tried :)
//  */
// export const loadingBar = blessed.progressbar({
//   bottom: 4,
//   left: 'center',
//   width: '50%',
//   height: 3,
//   tags: true,
//   label: 'Progress: 0%',
//   border: {
//     type: 'line',
//   },
//   pch: '■',
//   style: {
//     fg: 'white',
//     bar: {
//       fg: 'green',
//     },
//     border: {
//       fg: '#f0f0f0',
//     },
//   },
// });

// // Not functional due to blessed
// export function loadPercentage(perc: number): void {
//   const round = Math.round(perc);
//   loadingBar.setProgress(round);
//   loadingBar.setLabel(`Progress: ${round}%`);
//   //screen.render();
// }

export function notifyCompressionRate(rate: string): void {
  printServerResponse(`> Sent the file with compression rate ${rate}`);
}
