import React, { useState, useEffect } from 'react';
import { useAuth } from '../../contexts/AuthContext';
import axios from 'axios';
import AgeAppropriateContent from '../../components/learning/AgeAppropriateContent';
import { 
  BookOpen, 
  Filter, 
  Search, 
  Users, 
  Brain, 
  Target, 
  Shield,
  Zap,
  Heart,
  Gamepad2,
  Puzzle,
  Clock,
  Star
} from 'lucide-react';
import LoadingSpinner from '../../components/common/LoadingSpinner';

const AgeAppropriateLearning = () => {
  const { user } = useAuth();
  const [contents, setContents] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [selectedContent, setSelectedContent] = useState(null);
  const [filters, setFilters] = useState({
    disasterType: '',
    region: '',
    ageGroup: ''
  });
  const [disasterTypes, setDisasterTypes] = useState([]);

  useEffect(() => {
    fetchContents();
    fetchDisasterTypes();
  }, [filters]);

  const fetchContents = async () => {
    try {
      setLoading(true);
      const params = new URLSearchParams();
      
      Object.entries(filters).forEach(([key, value]) => {
        if (value) params.append(key, value);
      });

      const response = await axios.get(`/api/age-group-content?${params}`);
      setContents(response.data.contents);
    } catch (err) {
      setError('Failed to load content');
    } finally {
      setLoading(false);
    }
  };

  const fetchDisasterTypes = async () => {
    try {
      const response = await axios.get('/api/learning/disaster-types');
      setDisasterTypes(response.data.disasterTypes);
    } catch (err) {
      console.error('Failed to fetch disaster types:', err);
    }
  };

  const handleFilterChange = (key, value) => {
    setFilters(prev => ({
      ...prev,
      [key]: value
    }));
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
      primary: 'text-pink-600 bg-pink-100 border-pink-200',
      secondary: 'text-blue-600 bg-blue-100 border-blue-200',
      higher_secondary: 'text-green-600 bg-green-100 border-green-200',
      college: 'text-purple-600 bg-purple-100 border-purple-200'
    };
    return colors[ageGroup] || 'text-gray-600 bg-gray-100 border-gray-200';
  };

  const getAgeGroupDescription = (ageGroup) => {
    const descriptions = {
      primary: 'Ages 5-10 • Simple language, lots of visuals, storytelling approach',
      secondary: 'Ages 11-14 • Interactive content, basic science, practical activities',
      higher_secondary: 'Ages 15-17 • Advanced concepts, practical applications, real-world examples',
      college: 'Ages 18+ • Academic approach, detailed analysis, professional level'
    };
    return descriptions[ageGroup] || '';
  };

  const getVisualStyleIcon = (style) => {
    const icons = {
      bright: Zap,
      professional: Shield,
      minimal: BookOpen
    };
    return icons[style] || BookOpen;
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

  return (
    <div className="max-w-7xl mx-auto">
      <div className="mb-6">
        <h1 className="text-3xl font-bold text-gray-900">Age-Appropriate Learning</h1>
        <p className="mt-2 text-gray-600">
          Content tailored specifically for your age group and learning level
        </p>
      </div>

      {/* User's Age Group Info */}
      <div className="bg-gradient-to-r from-blue-500 to-purple-600 rounded-lg p-6 text-white mb-6">
        <div className="flex items-center space-x-4">
          <div className="p-3 bg-white bg-opacity-20 rounded-lg">
            {React.createElement(getAgeGroupIcon(getUserAgeGroup()), { className: "w-8 h-8" })}
          </div>
          <div>
            <h2 className="text-2xl font-bold">
              {getUserAgeGroup().replace('_', ' ').toUpperCase()} Level
            </h2>
            <p className="text-blue-100">
              {getAgeGroupDescription(getUserAgeGroup())}
            </p>
          </div>
        </div>
      </div>

      {/* Filters */}
      <div className="bg-white p-6 rounded-lg shadow-sm border border-gray-200 mb-6">
        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">
              Disaster Type
            </label>
            <select
              value={filters.disasterType}
              onChange={(e) => handleFilterChange('disasterType', e.target.value)}
              className="block w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-blue-500 focus:border-blue-500 sm:text-sm"
            >
              <option value="">All Types</option>
              {disasterTypes.map((type) => (
                <option key={type.value} value={type.value}>
                  {type.icon} {type.label}
                </option>
              ))}
            </select>
          </div>

          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">
              Region
            </label>
            <select
              value={filters.region}
              onChange={(e) => handleFilterChange('region', e.target.value)}
              className="block w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-blue-500 focus:border-blue-500 sm:text-sm"
            >
              <option value="">All Regions</option>
              <option value="north">North India</option>
              <option value="south">South India</option>
              <option value="east">East India</option>
              <option value="west">West India</option>
              <option value="northeast">Northeast India</option>
              <option value="central">Central India</option>
              <option value="all">All India</option>
            </select>
          </div>

          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">
              Age Group
            </label>
            <select
              value={filters.ageGroup}
              onChange={(e) => handleFilterChange('ageGroup', e.target.value)}
              className="block w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-blue-500 focus:border-blue-500 sm:text-sm"
            >
              <option value="">All Age Groups</option>
              <option value="primary">Primary (5-10)</option>
              <option value="secondary">Secondary (11-14)</option>
              <option value="higher_secondary">Higher Secondary (15-17)</option>
              <option value="college">College (18+)</option>
            </select>
          </div>
        </div>
      </div>

      {/* Content Selection */}
      {selectedContent ? (
        <div>
          <button
            onClick={() => setSelectedContent(null)}
            className="mb-4 flex items-center text-blue-600 hover:text-blue-800"
          >
            ← Back to Content List
          </button>
          <AgeAppropriateContent 
            disasterType={selectedContent.disasterType}
            region={selectedContent.region}
          />
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {contents.map((content) => {
            const AgeGroupIcon = getAgeGroupIcon(content.ageGroup);
            const VisualStyleIcon = getVisualStyleIcon(content.content?.visualStyle?.colorScheme);
            const PedagogyIcon = getPedagogyIcon(content.content?.pedagogy?.method);

            return (
              <div
                key={content._id}
                onClick={() => setSelectedContent(content)}
                className="bg-white rounded-lg shadow-sm border border-gray-200 hover:shadow-md transition-shadow cursor-pointer"
              >
                <div className="p-6">
                  {/* Header */}
                  <div className="flex items-start justify-between mb-4">
                    <div className="flex items-center space-x-3">
                      <div className={`p-2 rounded-lg ${getAgeGroupColor(content.ageGroup)}`}>
                        <AgeGroupIcon className="w-6 h-6" />
                      </div>
                      <div>
                        <h3 className="text-lg font-semibold text-gray-900">
                          {content.content?.introduction?.title || content.disasterType}
                        </h3>
                        <p className="text-sm text-gray-600 capitalize">
                          {content.disasterType} • {content.ageGroup.replace('_', ' ')}
                        </p>
                      </div>
                    </div>
                    <span className={`px-2 py-1 rounded-full text-xs font-medium ${getAgeGroupColor(content.ageGroup)}`}>
                      {content.ageGroup.replace('_', ' ')}
                    </span>
                  </div>

                  {/* Description */}
                  <p className="text-gray-700 text-sm mb-4 line-clamp-2">
                    {content.content?.introduction?.description || 'Learn about disaster preparedness...'}
                  </p>

                  {/* Content Style Indicators */}
                  <div className="grid grid-cols-2 gap-2 mb-4">
                    <div className="flex items-center space-x-1 text-xs text-gray-600">
                      <VisualStyleIcon className="w-3 h-3" />
                      <span className="capitalize">{content.content?.visualStyle?.colorScheme || 'N/A'}</span>
                    </div>
                    <div className="flex items-center space-x-1 text-xs text-gray-600">
                      <PedagogyIcon className="w-3 h-3" />
                      <span className="capitalize">{content.content?.pedagogy?.method || 'N/A'}</span>
                    </div>
                  </div>

                  {/* Interactive Elements Preview */}
                  <div className="flex items-center justify-between text-xs text-gray-500">
                    <div className="flex items-center space-x-3">
                      {content.summary?.hasGames && (
                        <div className="flex items-center space-x-1">
                          <Gamepad2 className="w-3 h-3" />
                          <span>Games</span>
                        </div>
                      )}
                      {content.summary?.hasQuizzes && (
                        <div className="flex items-center space-x-1">
                          <BookOpen className="w-3 h-3" />
                          <span>Quiz</span>
                        </div>
                      )}
                      {content.summary?.hasSimulations && (
                        <div className="flex items-center space-x-1">
                          <Puzzle className="w-3 h-3" />
                          <span>Simulation</span>
                        </div>
                      )}
                    </div>
                    <div className="flex items-center space-x-1">
                      <Clock className="w-3 h-3" />
                      <span>{content.assessment?.timeLimit || 0} min</span>
                    </div>
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      )}

      {contents.length === 0 && !loading && (
        <div className="text-center py-12">
          <BookOpen className="mx-auto h-12 w-12 text-gray-400" />
          <h3 className="mt-2 text-sm font-medium text-gray-900">No content found</h3>
          <p className="mt-1 text-sm text-gray-500">
            Try adjusting your search criteria or check back later for new content.
          </p>
        </div>
      )}
    </div>
  );
};

export default AgeAppropriateLearning;
