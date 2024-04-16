//author: Borry Thomas
//date: 11/03/2024

import { it, expect, describe } from 'vitest';
import { LinkedList } from './linked-list.mjs';

describe('Linked List', () => {
  it('append works correctly', () => {
    const list = new LinkedList<number>();
    expect(list.contains(1)).toEqual(false);
    list.append(1);
    expect(list.contains(1)).toEqual(true);
    list.append(2);
    list.append(3);
    list.append(4);
    expect(list.contains(1)).toEqual(true);
    expect(list.contains(2)).toEqual(true);
    expect(list.contains(3)).toEqual(true);
    expect(list.contains(4)).toEqual(true);
  });

  it('remove works correctly', () => {
    const list = new LinkedList<number>();
    list.append(1);
    list.append(2);
    list.append(3);
    list.append(4);
    list.remove(4);
    expect(list.contains(4)).toEqual(false);
    expect(list.contains(1)).toEqual(true);
    expect(list.contains(2)).toEqual(true);
    expect(list.contains(3)).toEqual(true);
    list.remove(1);
    expect(list.contains(4)).toEqual(false);
    expect(list.contains(1)).toEqual(false);
    expect(list.contains(2)).toEqual(true);
    expect(list.contains(3)).toEqual(true);
  });

  it('giveAllData works correctly', () => {
    const list = new LinkedList<number>();
    list.append(1);
    list.append(2);
    list.append(3);
    const set = new Set<number>();
    set.add(1);
    set.add(2);
    set.add(3);
    expect(list.giveAllData()).toEqual(set);
  });
});
