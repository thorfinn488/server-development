import React, { useState, useEffect } from 'react';

const buildDeck = (pairs) => {
  const deck = [];
  for (let i = 0; i < pairs.length; i++) {
    deck.push({ id: i*2, pair: i, label: pairs[i].label });
    deck.push({ id: i*2+1, pair: i, label: pairs[i].label });
  }
  return deck.sort(() => Math.random() - 0.5);
};

const MemoryGame = ({ pairs = [], onComplete }) => {
  const [deck, setDeck] = useState(() => buildDeck(pairs));
  const [flipped, setFlipped] = useState([]);
  const [matched, setMatched] = useState({});
  const [moves, setMoves] = useState(0);

  useEffect(() => {
    if (Object.keys(matched).length === pairs.length && pairs.length > 0) {
      onComplete?.({ moves, pairs: pairs.length });
    }
  }, [matched, moves, onComplete, pairs.length]);

  const flip = (card) => {
    if (flipped.find((c) => c.id === card.id)) return;
    if (matched[card.pair]) return;

    const newFlipped = [...flipped, card];
    setFlipped(newFlipped);

    if (newFlipped.length === 2) {
      setMoves((m) => m + 1);
      const [a, b] = newFlipped;
      if (a.pair === b.pair) {
        setMatched((m) => ({ ...m, [a.pair]: true }));
        setFlipped([]);
      } else {
        setTimeout(() => setFlipped([]), 800);
      }
    }
  };

  if (!pairs || pairs.length === 0) {
    return (
      <div className="p-4 bg-yellow-50 border border-yellow-200 rounded-md text-yellow-800 text-sm">
        No memory game configured.
      </div>
    );
  }

  return (
    <div>
      <div className="grid grid-cols-4 gap-2">
        {deck.map((card) => {
          const isFaceUp = flipped.find((c) => c.id === card.id) || matched[card.pair];
          return (
            <button
              key={card.id}
              onClick={() => flip(card)}
              className={`h-16 border rounded flex items-center justify-center ${isFaceUp ? 'bg-blue-50 border-blue-300' : 'bg-white border-gray-200'}`}
            >
              {isFaceUp ? card.label : '?'}
            </button>
          );
        })}
      </div>
      <div className="text-sm text-gray-600 mt-3">Moves: {moves}</div>
    </div>
  );
};

export default MemoryGame;


