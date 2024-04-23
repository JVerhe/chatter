// @author Thomas Borry
// 2023-11-27

// ANSI escape codes for colors in hexadicmal
const colors = new Map([
  ['reset', '\x1b[0m'],
  ['black', '\x1b[30m'],
  ['red', '\x1b[31m'],
  ['green', '\x1b[32m'],
  ['yellow', '\x1b[33m'],
  ['blue', '\x1b[34m'],
  ['magenta', '\x1b[35m'],
  ['cyan', '\x1b[36m'],
  ['white', '\x1b[37m'],
]);

const styles = new Map([
  ['reset', '\x1b[0m'],
  ['bold', '\x1b[1m'],
  ['fontSizeSmall', '\x1b[2m'],
  ['italic', '\x1b[3m'],
  ['underline', '\x1b[4m'],
]);

const backgroundColors = new Map([
  ['reset', '\u001b[40m'],
  ['bright green', '\u001b[42;1m'],
  ['bright blue', '\u001b[44;1m'],
  ['bright magenta', '\u001b[45;1m'],
  ['bright cyan', '\u001b[46;1m'],
]);

/**
 * Return the format to print to the Console in a *fancy manner* :D
 * @param text
 * @param color
 * @param style
 * @param background
 */
export function getPrintInColorStyleFormat(
  text: string,
  color: string = 'reset',
  style: string = 'reset',
  background: string = 'reset',
): string {
  const selectedColor = colors.get(color) || colors.get('reset');
  const selectedStyle = styles.get(style) || styles.get('reset');
  const selectedBackground = '\u001b[40m';
  // const selectedBackground = backgroundColors.get(background) || backgroundColors.get('reset');

  return `${selectedColor}${selectedStyle}${text}${colors.get('reset')}`;
}
