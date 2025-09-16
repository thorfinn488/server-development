import React, { useState } from 'react';
import { Shield, ThumbsUp, AlertTriangle } from 'lucide-react';

const SimulationPlayer = ({ scenarios = [], onComplete }) => {
  const [current, setCurrent] = useState(0);
  const [choices, setChoices] = useState([]);
  const [score, setScore] = useState(0);
  const [finished, setFinished] = useState(false);

  if (!scenarios || scenarios.length === 0) {
    return (
      <div className="p-4 bg-yellow-50 border border-yellow-200 rounded-md text-yellow-800 text-sm">
        No simulation available.
      </div>
    );
  }

  const scenario = scenarios[current];

  const choose = (idx) => {
    if (finished) return;
    const choice = scenario.choices[idx];
    const newScore = score + (choice.points || 0);
    setScore(newScore);
    setChoices((prev) => [...prev, idx]);

    if (current === scenarios.length - 1) {
      setFinished(true);
      onComplete?.({ score: newScore, choices: [...choices, idx] });
    } else {
      setCurrent((c) => c + 1);
    }
  };

  return (
    <div className="space-y-4">
      <div className="p-4 bg-white rounded-lg border border-gray-200">
        <div className="flex items-start space-x-3">
          <Shield className="w-5 h-5 text-purple-600 mt-1" />
          <div className="flex-1">
            <p className="font-medium text-gray-900">{scenario.title || 'Scenario'}</p>
            <p className="text-sm text-gray-700 mt-1">{scenario.description}</p>
          </div>
        </div>

        <div className="mt-4 grid grid-cols-1 gap-2">
          {scenario.choices.map((c, idx) => (
            <button
              key={idx}
              onClick={() => choose(idx)}
              className={`w-full text-left px-3 py-2 rounded border transition-colors ${
                c.isCorrect ? 'hover:border-green-300 hover:bg-green-50' : 'hover:border-gray-300 hover:bg-gray-50'
              }`}
              disabled={finished}
            >
              <div className="font-medium text-gray-900">{c.option || c.text}</div>
              {finished && (
                <div className={`text-xs mt-1 ${c.isCorrect ? 'text-green-700' : 'text-gray-600'}`}>{c.consequence}</div>
              )}
            </button>
          ))}
        </div>
      </div>

      <div className="flex items-center justify-between">
        <div className="text-sm text-gray-600">Scenario {current + 1} / {scenarios.length}</div>
        {finished ? (
          <div className="flex items-center text-green-700 text-sm">
            <ThumbsUp className="w-4 h-4 mr-1" /> Score: {score}
          </div>
        ) : (
          <div className="flex items-center text-gray-600 text-sm">
            <AlertTriangle className="w-4 h-4 mr-1" /> Choose the best action
          </div>
        )}
      </div>
    </div>
  );
};

export default SimulationPlayer;


