import blessed from 'blessed';

// Create a screen object.
const screen = blessed.screen({
  smartCSR: true,
});

screen.title = 'my window title';

// Create a box perfectly centered horizontally and vertically.
const box = blessed.box({
  top: '50',
  left: '0',
  index: 5,
  width: '50%',
  height: '50%',
  content: 'Hello {bold}world{/bold}!',
  tags: true,
  draggable: true,
  border: {
    type: 'line',
  },
  style: {
    transparent: true,
    fg: 'white',
    bg: 'default',
    border: {
      fg: '#f0f0f0',
    },
    hover: {
      bg: 'green',
    },
  },
});

const box1 = blessed.box({
  top: '0%',
  left: '0%',
  index: 3,
  draggable: true,
  width: '10%',
  height: '25%',
  content: 'Hello {bold}world{/bold}!',
  tags: true,
  border: {
    type: 'line',
  },
  style: {
    transparent: true,
    fg: 'white',
    bg: 'default',
    border: {
      fg: '#f0f0f0',
    },
    hover: {
      bg: 'green',
    },
  },
});

function simpleHash(text: string) {
  let hash = 0,
    i,
    chr;
  if (text.length === 0) return hash;
  for (i = 0; i < text.length; i++) {
    chr = text.charCodeAt(i);
    hash = (hash << 5) - hash + chr;
    hash |= 0; // Convert to 32bit integer
  }
  return hash;
}

// Append our box to the screen.
screen.append(box);
screen.append(box1);

// If our box is clicked, change the content.
box.on('click', function (data) {
  const result = simpleHash('b');
  box.setContent(String(result));
});

box1.on('click', function (data) {
  const result = simpleHash('joeshmoe123');
  box1.setContent(String(result));
});

// If box is focused, handle `enter`/`return` and give us some more content.
box.key('enter', function (ch, key) {
  box.setContent('{right}Even different {black-fg}content{/black-fg}.{/right}\n');
  box.setLine(1, 'bar');
  box.insertLine(1, 'foo');
  screen.render();
});

// Quit on Escape, q, or Control-C.
screen.key(['escape', 'q', 'C-c'], function (ch, key) {
  return process.exit(0);
});

// Focus our element.
box.focus();

// Render the screen.
screen.render();
