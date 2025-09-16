import React, { useState, useMemo, useEffect } from 'react';
import { CheckCircle, XCircle, Clock, HelpCircle, ArrowRight } from 'lucide-react';

const QuizPlayer = ({ questions = [], timeLimit = 10, onComplete }) => {
  const [current, setCurrent] = useState(0);
  const [answers, setAnswers] = useState(Array(questions.length).fill(null));
  const [submitted, setSubmitted] = useState(false);
  const [timeLeft, setTimeLeft] = useState(timeLimit * 60);

  useEffect(() => {
    if (submitted) return;
    const timer = setInterval(() => setTimeLeft((t) => Math.max(0, t - 1)), 1000);
    return () => clearInterval(timer);
  }, [submitted]);

  useEffect(() => {
    if (timeLeft === 0 && !submitted) handleSubmit();
  }, [timeLeft, submitted]);

  const score = useMemo(() => {
    return answers.reduce((sum, ans, idx) => {
      if (ans === null) return sum;
      const q = questions[idx];
      return sum + (ans === q.correctAnswer ? (q.points || 1) : 0);
    }, 0);
  }, [answers, questions]);

  const handleSelect = (optionIdx) => {
    if (submitted) return;
    const updated = [...answers];
    updated[current] = optionIdx;
    setAnswers(updated);
  };

  const next = () => setCurrent((c) => Math.min(questions.length - 1, c + 1));
  const prev = () => setCurrent((c) => Math.max(0, c - 1));

  const handleSubmit = () => {
    setSubmitted(true);
    onComplete?.({ score, total: questions.length, answers });
  };

  if (!questions || questions.length === 0) {
    return (
      <div className="p-4 bg-yellow-50 border border-yellow-200 rounded-md text-yellow-800 text-sm">
        No quiz available.
      </div>
    );
  }

  const q = questions[current];
  const minutes = Math.floor(timeLeft / 60);
  const seconds = (timeLeft % 60).toString().padStart(2, '0');

  return (
    <div className="space-y-4">
      <div className="flex items-center justify-between">
        <div className="text-sm text-gray-600">Question {current + 1} / {questions.length}</div>
        <div className={`flex items-center text-sm px-2 py-1 rounded ${timeLeft < 30 ? 'bg-red-100 text-red-700' : 'bg-gray-100 text-gray-700'}`}>
          <Clock className="w-4 h-4 mr-1" /> {minutes}:{seconds}
        </div>
      </div>

      <div className="p-4 bg-white rounded-lg border border-gray-200">
        <div className="flex items-start space-x-3">
          <HelpCircle className="w-5 h-5 text-blue-600 mt-1" />
          <div className="flex-1">
            <p className="font-medium text-gray-900">{q.question}</p>
            {q.visual && (
              <img src={q.visual} alt="question" className="mt-3 rounded" />
            )}
          </div>
        </div>

        <div className="mt-4 grid grid-cols-1 gap-2">
          {q.options.map((opt, idx) => {
            const isSelected = answers[current] === idx;
            const isCorrect = submitted && q.correctAnswer === idx;
            const isWrong = submitted && isSelected && !isCorrect;
            return (
              <button
                key={idx}
                onClick={() => handleSelect(idx)}
                className={`w-full text-left px-3 py-2 rounded border transition-colors ${
                  isCorrect
                    ? 'border-green-300 bg-green-50 text-green-800'
                    : isWrong
                    ? 'border-red-300 bg-red-50 text-red-800'
                    : isSelected
                    ? 'border-blue-300 bg-blue-50 text-blue-800'
                    : 'border-gray-200 hover:bg-gray-50'
                }`}
                disabled={submitted}
              >
                {opt}
              </button>
            );
          })}
        </div>

        {submitted && q.explanation && (
          <div className="mt-3 text-sm text-gray-600">
            <span className="font-medium">Explanation: </span>{q.explanation}
          </div>
        )}
      </div>

      <div className="flex items-center justify-between">
        <div className="space-x-2">
          <button onClick={prev} disabled={current === 0} className="px-3 py-2 bg-gray-100 rounded disabled:opacity-50">Prev</button>
          <button onClick={next} disabled={current === questions.length - 1} className="px-3 py-2 bg-gray-100 rounded disabled:opacity-50">Next</button>
        </div>
        {!submitted ? (
          <button onClick={handleSubmit} className="px-4 py-2 bg-blue-600 text-white rounded flex items-center">
            Submit <ArrowRight className="w-4 h-4 ml-2" />
          </button>
        ) : (
          <div className="flex items-center space-x-3 text-sm">
            <span className="flex items-center text-green-700"><CheckCircle className="w-4 h-4 mr-1" /> Score: {score}</span>
            <span className="flex items-center text-gray-600"><XCircle className="w-4 h-4 mr-1" /> Correct: {answers.filter((a, i)=> a===questions[i].correctAnswer).length}/{questions.length}</span>
          </div>
        )}
      </div>
    </div>
  );
};

export default QuizPlayer;


