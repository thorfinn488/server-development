import React, { useState, useEffect } from 'react';
import axios from 'axios';
import { Trophy, Medal, Crown, Star, Clock, BookOpen } from 'lucide-react';
import LoadingSpinner from '../../components/common/LoadingSpinner';

const Leaderboard = () => {
  const [leaderboard, setLeaderboard] = useState([]);
  const [timeframe, setTimeframe] = useState('all');
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetchLeaderboard();
  }, [timeframe]);

  const fetchLeaderboard = async () => {
    try {
      setLoading(true);
      const response = await axios.get(`/api/gamification/leaderboard?timeframe=${timeframe}`);
      setLeaderboard(response.data.leaderboard);
    } catch (error) {
      console.error('Failed to fetch leaderboard:', error);
    } finally {
      setLoading(false);
    }
  };

  const getRankIcon = (rank) => {
    if (rank === 1) return <Crown className="w-6 h-6 text-yellow-500" />;
    if (rank === 2) return <Medal className="w-6 h-6 text-gray-400" />;
    if (rank === 3) return <Medal className="w-6 h-6 text-orange-500" />;
    return <span className="w-6 h-6 flex items-center justify-center text-gray-600 font-bold">{rank}</span>;
  };

  const getRankColor = (rank) => {
    if (rank === 1) return 'bg-yellow-50 border-yellow-200';
    if (rank === 2) return 'bg-gray-50 border-gray-200';
    if (rank === 3) return 'bg-orange-50 border-orange-200';
    return 'bg-white border-gray-200';
  };

  const getRoleColor = (role) => {
    switch (role) {
      case 'admin':
        return 'text-red-600 bg-red-100';
      case 'teacher':
        return 'text-blue-600 bg-blue-100';
      case 'student':
        return 'text-green-600 bg-green-100';
      case 'parent':
        return 'text-purple-600 bg-purple-100';
      default:
        return 'text-gray-600 bg-gray-100';
    }
  };

  if (loading) {
    return (
      <div className="flex justify-center items-center h-64">
        <LoadingSpinner size="lg" />
      </div>
    );
  }

  return (
    <div className="max-w-4xl mx-auto">
      <div className="mb-6">
        <h1 className="text-3xl font-bold text-gray-900 flex items-center">
          <Trophy className="w-8 h-8 text-yellow-600 mr-3" />
          Leaderboard
        </h1>
        <p className="mt-2 text-gray-600">
          Top performers in disaster preparedness learning
        </p>
      </div>

      {/* Timeframe Filter */}
      <div className="widget mb-6">
        <div className="flex space-x-4">
          {[
            { value: 'all', label: 'All Time' },
            { value: 'week', label: 'This Week' },
            { value: 'month', label: 'This Month' },
            { value: 'year', label: 'This Year' }
          ].map((option) => (
            <button
              key={option.value}
              onClick={() => setTimeframe(option.value)}
              className={`px-4 py-2 rounded-md text-sm font-medium transition-colors ${
                timeframe === option.value
                  ? 'bg-blue-100 text-blue-700'
                  : 'text-gray-600 hover:text-gray-900 hover:bg-gray-100'
              }`}
            >
              {option.label}
            </button>
          ))}
        </div>
      </div>

      {/* Leaderboard */}
      <div className="widget">
        <div className="px-6 py-4 border-b border-gray-200">
          <h2 className="text-lg font-semibold text-gray-900">
            Top {leaderboard.length} Performers
          </h2>
        </div>

        <div className="divide-y divide-gray-200">
          {leaderboard.map((user, index) => (
            <div key={user._id} className={`p-6 hover-lift ${getRankColor(user.rank)}`}>
              <div className="flex items-center justify-between">
                <div className="flex items-center space-x-4">
                  <div className="flex-shrink-0">
                    {getRankIcon(user.rank)}
                  </div>
                  <div>
                    <h3 className="text-lg font-semibold text-gray-900">
                      {user.name}
                    </h3>
                    <div className="flex items-center space-x-2 mt-1">
                      <span className={`px-2 py-1 rounded-full text-xs font-medium ${getRoleColor(user.role)}`}>
                        {user.role}
                      </span>
                    </div>
                  </div>
                </div>

                <div className="flex items-center space-x-6">
                  <div className="text-center">
                    <div className="flex items-center space-x-1">
                      <Trophy className="w-4 h-4 text-yellow-500" />
                      <span className="text-2xl font-bold text-gray-900">
                        {user.totalPoints}
                      </span>
                    </div>
                    <p className="text-sm text-gray-600">Points</p>
                  </div>

                  <div className="text-center">
                    <div className="flex items-center space-x-1">
                      <BookOpen className="w-4 h-4 text-blue-500" />
                      <span className="text-xl font-semibold text-gray-900">
                        {user.completedModules}
                      </span>
                    </div>
                    <p className="text-sm text-gray-600">Modules</p>
                  </div>

                  <div className="text-center">
                    <div className="flex items-center space-x-1">
                      <Star className="w-4 h-4 text-purple-500" />
                      <span className="text-xl font-semibold text-gray-900">
                        {user.badgeCount}
                      </span>
                    </div>
                    <p className="text-sm text-gray-600">Badges</p>
                  </div>

                  <div className="text-center">
                    <div className="flex items-center space-x-1">
                      <Clock className="w-4 h-4 text-green-500" />
                      <span className="text-xl font-semibold text-gray-900">
                        {Math.round(user.totalTimeSpent / 60)}h
                      </span>
                    </div>
                    <p className="text-sm text-gray-600">Time</p>
                  </div>
                </div>
              </div>

              {/* Progress Bar for Average Score */}
              <div className="mt-4">
                <div className="flex justify-between text-sm text-gray-600 mb-1">
                  <span>Average Score</span>
                  <span>{user.averageScore}%</span>
                </div>
                <div className="w-full bg-gray-200 rounded-full h-2">
                  <div
                    className="bg-blue-600 h-2 rounded-full transition-all duration-300"
                    style={{ width: `${user.averageScore}%` }}
                  ></div>
                </div>
              </div>
            </div>
          ))}
        </div>

        {leaderboard.length === 0 && (
          <div className="text-center py-12">
            <Trophy className="mx-auto h-12 w-12 text-gray-400" />
            <h3 className="mt-2 text-sm font-medium text-gray-900">No data available</h3>
            <p className="mt-1 text-sm text-gray-500">
              No leaderboard data for the selected timeframe.
            </p>
          </div>
        )}
      </div>
    </div>
  );
};

export default Leaderboard;
