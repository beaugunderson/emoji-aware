import { describe, expect, it } from 'vitest';

import emoji from './emoji-aware.js';
import fixture from './test/emoji-characters.js';

const { split, isEmoji, onlyEmoji, withoutEmoji, consoleFormat } = emoji;

// emoji present in every Unicode version the supported Node releases ship
const SAMPLES = {
  simple: '\u{1F638}', // grinning cat with smiling eyes
  skinTone: '\u{1F44D}\u{1F3FD}', // thumbs up, medium skin tone
  family: '\u{1F468}‍\u{1F469}‍\u{1F467}‍\u{1F466}',
  kiss: '\u{1F469}‍❤️‍\u{1F48B}‍\u{1F468}',
  shrugging: '\u{1F937}\u{1F3FD}‍♂️', // man shrugging, medium skin tone
  redHair: '\u{1F9D1}\u{1F3FF}‍\u{1F9B0}', // person, dark skin tone, red hair
  flag: '\u{1F1FA}\u{1F1F8}', // United States
  tagFlag: '\u{1F3F4}\u{E0067}\u{E0062}\u{E0073}\u{E0063}\u{E0074}\u{E007F}', // Scotland
  keycap: '1️⃣',
  bareKeycap: '*⃣',
  copyright: '©️',
  heart: '❤', // text by default, counted as emoji
  smiling: '☺',
};

describe('split', () => {
  it('splits plain text into code points', () => {
    expect(split('cats are')).toEqual(['c', 'a', 't', 's', ' ', 'a', 'r', 'e']);
  });

  it('keeps each emoji whole (README example)', () => {
    expect(split('cats \u{1F638} are the best')[5]).toBe('\u{1F638}');
  });

  it.each(Object.entries(SAMPLES))('keeps %s whole between other characters', (_, e) => {
    expect(split(`abcd${e}fg`)).toEqual(['a', 'b', 'c', 'd', e, 'f', 'g']);
  });

  it('keeps every fixture emoji whole', () => {
    for (const e of fixture) {
      expect(split(`ab${e}c`), e).toEqual(['a', 'b', e, 'c']);
    }
  });

  it('splits adjacent emoji apart', () => {
    expect(split(`${SAMPLES.family}${SAMPLES.flag}${SAMPLES.flag}${SAMPLES.keycap}`)).toEqual([
      SAMPLES.family,
      SAMPLES.flag,
      SAMPLES.flag,
      SAMPLES.keycap,
    ]);
  });

  it('keeps combining marks with their base character', () => {
    expect(split('éa')).toEqual(['é', 'a']);
  });

  it('splits CJK text and punctuation', () => {
    expect(split('你好，找･文章６')).toEqual(['你', '好', '，', '找', '･', '文', '章', '６']);
  });

  it('splits Hangul Jamo Extended-B', () => {
    expect(split('ힰ힚')).toEqual(['ힰ', '힚']);
  });

  it('keeps a lone surrogate as its own character', () => {
    expect(split('a\ud800b\udc00')).toEqual(['a', '\ud800', 'b', '\udc00']);
  });

  it('returns an empty array for an empty string', () => {
    expect(split('')).toEqual([]);
  });

  it.each([null, undefined, 5, {}, ['a']])('throws a TypeError for %j', (value) => {
    expect(() => split(/** @type {any} */ (value))).toThrow(TypeError);
  });

  it('names null in the error', () => {
    expect(() => split(/** @type {any} */ (null))).toThrow('expected a string, got null');
  });

  it('splits a megabyte in well under a second', () => {
    for (const input of ['a'.repeat(1e6), '️'.repeat(1e6), '\u{1F600}'.repeat(5e5)]) {
      const start = performance.now();
      split(input);
      expect(performance.now() - start).toBeLessThan(1000);
    }
  });
});

