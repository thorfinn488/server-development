import React, { useState } from 'react';

const shuffle = (arr) => arr.map(v => ({ v, s: Math.random() })).sort((a,b)=>a.s-b.s).map(({v})=>v);

const MatchingGame = ({ items = [], onComplete }) => {
  const [left, setLeft] = useState(() => shuffle(items.map((it, i)=>({ key: i, label: it.label }))));
  const [right, setRight] = useState(() => shuffle(items.map((it, i)=>({ key: i, image: it.image }))));
  const [selectedLeft, setSelectedLeft] = useState(null);
  const [matched, setMatched] = useState({});

  const handleLeft = (key) => setSelectedLeft(key);
  const handleRight = (key) => {
    if (selectedLeft === null) return;
    const isMatch = selectedLeft === key;
    setMatched((m) => ({ ...m, [key]: isMatch }));
    setSelectedLeft(null);
    const allDone = Object.keys({ ...matched, [key]: isMatch }).length === items.length;
    if (allDone) onComplete?.({ correct: Object.values({ ...matched, [key]: isMatch }).filter(Boolean).length, total: items.length });
  };

  if (!items || items.length === 0) {
    return (
      <div className="p-4 bg-yellow-50 border border-yellow-200 rounded-md text-yellow-800 text-sm">
        No matching game configured.
      </div>
    );
  }

  return (
    <div className="grid grid-cols-2 gap-4">
      <div className="space-y-2">
        {left.map(({ key, label }) => (
          <button key={key} onClick={() => handleLeft(key)} className={`w-full px-3 py-2 border rounded text-left ${selectedLeft===key ? 'bg-blue-50 border-blue-300' : 'bg-white border-gray-200'}`}>
            {label}
          </button>
        ))}
      </div>
      <div className="space-y-2">
        {right.map(({ key, image }) => (
          <button key={key} onClick={() => handleRight(key)} className={`w-full px-3 py-2 border rounded ${matched[key]===true ? 'bg-green-50 border-green-300' : matched[key]===false ? 'bg-red-50 border-red-300' : 'bg-white border-gray-200'}`}>
            {image ? <img src={image} alt="match" className="h-10 object-contain mx-auto" /> : `Item ${key+1}`}
          </button>
        ))}
      </div>
    </div>
  );
};

export default MatchingGame;


