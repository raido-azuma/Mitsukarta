/**
 * Kana normalization utilities for Mitsukarta.
 * Handles conversion of Hiragana/Katakana to base Hiragana,
 * and removal of Dakuten/Handakuten/Small characters.
 */

const KANA_MAP = {
    // Dakuten/Handakuten removal
    'が': 'か', 'ぎ': 'き', 'ぐ': 'く', 'げ': 'け', 'ご': 'こ',
    'ざ': 'さ', 'じ': 'し', 'ず': 'す', 'ぜ': 'せ', 'ぞ': 'そ',
    'だ': 'た', 'ぢ': 'ち', 'づ': 'つ', 'で': 'て', 'ど': 'と',
    'ば': 'は', 'び': 'ひ', 'ぶ': 'ふ', 'べ': 'へ', 'ぼ': 'ほ',
    'ぱ': 'は', 'ぴ': 'ひ', 'ぷ': 'ふ', 'ぺ': 'へ', 'ぽ': 'ほ',
    'vu': 'u', 'ゔ': 'う',

    // Small characters
    'ぁ': 'あ', 'ぃ': 'い', 'ぅ': 'う', 'ぇ': 'え', 'ぉ': 'お',
    'っ': 'つ',
    'ゃ': 'や', 'ゅ': 'ゆ', 'ょ': 'よ',
    'ゎ': 'わ',
    'ヵ': 'か', 'ヶ': 'け',

    // Long vowel mark (should be handled specifically in game logic, but mapping here for safety)
    'ー': '-', 
};

/**
 * Normalizes a character to its base Hiragana form.
 * @param {string} char - The character to normalize.
 * @returns {string} The normalized character.
 */
function normalizeKana(char) {
    // Convert to Hiragana first (simple range check or just use map if comprehensive)
    // For simplicity, we assume input might be mixed.
    // Convert Katakana to Hiragana
    let c = char;
    if (c >= 'ァ' && c <= 'ン') {
        c = String.fromCharCode(c.charCodeAt(0) - 0x60);
    }

    // Apply mapping for dakuten/small chars
    if (KANA_MAP[c]) {
        c = KANA_MAP[c];
    }
    
    return c;
}

/**
 * Checks if two characters are equivalent in the context of Mitsukarta.
 * @param {string} char1 - First character (e.g. from input).
 * @param {string} char2 - Second character (e.g. from card).
 * @returns {boolean} True if equivalent.
 */
function isKanaMatch(char1, char2) {
    return normalizeKana(char1) === normalizeKana(char2);
}

// Export for use in script.js (if using modules) or global scope
if (typeof module !== 'undefined' && module.exports) {
    module.exports = { normalizeKana, isKanaMatch };
}
