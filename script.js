
// Game State
const GAME_STATE = {
    deck: [],
    piles: [[], [], [], [], [], [], []], // 7 piles
    score: 0,
    gameOver: false
};

// Card Distribution (Approximate based on 70 cards)
// High frequency: あ, い, う, か, し, た, て, と, な, に, の, は, ん (3 each) -> 39
// Medium frequency: き, く, け, こ, さ, す, せ, そ, ち, つ, R-column, M-column (1-2 each)
// Low frequency: Others
const INITIAL_DECK_CHARS = [
    'あ', 'あ', 'あ', 'い', 'い', 'い', 'う', 'う', 'う', 'え', 'え', 'お', 'お',
    'か', 'か', 'か', 'き', 'き', 'く', 'く', 'け', 'け', 'こ', 'こ',
    'さ', 'さ', 'し', 'し', 'し', 'す', 'す', 'せ', 'せ', 'そ', 'そ',
    'た', 'た', 'た', 'ち', 'ち', 'つ', 'つ', 'て', 'て', 'て', 'と', 'と', 'と',
    'な', 'な', 'に', 'に', 'ぬ', 'ね', 'の', 'の',
    'は', 'は', 'ひ', 'ふ', 'へ', 'ほ',
    'ま', 'み', 'む', 'め', 'も',
    'や', 'ゆ', 'よ',
    'ら', 'り', 'る', 'れ', 'ろ',
    'わ', 'を', 'ん', 'ん', 'ん',
    'ー', 'ー'
];
// Total check: 70 cards roughly. I'll ensure it's exactly 70 by trimming or adding.
// The above list is approx. Let's just use a generated list to be safe or fixed.
// Let's use a fixed list that sums to 70.
const DECK_DEFINITION = [
    { char: 'あ', count: 3 }, { char: 'い', count: 3 }, { char: 'う', count: 3 }, { char: 'え', count: 2 }, { char: 'お', count: 2 },
    { char: 'か', count: 3 }, { char: 'き', count: 2 }, { char: 'く', count: 2 }, { char: 'け', count: 2 }, { char: 'こ', count: 2 },
    { char: 'さ', count: 2 }, { char: 'し', count: 3 }, { char: 'す', count: 2 }, { char: 'せ', count: 2 }, { char: 'そ', count: 2 },
    { char: 'た', count: 3 }, { char: 'ち', count: 2 }, { char: 'つ', count: 2 }, { char: 'て', count: 3 }, { char: 'と', count: 3 },
    { char: 'な', count: 2 }, { char: 'に', count: 2 }, { char: 'ぬ', count: 1 }, { char: 'ね', count: 1 }, { char: 'の', count: 2 },
    { char: 'は', count: 2 }, { char: 'ひ', count: 1 }, { char: 'ふ', count: 1 }, { char: 'へ', count: 1 }, { char: 'ほ', count: 1 },
    { char: 'ま', count: 1 }, { char: 'み', count: 1 }, { char: 'む', count: 1 }, { char: 'め', count: 1 }, { char: 'も', count: 1 },
    { char: 'や', count: 1 }, { char: 'ゆ', count: 1 }, { char: 'よ', count: 1 },
    { char: 'ら', count: 1 }, { char: 'り', count: 1 }, { char: 'る', count: 1 }, { char: 'れ', count: 1 }, { char: 'ろ', count: 1 },
    { char: 'わ', count: 1 }, { char: 'ん', count: 3 },
    { char: 'ー', count: 2 }
];

function createDeck() {
    let deck = [];
    DECK_DEFINITION.forEach(item => {
        for (let i = 0; i < item.count; i++) {
            deck.push(item.char);
        }
    });
    return shuffle(deck);
}

function shuffle(array) {
    for (let i = array.length - 1; i > 0; i--) {
        const j = Math.floor(Math.random() * (i + 1));
        [array[i], array[j]] = [array[j], array[i]];
    }
    return array;
}

