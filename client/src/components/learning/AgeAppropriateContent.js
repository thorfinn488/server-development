import React, { useState, useEffect } from 'react';
import { useAuth } from '../../contexts/AuthContext';
import axios from 'axios';
import { 
  BookOpen, 
  Play, 
  Users, 
  Clock, 
  Star, 
  Target,
  Brain,
  Heart,
  Shield,
  Zap,
  Gamepad2,
  Puzzle,
  Mic,
  Eye,
  Volume2
} from 'lucide-react';
import LoadingSpinner from '../common/LoadingSpinner';
import QuizPlayer from './QuizPlayer';
import SimulationPlayer from './SimulationPlayer';
import MatchingGame from './games/MatchingGame';
import MemoryGame from './games/MemoryGame';

const AgeAppropriateContent = ({ disasterType, region }) => {
  const { user } = useAuth();
  const [content, setContent] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => {
    fetchAgeAppropriateContent();
  }, [disasterType, region, user]);

  const fetchAgeAppropriateContent = async () => {
    try {
      setLoading(true);
      const params = new URLSearchParams();
      if (disasterType) params.append('disasterType', disasterType);
      if (region) params.append('region', region);
      
      const response = await axios.get(`/api/age-group-content?${params}`);
      
      // Find content for user's age group
      const userAgeGroup = getUserAgeGroup();
      const userContent = response.data.contents.find(c => c.ageGroup === userAgeGroup);
      
      if (userContent) {
        // Fetch full content details
        const fullContent = await axios.get(`/api/age-group-content/${userContent._id}`);
        setContent(fullContent.data.content);
      } else {
        setError('No age-appropriate content available for your age group');
      }
    } catch (err) {
      setError('Failed to load content');
    } finally {
      setLoading(false);
    }
  };

  const getUserAgeGroup = () => {
    if (user.age <= 10) return 'primary';
    if (user.age <= 14) return 'secondary';
    if (user.age <= 17) return 'higher_secondary';
    return 'college';
  };

  const getAgeGroupIcon = (ageGroup) => {
    const icons = {
      primary: Brain,
      secondary: Users,
      higher_secondary: Target,
      college: Shield
    };
    return icons[ageGroup] || BookOpen;
  };

  const getAgeGroupColor = (ageGroup) => {
    const colors = {
      primary: 'text-pink-600 bg-pink-100',
      secondary: 'text-blue-600 bg-blue-100',
      higher_secondary: 'text-green-600 bg-green-100',
      college: 'text-purple-600 bg-purple-100'
    };
    return colors[ageGroup] || 'text-gray-600 bg-gray-100';
  };

  const getVisualStyleIcon = (style) => {
    const icons = {
      bright: Zap,
      professional: Shield,
      minimal: Eye
    };
    return icons[style] || Eye;
  };

  const getPedagogyIcon = (method) => {
    const icons = {
      storytelling: Heart,
      interactive: Gamepad2,
      academic: BookOpen,
      practical: Target
    };
    return icons[method] || BookOpen;
  };

  if (loading) {
    return (
      <div className="flex justify-center items-center h-64">
        <LoadingSpinner size="lg" />
      </div>
    );
  }

  if (error) {
    return (
      <div className="bg-red-50 border border-red-200 rounded-md p-4">
        <p className="text-red-800">{error}</p>
      </div>
    );
  }

  if (!content) {
    return (
      <div className="text-center py-12">
        <BookOpen className="mx-auto h-12 w-12 text-gray-400" />
        <h3 className="mt-2 text-sm font-medium text-gray-900">No content available</h3>
        <p className="mt-1 text-sm text-gray-500">
          No age-appropriate content found for this disaster type.
        </p>
      </div>
    );
  }

  const AgeGroupIcon = getAgeGroupIcon(content.ageGroup);
  const VisualStyleIcon = getVisualStyleIcon(content.content.visualStyle.colorScheme);
  const PedagogyIcon = getPedagogyIcon(content.content.pedagogy.method);

  return (
    <div className="max-w-4xl mx-auto">
      {/* Header */}
      <div className="bg-white rounded-lg shadow-sm border border-gray-200 p-6 mb-6">
        <div className="flex items-start justify-between mb-4">
          <div className="flex items-center space-x-4">
            <div className={`p-3 rounded-lg ${getAgeGroupColor(content.ageGroup)}`}>
              <AgeGroupIcon className="w-8 h-8" />
            </div>
            <div>
              <h1 className="text-3xl font-bold text-gray-900">
                {content.content.introduction.title}
              </h1>
              <p className="text-gray-600 capitalize">
                {content.disasterType} • {content.ageGroup.replace('_', ' ')} • {content.region}
              </p>
            </div>
          </div>
          <div className="flex items-center space-x-2">
            <span className={`px-3 py-1 rounded-full text-sm font-medium ${getAgeGroupColor(content.ageGroup)}`}>
              {content.ageGroup.replace('_', ' ')}
            </span>
          </div>
        </div>

        <p className="text-gray-700 text-lg mb-6">
          {content.content.introduction.description}
        </p>

        {/* Learning Objectives */}
        <div className="mb-6">
          <h3 className="text-lg font-semibold text-gray-900 mb-3">Learning Objectives</h3>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-2">
            {content.content.introduction.objectives.map((objective, index) => (
              <div key={index} className="flex items-center space-x-2">
                <Target className="w-4 h-4 text-blue-600" />
                <span className="text-sm text-gray-700">{objective}</span>
              </div>
            ))}
          </div>
        </div>

        {/* Content Style Indicators */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
          <div className="flex items-center space-x-2 p-3 bg-gray-50 rounded-lg">
            <VisualStyleIcon className="w-5 h-5 text-gray-600" />
            <div>
              <p className="text-sm font-medium text-gray-900">Visual Style</p>
              <p className="text-xs text-gray-600 capitalize">{content.content.visualStyle.colorScheme}</p>
            </div>
          </div>
          <div className="flex items-center space-x-2 p-3 bg-gray-50 rounded-lg">
            <PedagogyIcon className="w-5 h-5 text-gray-600" />
            <div>
              <p className="text-sm font-medium text-gray-900">Learning Method</p>
              <p className="text-xs text-gray-600 capitalize">{content.content.pedagogy.method}</p>
            </div>
          </div>
          <div className="flex items-center space-x-2 p-3 bg-gray-50 rounded-lg">
            <BookOpen className="w-5 h-5 text-gray-600" />
            <div>
              <p className="text-sm font-medium text-gray-900">Language Level</p>
              <p className="text-xs text-gray-600 capitalize">{content.content.language.vocabulary}</p>
            </div>
          </div>
        </div>
      </div>

      {/* Content Sections */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Main Content */}
        <div className="space-y-6">
          {/* Causes */}
          {content.content.causes && content.content.causes.length > 0 && (
            <div className="bg-white rounded-lg shadow-sm border border-gray-200 p-6">
              <h3 className="text-xl font-semibold text-gray-900 mb-4">What Causes {content.disasterType}?</h3>
              <div className="space-y-4">
                {content.content.causes.map((cause, index) => (
                  <div key={index} className="p-4 bg-gray-50 rounded-lg">
                    <h4 className="font-medium text-gray-900 mb-2">{cause.title}</h4>
                    <p className="text-gray-700 mb-2">{cause.description}</p>
                    {cause.example && (
                      <div className="text-sm text-blue-600 mb-1">
                        <strong>Example:</strong> {cause.example}
                      </div>
                    )}
                    {cause.analogy && (
                      <div className="text-sm text-green-600">
                        <strong>Think of it like:</strong> {cause.analogy}
                      </div>
                    )}
                  </div>
                ))}
              </div>
            </div>
          )}

          {/* Warning Signs */}
          {content.content.warningSigns && content.content.warningSigns.length > 0 && (
            <div className="bg-white rounded-lg shadow-sm border border-gray-200 p-6">
              <h3 className="text-xl font-semibold text-gray-900 mb-4">Warning Signs</h3>
              <div className="space-y-3">
                {content.content.warningSigns.map((sign, index) => (
                  <div key={index} className="flex items-start space-x-3 p-3 bg-yellow-50 rounded-lg">
                    <div className={`p-1 rounded-full ${
                      sign.urgency === 'immediate' ? 'bg-red-100' :
                      sign.urgency === 'soon' ? 'bg-orange-100' :
                      'bg-yellow-100'
                    }`}>
                      <Eye className={`w-4 h-4 ${
                        sign.urgency === 'immediate' ? 'text-red-600' :
                        sign.urgency === 'soon' ? 'text-orange-600' :
                        'text-yellow-600'
                      }`} />
                    </div>
                    <div className="flex-1">
                      <h4 className="font-medium text-gray-900">{sign.sign}</h4>
                      <p className="text-sm text-gray-700 mb-1">{sign.description}</p>
                      <p className="text-sm text-blue-600 font-medium">{sign.action}</p>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          )}

          {/* Do's and Don'ts */}
          {content.content.doAndDonts && (
            <div className="bg-white rounded-lg shadow-sm border border-gray-200 p-6">
              <h3 className="text-xl font-semibold text-gray-900 mb-4">Do's and Don'ts</h3>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                <div>
                  <h4 className="font-medium text-green-700 mb-3 flex items-center">
                    <Heart className="w-5 h-5 mr-2" />
                    Do's
                  </h4>
                  <div className="space-y-2">
                    {content.content.doAndDonts.do.map((item, index) => (
                      <div key={index} className="p-3 bg-green-50 rounded-lg">
                        <h5 className="font-medium text-gray-900">{item.action}</h5>
                        <p className="text-sm text-gray-700 mb-1">{item.description}</p>
                        <p className="text-xs text-green-600">{item.reason}</p>
                      </div>
                    ))}
                  </div>
                </div>
                <div>
                  <h4 className="font-medium text-red-700 mb-3 flex items-center">
                    <Shield className="w-5 h-5 mr-2" />
                    Don'ts
                  </h4>
                  <div className="space-y-2">
                    {content.content.doAndDonts.dont.map((item, index) => (
                      <div key={index} className="p-3 bg-red-50 rounded-lg">
                        <h5 className="font-medium text-gray-900">{item.action}</h5>
                        <p className="text-sm text-gray-700 mb-1">{item.description}</p>
                        <p className="text-xs text-red-600">{item.consequence}</p>
                      </div>
                    ))}
                  </div>
                </div>
              </div>
            </div>
          )}
        </div>

        {/* Interactive Elements */}
        <div className="space-y-6">
          {/* Quiz */}
          {content.interactiveElements.quizzes && content.interactiveElements.quizzes.length > 0 && (
            <div className="bg-white rounded-lg shadow-sm border border-gray-200 p-6">
              <h3 className="text-lg font-semibold text-gray-900 mb-4 flex items-center">
                <BookOpen className="w-5 h-5 mr-2" />
                Quiz
              </h3>
              <QuizPlayer
                questions={content.interactiveElements.quizzes}
                timeLimit={content.assessment?.timeLimit || 10}
                onComplete={() => {}}
              />
            </div>
          )}

          {/* Simulation */}
          {content.interactiveElements.simulations && content.interactiveElements.simulations.length > 0 && (
            <div className="bg-white rounded-lg shadow-sm border border-gray-200 p-6">
              <h3 className="text-lg font-semibold text-gray-900 mb-4 flex items-center">
                <Shield className="w-5 h-5 mr-2" />
                Simulation
              </h3>
              <SimulationPlayer
                scenarios={content.interactiveElements.simulations}
                onComplete={() => {}}
              />
            </div>
          )}

          {/* Games */}
          {content.interactiveElements.games && content.interactiveElements.games.length > 0 && (
            <div className="bg-white rounded-lg shadow-sm border border-gray-200 p-6">
              <h3 className="text-lg font-semibold text-gray-900 mb-4 flex items-center">
                <Gamepad2 className="w-5 h-5 mr-2" />
                Games
              </h3>
              <div className="space-y-4">
                {content.interactiveElements.games.map((game, index) => (
                  <div key={index} className="p-3 bg-blue-50 rounded-lg">
                    <h4 className="font-medium text-gray-900">{game.title}</h4>
                    <p className="text-sm text-gray-700 mb-2">{game.description}</p>
                    {game.type === 'matching' ? (
                      <MatchingGame items={game.items || []} onComplete={() => {}} />
                    ) : (
                      <MemoryGame pairs={game.pairs || []} onComplete={() => {}} />
                    )}
                  </div>
                ))}
              </div>
            </div>
          )}

          {/* Activities */}
          {content.interactiveElements.activities && content.interactiveElements.activities.length > 0 && (
            <div className="bg-white rounded-lg shadow-sm border border-gray-200 p-6">
              <h3 className="text-lg font-semibold text-gray-900 mb-4 flex items-center">
                <Puzzle className="w-5 h-5 mr-2" />
                Hands-on Activities
              </h3>
              <div className="space-y-3">
                {content.interactiveElements.activities.map((activity, index) => (
                  <div key={index} className="p-3 bg-green-50 rounded-lg">
                    <h4 className="font-medium text-gray-900">{activity.title}</h4>
                    <p className="text-sm text-gray-700 mb-2">{activity.description}</p>
                    <div className="text-xs text-gray-600">
                      <p>Duration: {activity.duration}</p>
                      <p>Materials: {activity.materials.join(', ')}</p>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          )}

          {/* Assessment Info */}
          <div className="bg-white rounded-lg shadow-sm border border-gray-200 p-6">
            <h3 className="text-lg font-semibold text-gray-900 mb-4 flex items-center">
              <Target className="w-5 h-5 mr-2" />
              Assessment
            </h3>
            <div className="space-y-2 text-sm text-gray-600">
              <div className="flex justify-between">
                <span>Questions:</span>
                <span className="font-medium">{content.assessment.quizQuestions}</span>
              </div>
              <div className="flex justify-between">
                <span>Passing Score:</span>
                <span className="font-medium">{content.assessment.passingScore}%</span>
              </div>
              <div className="flex justify-between">
                <span>Time Limit:</span>
                <span className="font-medium">{content.assessment.timeLimit} min</span>
              </div>
              <div className="flex justify-between">
                <span>Retry Attempts:</span>
                <span className="font-medium">{content.assessment.retryAttempts}</span>
              </div>
            </div>
          </div>

          {/* Accessibility Features */}
          <div className="bg-white rounded-lg shadow-sm border border-gray-200 p-6">
            <h3 className="text-lg font-semibold text-gray-900 mb-4 flex items-center">
              <Eye className="w-5 h-5 mr-2" />
              Accessibility Features
            </h3>
            <div className="grid grid-cols-2 gap-2">
              {Object.entries(content.accessibility).map(([feature, enabled]) => (
                <div key={feature} className="flex items-center space-x-2">
                  {enabled ? (
                    <div className="w-2 h-2 bg-green-500 rounded-full"></div>
                  ) : (
                    <div className="w-2 h-2 bg-gray-300 rounded-full"></div>
                  )}
                  <span className="text-sm text-gray-600 capitalize">
                    {feature.replace(/([A-Z])/g, ' $1').trim()}
                  </span>
                </div>
              ))}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default AgeAppropriateContent;