describe('isEmoji', () => {
  it.each(Object.entries(SAMPLES))('accepts %s', (_, e) => {
    expect(isEmoji(e)).toBe(true);
  });

  it('accepts every fixture emoji', () => {
    for (const e of fixture) {
      expect(isEmoji(e), e).toBe(true);
    }
  });

  it("accepts every single-code-point emoji in this Node's Unicode recommended list", () => {
    const recommended = /^\p{RGI_Emoji}$/v;
    const missed = [];
    let count = 0;

    for (let codePoint = 0; codePoint <= 0x10ffff; codePoint++) {
      if (codePoint >= 0xd800 && codePoint <= 0xdfff) continue;

      const character = String.fromCodePoint(codePoint);

      for (const candidate of [character, `${character}️`, `${character}️⃣`]) {
        if (recommended.test(candidate)) {
          count++;

          if (!isEmoji(candidate)) missed.push(candidate);
        }
      }
    }

    expect(count).toBeGreaterThan(1300);
    expect(missed).toEqual([]);
  });

  it.each([
    ['a letter', 'a'],
    ['a digit', '1'],
    ['a CJK character', '中'],
    ['a sum sign', '∑'],
    ['a leftwards arrow', '←'],
    ['a box-drawing line', '─'],
    ['a circled digit', '①'],
    ['a bare copyright sign', '©'],
    ['a bare registered sign', '®'],
    ['a bare wavy dash', '〰'],
    ['a heart with the text variation selector', '❤︎'],
    ['two emoji', `${SAMPLES.simple}${SAMPLES.simple}`],
    ['an emoji and a letter', `${SAMPLES.simple}a`],
    ['an empty string', ''],
    ['a lone surrogate', '\ud83d'],
  ])('rejects %s', (_, s) => {
    expect(isEmoji(s)).toBe(false);
  });

  it('throws a TypeError for a non-string', () => {
    expect(() => isEmoji(/** @type {any} */ (5))).toThrow(TypeError);
  });

  it('leaves Object.prototype alone for property-name inputs', () => {
    for (const name of ['__proto__', 'constructor', 'toString', 'hasOwnProperty']) {
      expect(isEmoji(name)).toBe(false);
      split(name);
      onlyEmoji(name);
    }

    expect(Object.prototype.hasOwnProperty.call(Object.prototype, '0')).toBe(false);
    expect(Object.prototype.hasOwnProperty.call(Object, '0')).toBe(false);
  });
});

describe('onlyEmoji and withoutEmoji', () => {
  it('pick the emoji (README example)', () => {
    expect(onlyEmoji('testing\u{1F638}')).toEqual(['\u{1F638}']);
    expect(withoutEmoji('testing\u{1F638}')).toEqual(['t', 'e', 's', 't', 'i', 'n', 'g']);
  });

  it('separate every fixture emoji from surrounding text', () => {
    for (const e of fixture) {
      expect(onlyEmoji(`abcd${e}fg`), e).toEqual([e]);
      expect(withoutEmoji(`abcd${e}fg`), e).toEqual(['a', 'b', 'c', 'd', 'f', 'g']);
    }
  });

  it('keep text with symbols and punctuation intact', () => {
    const text = 'たまたま見つけたからといって、フォトジェニック。 © 2026 ∑ → ①';

    expect(withoutEmoji(text).join('')).toBe(text);
    expect(onlyEmoji(text)).toEqual([]);
  });

  it('work on text with lone surrogates', () => {
    expect(onlyEmoji(`\udc00${SAMPLES.simple}`)).toEqual([SAMPLES.simple]);
    expect(withoutEmoji(`\udc00${SAMPLES.simple}`)).toEqual(['\udc00']);
  });
});

describe('consoleFormat', () => {
  it('adds a space after each fixture emoji', () => {
    for (const e of fixture) {
      expect(consoleFormat(`${e}:`), e).toBe(`${e} :`);
    }
  });

  it('leaves text without emoji unchanged, lone surrogates included', () => {
    expect(consoleFormat('a\ud800b')).toBe('a\ud800b');
  });
});
