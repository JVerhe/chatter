// @author Thomas Borry
// 2023-11-27

import { it, expect, describe } from 'vitest';
import { printMessageInColorStyle, printChannelInColorStyle } from './print-color.mjs';

// Example for channel
/*
printChannelInColorStyle('channel1', 'red', 'bold', 'gives the right color and style');
printChannelInColorStyle('channel2', 'red', 'italic', 'gives the right color and style');
printChannelInColorStyle('channel3', 'blue', 'italic', 'gives the right color and style');
printChannelInColorStyle('channel4', 'green', 'underline', 'gives the right color and style');
*/

// Example of message
/*
printMessageInColorStyle('message1', 'red', 'bold', 'gives the right color and style', '');
printMessageInColorStyle('message2', 'red', 'italic', 'gives the right color and style', '');
printMessageInColorStyle('message3', 'blue', 'italic', 'gives the right color and style', 'bright green');
printMessageInColorStyle('message4', 'green', 'underline', 'gives the right color and style', 'bright cyan');
*/

describe('dummy', () => {
  it('', () => {
    expect(1).toEqual(1);
  });
});
