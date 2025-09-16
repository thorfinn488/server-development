import React, { useState, useEffect } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { ArrowLeft, CheckCircle, XCircle, Clock } from 'lucide-react';
import QuizPlayer from '../../components/learning/QuizPlayer';

const Quiz = () => {
  const { id } = useParams();
  const navigate = useNavigate();
  const [quiz, setQuiz] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  useEffect(() => {
    // Fetch quiz data based on module ID
    const fetchQuiz = async () => {
      try {
        setLoading(true);
        // This would typically fetch from your API
        // const response = await fetch(`/api/learning/${id}/quiz`);
        // const data = await response.json();
        
        // Mock data for now
        const mockQuiz = {
          id: id,
          title: "Disaster Preparedness Quiz",
          description: "Test your knowledge about disaster preparedness",
          questions: [
            {
              id: 1,
              question: "What should you do during an earthquake?",
              options: [
                "Run outside immediately",
                "Drop, cover, and hold on",
                "Stand in a doorway",
                "Go to the basement"
              ],
              correctAnswer: 1,
              explanation: "The safest action during an earthquake is to drop to the ground, take cover under a sturdy table or desk, and hold on until the shaking stops."
            },
            {
              id: 2,
              question: "Which of the following is NOT part of an emergency kit?",
              options: [
                "Water",
                "Flashlight",
                "Perishable food",
                "First aid supplies"
              ],
              correctAnswer: 2,
              explanation: "Emergency kits should contain non-perishable food items that can last for several days without refrigeration."
            }
          ],
          timeLimit: 300 // 5 minutes in seconds
        };
        
        setQuiz(mockQuiz);
      } catch (err) {
        setError('Failed to load quiz');
        console.error('Error fetching quiz:', err);
      } finally {
        setLoading(false);
      }
    };

    fetchQuiz();
  }, [id]);

  if (loading) {
    return (
      <div className="flex items-center justify-center min-h-screen">
        <div className="animate-spin rounded-full h-32 w-32 border-b-2 border-blue-600"></div>
      </div>
    );
  }

  if (error) {
    return (
      <div className="text-center py-12">
        <XCircle className="mx-auto h-12 w-12 text-red-500 mb-4" />
        <h2 className="text-xl font-semibold text-gray-900 mb-2">Error Loading Quiz</h2>
        <p className="text-gray-600 mb-4">{error}</p>
        <button
          onClick={() => navigate(`/learning/${id}`)}
          className="inline-flex items-center px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700"
        >
          <ArrowLeft className="w-4 h-4 mr-2" />
          Back to Module
        </button>
      </div>
    );
  }

  return (
    <div className="max-w-4xl mx-auto">
      <div className="mb-6">
        <button
          onClick={() => navigate(`/learning/${id}`)}
          className="inline-flex items-center text-gray-600 hover:text-gray-900 mb-4"
        >
          <ArrowLeft className="w-4 h-4 mr-2" />
          Back to Module
        </button>
        
        <div className="bg-white rounded-lg shadow-sm border p-6">
          <h1 className="text-2xl font-bold text-gray-900 mb-2">{quiz.title}</h1>
          <p className="text-gray-600 mb-4">{quiz.description}</p>
          
          <div className="flex items-center text-sm text-gray-500">
            <Clock className="w-4 h-4 mr-1" />
            <span>{Math.floor(quiz.timeLimit / 60)} minutes</span>
            <span className="mx-2">•</span>
            <span>{quiz.questions.length} questions</span>
          </div>
        </div>
      </div>

      <QuizPlayer 
        quiz={quiz}
        onComplete={(score, timeTaken) => {
          console.log('Quiz completed:', { score, timeTaken });
          // Handle quiz completion
          navigate(`/learning/${id}`, { 
            state: { 
              quizCompleted: true, 
              score, 
              timeTaken 
            } 
          });
        }}
      />
    </div>
  );
};

export default Quiz;