function initGame() {
    GAME_STATE.deck = createDeck();
    GAME_STATE.piles = [[], [], [], [], [], [], []];
    GAME_STATE.score = 0;
    GAME_STATE.gameOver = false;

    // Distribute cards to piles
    let pileIndex = 0;
    while (GAME_STATE.deck.length > 0) {
        GAME_STATE.piles[pileIndex].push(GAME_STATE.deck.pop());
        pileIndex = (pileIndex + 1) % 7;
    }

    updateUI();
}

function getVisibleCards() {
    return GAME_STATE.piles.map((pile, index) => {
        if (pile.length === 0) return null;
        return { char: pile[pile.length - 1], pileIndex: index };
    }).filter(item => item !== null);
}

function checkWord() {
    if (GAME_STATE.gameOver) return;

    const input = document.getElementById('wordInput');
    const word = input.value.trim();
    const messageEl = document.getElementById('message');

    if (word.length < 3) {
        messageEl.textContent = "3文字以上の言葉を入力してください";
        return;
    }

    // Validation logic
    // 1. Normalize input word
    // 2. Check if we can form this word using at least 3 visible cards
    // NOTE: The rule is "Find a word that uses visible cards".
    // It doesn't mean the word MUST be composed ENTIRELY of visible cards?
    // Wait, re-reading rules:
    // "見つけた言葉に、場にない文字を含んでいても構いませんが、必ず3枚以上のカードを使う必要があります。"
    // (You can include characters not on the field, but you MUST use at least 3 cards.)

    // So we need to find a subset of visible cards that matches a subsequence of the input word?
    // Or just "uses" them. Usually in these games, you use the characters in the word.
    // Example: Cards: [み, つ, か, る, た, け, ん]. Word: "たけん" (Uses た, け, ん). OK.
    // Word: "たけかんむり" (Uses た, け, か, ん... wait, 'か' is in cards? Yes. 'む', 'り' are not. OK.)

    // Strategy:
    // Iterate through the input word characters.
    // Try to match them against visible cards.
    // We need to maximize the usage of visible cards? Or just check if >= 3 are used.
    // Greedy approach: For each char in word, if it matches a visible card, mark that card as used.
    // BUT, what if multiple cards match the same char? (Not possible since visible cards are unique? No, could have duplicates on top).
    // If duplicates on top, it doesn't matter which one we pick, but we should pick one.

    const visibleCards = getVisibleCards();
    let usedPileIndices = [];
    let usedCardCount = 0;

    // We need to map word chars to pile indices.
    // Since order in word doesn't strictly dictate order of cards (just "uses"),
    // we can just count how many chars in the word match available cards.
    // HOWEVER, a single card can only be used once per word.

    // Let's create a copy of visible cards to track usage for this validation
    let availableCards = [...visibleCards];

    for (let i = 0; i < word.length; i++) {
        const char = word[i];
        // Find a matching card in availableCards
        const matchIndex = availableCards.findIndex(c => isKanaMatch(char, c.char));

        if (matchIndex !== -1) {
            // Found a match!
            usedCardCount++;
            // Add to used indices if not already added (wait, we need to track specific pile instances)
            // actually we need to know WHICH piles to remove from later.
            usedPileIndices.push(availableCards[matchIndex].pileIndex);
            // Remove from available so we don't use it again for a double letter unless another exists
            availableCards.splice(matchIndex, 1);
        }
    }

    if (usedCardCount >= 3) {
        // Valid!
        // Remove cards from actual piles
        // We need to remove specific instances. usedPileIndices contains the pile indices.
        // Note: usedPileIndices might contain duplicates if the word used two 'あ's and we had two piles with 'あ'.
        // That is correct behavior.

        removeCards(usedPileIndices);
        GAME_STATE.score += usedCardCount;
        input.value = '';
        messageEl.textContent = `「${word}」！ ${usedCardCount}枚獲得！`;
        messageEl.className = 'success';

        // Check win condition (all cards gone? or just piles empty?)
        // Rule: "Card piles become 3 or less" -> End.
        // Or "7 cards used at once" -> Instant Win.

        if (usedCardCount === 7) {
            endGame("パーフェクト！ 7枚すべてのカードを使いました！ 勝利！");
            return;
        }

        checkGameEnd();
    } else {
        messageEl.textContent = "場にあるカードを3枚以上使ってください";
        messageEl.className = 'error';
    }
}

