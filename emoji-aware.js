'use strict';

const segmenter = new Intl.Segmenter('en', { granularity: 'grapheme' });

// a keycap, with or without the emoji variation selector
const KEYCAP = /^[0-9#*]️?⃣$/u;

// a pictographic symbol, a skin tone, or a flag letter, with whatever modifiers, joiners, and
// selectors follow it
const PICTOGRAPHIC_START = /^[\p{Extended_Pictographic}\p{Emoji_Modifier}\p{Regional_Indicator}]/u;

// pictographic code points that are ordinary text unless the emoji variation selector follows
const TEXT_BY_DEFAULT = /^[©®〰〽](?!️)/u;

const TEXT_VARIATION_SELECTOR = '︎';

/**
 * @param {unknown} string
 * @returns {asserts string is string}
 */
function assertString(string) {
  if (typeof string !== 'string') {
    throw new TypeError(`expected a string, got ${string === null ? 'null' : typeof string}`);
  }
}

/**
 * Split a string into user-perceived characters (grapheme clusters), keeping each emoji whole.
 *
 * @param {string} string
 * @returns {string[]}
 */
function split(string) {
  assertString(string);

  return Array.from(segmenter.segment(string), (segment) => segment.segment);
}

/**
 * Whether one grapheme cluster is an emoji. Every emoji in Unicode's recommended list
 * (`\p{RGI_Emoji}`) other than a keycap starts with a pictographic code point, a skin tone, or a
 * flag letter, and none holds the text variation selector, so these tests accept all of them.
 *
 * @param {string} character
 * @returns {boolean}
 */
function isEmojiCharacter(character) {
  if (!PICTOGRAPHIC_START.test(character)) {
    return KEYCAP.test(character);
  }

  return !TEXT_BY_DEFAULT.test(character) && !character.includes(TEXT_VARIATION_SELECTOR);
}

/**
 * Whether a string is exactly one emoji.
 *
 * @param {string} string
 * @returns {boolean}
 */
function isEmoji(string) {
  const characters = split(string);

  return characters.length === 1 && isEmojiCharacter(characters[0]);
}

/**
 * The emoji in a string, in order.
 *
 * @param {string} string
 * @returns {string[]}
 */
function onlyEmoji(string) {
  return split(string).filter(isEmojiCharacter);
}

/**
 * The characters of a string that are not emoji, in order.
 *
 * @param {string} string
 * @returns {string[]}
 */
function withoutEmoji(string) {
  return split(string).filter((character) => !isEmojiCharacter(character));
}

/**
 * Add a space after each emoji, for terminals that draw an emoji one column wide.
 *
 * @param {string} string
 * @returns {string}
 */
function consoleFormat(string) {
  return split(string)
    .map((character) => (isEmojiCharacter(character) ? `${character} ` : character))
    .join('');
}

module.exports = { split, isEmoji, onlyEmoji, withoutEmoji, consoleFormat };
