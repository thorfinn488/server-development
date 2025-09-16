import React, { useState, useEffect } from 'react';
import { useParams, Link } from 'react-router-dom';
import axios from 'axios';
import { 
  BookOpen, 
  Clock, 
  Star, 
  Play, 
  CheckCircle, 
  Trophy,
  ArrowRight,
  AlertCircle,
  Shield,
  Flame,
  Droplets,
  Wind,
  Mountain
} from 'lucide-react';
import LoadingSpinner from '../../components/common/LoadingSpinner';
import toast from 'react-hot-toast';

const ModuleDetail = () => {
  const { id } = useParams();
  const [module, setModule] = useState(null);
  const [userProgress, setUserProgress] = useState(null);
  const [loading, setLoading] = useState(true);
  const [starting, setStarting] = useState(false);

  useEffect(() => {
    fetchModule();
  }, [id]);

  const fetchModule = async () => {
    try {
      setLoading(true);
      const response = await axios.get(`/api/learning/modules/${id}`);
      setModule(response.data.module);
      setUserProgress(response.data.userProgress);
    } catch (error) {
      toast.error('Failed to load module');
    } finally {
      setLoading(false);
    }
  };

  const handleStartModule = async () => {
    try {
      setStarting(true);
      await axios.post(`/api/learning/modules/${id}/start`);
      toast.success('Module started successfully!');
      fetchModule(); // Refresh data
    } catch (error) {
      toast.error(error.response?.data?.message || 'Failed to start module');
    } finally {
      setStarting(false);
    }
  };

  const getDisasterIcon = (type) => {
    const icons = {
      earthquake: Mountain,
      flood: Droplets,
      fire: Flame,
      cyclone: Wind,
      tsunami: Droplets,
      landslide: Mountain,
      drought: '☀️',
      heatwave: '🌡️',
      coldwave: '❄️'
    };
    return icons[type] || AlertCircle;
  };

  const getDifficultyColor = (difficulty) => {
    switch (difficulty) {
      case 'beginner':
        return 'bg-green-100 text-green-800';
      case 'intermediate':
        return 'bg-yellow-100 text-yellow-800';
      case 'advanced':
        return 'bg-red-100 text-red-800';
      default:
        return 'bg-gray-100 text-gray-800';
    }
  };

  if (loading) {
    return (
      <div className="flex justify-center items-center h-64">
        <LoadingSpinner size="lg" />
      </div>
    );
  }

  if (!module) {
    return (
      <div className="text-center py-12">
        <AlertCircle className="mx-auto h-12 w-12 text-gray-400" />
        <h3 className="mt-2 text-sm font-medium text-gray-900">Module not found</h3>
        <p className="mt-1 text-sm text-gray-500">
          The module you're looking for doesn't exist or has been removed.
        </p>
        <Link
          to="/learning"
          className="mt-4 inline-flex items-center px-4 py-2 border border-transparent text-sm font-medium rounded-md text-blue-600 bg-blue-100 hover:bg-blue-200"
        >
          Back to Learning Modules
        </Link>
      </div>
    );
  }

  const DisasterIcon = getDisasterIcon(module.disasterType);
  const isCompleted = userProgress?.status === 'completed';
  const isInProgress = userProgress?.status === 'in_progress';

  return (
    <div className="max-w-4xl mx-auto">
      {/* Header */}
      <div className="bg-white rounded-lg shadow-sm border border-gray-200 p-6 mb-6">
        <div className="flex items-start justify-between mb-4">
          <div className="flex items-center space-x-4">
            <div className="p-3 bg-blue-100 rounded-lg">
              {typeof DisasterIcon === 'string' ? (
                <span className="text-3xl">{DisasterIcon}</span>
              ) : (
                <DisasterIcon className="w-8 h-8 text-blue-600" />
              )}
            </div>
            <div>
              <h1 className="text-3xl font-bold text-gray-900">{module.title}</h1>
              <p className="text-gray-600 capitalize">
                {module.disasterType} • {module.targetAgeGroup.replace('_', ' ')} • {module.region}
              </p>
            </div>
          </div>
          <div className="flex items-center space-x-2">
            <span className={`px-3 py-1 rounded-full text-sm font-medium ${getDifficultyColor(module.difficultyLevel)}`}>
              {module.difficultyLevel}
            </span>
            {isCompleted && <CheckCircle className="w-6 h-6 text-green-600" />}
          </div>
        </div>

        <p className="text-gray-700 text-lg mb-6">{module.description}</p>

        {/* Stats */}
        <div className="grid grid-cols-2 md:grid-cols-4 gap-4 mb-6">
          <div className="text-center">
            <Clock className="w-6 h-6 text-gray-400 mx-auto mb-1" />
            <p className="text-sm text-gray-600">Duration</p>
            <p className="font-semibold">{module.estimatedDuration} min</p>
          </div>
          <div className="text-center">
            <Trophy className="w-6 h-6 text-gray-400 mx-auto mb-1" />
            <p className="text-sm text-gray-600">Points</p>
            <p className="font-semibold">{module.points?.completion || 0}</p>
          </div>
          <div className="text-center">
            <Star className="w-6 h-6 text-gray-400 mx-auto mb-1" />
            <p className="text-sm text-gray-600">Avg Score</p>
            <p className="font-semibold">{module.averageScore || 0}%</p>
          </div>
          <div className="text-center">
            <BookOpen className="w-6 h-6 text-gray-400 mx-auto mb-1" />
            <p className="text-sm text-gray-600">Completion</p>
            <p className="font-semibold">{module.completionRate || 0}%</p>
          </div>
        </div>

        {/* Progress Bar */}
        {isInProgress && (
          <div className="mb-6">
            <div className="flex justify-between text-sm text-gray-600 mb-2">
              <span>Your Progress</span>
              <span>{userProgress.progress}%</span>
            </div>
            <div className="w-full bg-gray-200 rounded-full h-3">
              <div
                className="bg-blue-600 h-3 rounded-full transition-all duration-300"
                style={{ width: `${userProgress.progress}%` }}
              ></div>
            </div>
            <p className="text-sm text-gray-600 mt-2">
              Score: {userProgress.score} points • Time spent: {Math.round(userProgress.timeSpent)} minutes
            </p>
          </div>
        )}

        {/* Action Buttons */}
        <div className="flex space-x-4">
          {!isInProgress && !isCompleted ? (
            <button
              onClick={handleStartModule}
              disabled={starting}
              className="flex items-center px-6 py-3 bg-blue-600 text-white rounded-lg hover:bg-blue-700 disabled:opacity-50 disabled:cursor-not-allowed"
            >
              {starting ? (
                <LoadingSpinner size="sm" />
              ) : (
                <>
                  <Play className="w-5 h-5 mr-2" />
                  Start Learning
                </>
              )}
            </button>
          ) : (
            <>
              <Link
                to={`/learning/${id}/quiz`}
                className="flex items-center px-6 py-3 bg-green-600 text-white rounded-lg hover:bg-green-700"
              >
                <BookOpen className="w-5 h-5 mr-2" />
                Take Quiz
              </Link>
              <Link
                to={`/learning/${id}/simulation`}
                className="flex items-center px-6 py-3 bg-purple-600 text-white rounded-lg hover:bg-purple-700"
              >
                <Shield className="w-5 h-5 mr-2" />
                Start Simulation
              </Link>
            </>
          )}
        </div>
      </div>

      {/* Content Sections */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Learning Content */}
        <div className="bg-white rounded-lg shadow-sm border border-gray-200 p-6">
          <h2 className="text-xl font-semibold text-gray-900 mb-4">Learning Content</h2>
          
          {module.content && (
            <div className="space-y-4">
              {module.content.introduction && (
                <div>
                  <h3 className="font-medium text-gray-900 mb-2">Introduction</h3>
                  <p className="text-gray-700">{module.content.introduction}</p>
                </div>
              )}

              {module.content.causes && module.content.causes.length > 0 && (
                <div>
                  <h3 className="font-medium text-gray-900 mb-2">Causes</h3>
                  <ul className="list-disc list-inside space-y-1 text-gray-700">
                    {module.content.causes.map((cause, index) => (
                      <li key={index}>{cause}</li>
                    ))}
                  </ul>
                </div>
              )}

              {module.content.warningSigns && module.content.warningSigns.length > 0 && (
                <div>
                  <h3 className="font-medium text-gray-900 mb-2">Warning Signs</h3>
                  <ul className="list-disc list-inside space-y-1 text-gray-700">
                    {module.content.warningSigns.map((sign, index) => (
                      <li key={index}>{sign}</li>
                    ))}
                  </ul>
                </div>
              )}

              {module.content.doAndDonts && (
                <div>
                  <h3 className="font-medium text-gray-900 mb-2">Do's and Don'ts</h3>
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                    <div>
                      <h4 className="font-medium text-green-700 mb-2">Do's</h4>
                      <ul className="list-disc list-inside space-y-1 text-gray-700">
                        {module.content.doAndDonts.do.map((item, index) => (
                          <li key={index}>{item}</li>
                        ))}
                      </ul>
                    </div>
                    <div>
                      <h4 className="font-medium text-red-700 mb-2">Don'ts</h4>
                      <ul className="list-disc list-inside space-y-1 text-gray-700">
                        {module.content.doAndDonts.dont.map((item, index) => (
                          <li key={index}>{item}</li>
                        ))}
                      </ul>
                    </div>
                  </div>
                </div>
              )}
            </div>
          )}
        </div>

        {/* Module Info */}
        <div className="space-y-6">
          {/* Quiz Info */}
          {module.quiz && (
            <div className="bg-white rounded-lg shadow-sm border border-gray-200 p-6">
              <h3 className="text-lg font-semibold text-gray-900 mb-3">Quiz</h3>
              <div className="space-y-2 text-sm text-gray-600">
                <div className="flex justify-between">
                  <span>Questions:</span>
                  <span className="font-medium">{module.quiz.questions.length}</span>
                </div>
                <div className="flex justify-between">
                  <span>Passing Score:</span>
                  <span className="font-medium">{module.quiz.passingScore}%</span>
                </div>
                <div className="flex justify-between">
                  <span>Time Limit:</span>
                  <span className="font-medium">{module.quiz.timeLimit} min</span>
                </div>
                <div className="flex justify-between">
                  <span>Points:</span>
                  <span className="font-medium">{module.points?.quiz || 0}</span>
                </div>
              </div>
            </div>
          )}

          {/* Simulation Info */}
          {module.simulation && (
            <div className="bg-white rounded-lg shadow-sm border border-gray-200 p-6">
              <h3 className="text-lg font-semibold text-gray-900 mb-3">Simulation</h3>
              <div className="space-y-2 text-sm text-gray-600">
                <div className="flex justify-between">
                  <span>Scenarios:</span>
                  <span className="font-medium">{module.simulation.scenarios.length}</span>
                </div>
                <div className="flex justify-between">
                  <span>Points:</span>
                  <span className="font-medium">{module.points?.simulation || 0}</span>
                </div>
              </div>
            </div>
          )}

          {/* Prerequisites */}
          {module.prerequisites && module.prerequisites.length > 0 && (
            <div className="bg-yellow-50 border border-yellow-200 rounded-lg p-4">
              <h3 className="text-sm font-medium text-yellow-800 mb-2">Prerequisites</h3>
              <p className="text-sm text-yellow-700">
                Complete the prerequisite modules before starting this one.
              </p>
            </div>
          )}

          {/* Tags */}
          {module.tags && module.tags.length > 0 && (
            <div className="bg-white rounded-lg shadow-sm border border-gray-200 p-6">
              <h3 className="text-lg font-semibold text-gray-900 mb-3">Tags</h3>
              <div className="flex flex-wrap gap-2">
                {module.tags.map((tag, index) => (
                  <span
                    key={index}
                    className="px-2 py-1 bg-gray-100 text-gray-700 rounded-full text-sm"
                  >
                    {tag}
                  </span>
                ))}
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};

export default ModuleDetail;