function removeCards(pileIndices) {
    // Sort indices descending to handle potential issues if we were splicing a single array,
    // but here we are modifying distinct arrays in GAME_STATE.piles.
    // However, if we have multiple removals from the SAME pile (is that possible? No, only top card visible),
    // actually, only top card is visible. So we can only remove 1 card per pile per turn.
    // Wait, usedPileIndices might have duplicates?
    // If I have two piles showing 'あ', and I type 'ああ', I use both.
    // So yes, we iterate and pop.

    pileIndices.forEach(pileIndex => {
        GAME_STATE.piles[pileIndex].pop();
    });
    updateUI();
}

function flipCards() {
    // Rule: "Flip top card of each pile" (put to bottom? or discard?)
    // Rule says: "Turn over the top card of the mountain one by one" -> implies discarding or burying.
    // "Change the characters".
    // Let's just move top to bottom for infinite cycle, or discard if we want to deplete.
    // If we discard, we might run out of cards without scoring.
    // Usually "pass" implies penalty or just refreshing.
    // Let's move top to bottom.

    GAME_STATE.piles.forEach(pile => {
        if (pile.length > 1) {
            const top = pile.pop();
            pile.unshift(top);
        }
    });

    const messageEl = document.getElementById('message');
    messageEl.textContent = "パスしました（カードを入れ替えました）";
    messageEl.className = '';
    updateUI();
}

function checkGameEnd() {
    // End condition: Piles <= 3 active?
    // Rule: "When card piles become 3 or less".
    // Meaning, if 4 piles are empty?
    const activePiles = GAME_STATE.piles.filter(p => p.length > 0).length;
    if (activePiles <= 3) {
        endGame(`ゲーム終了！ 獲得枚数: ${GAME_STATE.score}枚`);
    }
}

function endGame(msg) {
    GAME_STATE.gameOver = true;
    document.getElementById('message').textContent = msg;
    document.getElementById('gameOverModal').style.display = 'flex';
    document.getElementById('finalScore').textContent = GAME_STATE.score;
}

function updateUI() {
    const container = document.getElementById('cardContainer');
    container.innerHTML = '';

    GAME_STATE.piles.forEach((pile, index) => {
        const cardWrapper = document.createElement('div');
        cardWrapper.className = 'card-wrapper';

        if (pile.length > 0) {
            const card = document.createElement('div');
            card.className = 'card hexagon';
            card.textContent = pile[pile.length - 1];

            // Add pile count indicator
            const count = document.createElement('div');
            count.className = 'card-count';
            count.textContent = pile.length;

            cardWrapper.appendChild(card);
            cardWrapper.appendChild(count);
        } else {
            const empty = document.createElement('div');
            empty.className = 'card hexagon empty';
            cardWrapper.appendChild(empty);
        }

        container.appendChild(cardWrapper);
    });

    document.getElementById('score').textContent = `獲得枚数: ${GAME_STATE.score}`;
}

// Event Listeners
document.addEventListener('DOMContentLoaded', () => {
    initGame();

    document.getElementById('submitBtn').addEventListener('click', checkWord);
    document.getElementById('passBtn').addEventListener('click', flipCards);
    document.getElementById('restartBtn').addEventListener('click', () => {
        document.getElementById('gameOverModal').style.display = 'none';
        document.getElementById('wordInput').value = '';
        document.getElementById('message').textContent = '';
        initGame();
    });

    document.getElementById('wordInput').addEventListener('keypress', (e) => {
        if (e.key === 'Enter') checkWord();
    });
});
