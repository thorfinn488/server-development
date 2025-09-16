import React, { useState, useEffect } from 'react';
import { Trophy, Shield, Star, Award, Target, Zap, CheckCircle } from 'lucide-react';
import { useAuth } from '../../contexts/AuthContext';

const Badges = () => {
  const { user } = useAuth();
  const [badges, setBadges] = useState([]);
  const [userBadges, setUserBadges] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    // Fetch badges and user progress
    const fetchBadges = async () => {
      try {
        setLoading(true);
        // This would typically fetch from your API
        // const response = await fetch('/api/gamification/badges');
        // const data = await response.json();
        
        // Mock data for now
        const mockBadges = [
          {
            id: 1,
            name: "First Steps",
            description: "Complete your first learning module",
            icon: "star",
            color: "bg-yellow-500",
            requirement: "Complete 1 module",
            progress: 1,
            maxProgress: 1,
            earned: true,
            earnedDate: "2024-01-15"
          },
          {
            id: 2,
            name: "Quiz Master",
            description: "Score 100% on any quiz",
            icon: "trophy",
            color: "bg-blue-500",
            requirement: "Perfect quiz score",
            progress: 1,
            maxProgress: 1,
            earned: true,
            earnedDate: "2024-01-16"
          },
          {
            id: 3,
            name: "Safety Expert",
            description: "Complete 10 learning modules",
            icon: "shield",
            color: "bg-green-500",
            requirement: "Complete 10 modules",
            progress: 7,
            maxProgress: 10,
            earned: false,
            earnedDate: null
          },
          {
            id: 4,
            name: "Emergency Ready",
            description: "Complete all emergency preparedness modules",
            icon: "award",
            color: "bg-red-500",
            requirement: "Complete emergency modules",
            progress: 3,
            maxProgress: 5,
            earned: false,
            earnedDate: null
          },
          {
            id: 5,
            name: "Speed Learner",
            description: "Complete a module in under 5 minutes",
            icon: "zap",
            color: "bg-purple-500",
            requirement: "Fast completion",
            progress: 0,
            maxProgress: 1,
            earned: false,
            earnedDate: null
          },
          {
            id: 6,
            name: "Perfect Score",
            description: "Score 100% on 5 different quizzes",
            icon: "target",
            color: "bg-indigo-500",
            requirement: "5 perfect quiz scores",
            progress: 2,
            maxProgress: 5,
            earned: false,
            earnedDate: null
          }
        ];
        
        setBadges(mockBadges);
      } catch (err) {
        console.error('Error fetching badges:', err);
      } finally {
        setLoading(false);
      }
    };

    fetchBadges();
  }, []);

  const getIcon = (iconName) => {
    const icons = {
      star: Star,
      trophy: Trophy,
      shield: Shield,
      award: Award,
      target: Target,
      zap: Zap
    };
    const IconComponent = icons[iconName] || Star;
    return <IconComponent className="w-8 h-8" />;
  };

  if (loading) {
    return (
      <div className="flex items-center justify-center min-h-screen">
        <div className="animate-spin rounded-full h-32 w-32 border-b-2 border-blue-600"></div>
      </div>
    );
  }

  const earnedBadges = badges.filter(badge => badge.earned);
  const availableBadges = badges.filter(badge => !badge.earned);

  return (
    <div className="max-w-6xl mx-auto">
      <div className="mb-8">
        <h1 className="text-3xl font-bold text-gray-900 mb-2">Your Badges</h1>
        <p className="text-gray-600">Track your learning achievements and unlock new badges</p>
      </div>

      {/* Stats Overview */}
      <div className="widget-grid mb-8">
        <div className="widget">
          <div className="flex items-center">
            <div className="p-2 bg-yellow-100 rounded-lg">
              <Trophy className="w-6 h-6 text-yellow-600" />
            </div>
            <div className="ml-4">
              <p className="text-sm font-medium text-gray-600">Earned Badges</p>
              <p className="text-2xl font-bold text-gray-900">{earnedBadges.length}</p>
            </div>
          </div>
        </div>
        
        <div className="widget">
          <div className="flex items-center">
            <div className="p-2 bg-blue-100 rounded-lg">
              <Target className="w-6 h-6 text-blue-600" />
            </div>
            <div className="ml-4">
              <p className="text-sm font-medium text-gray-600">Available Badges</p>
              <p className="text-2xl font-bold text-gray-900">{availableBadges.length}</p>
            </div>
          </div>
        </div>
        
        <div className="widget">
          <div className="flex items-center">
            <div className="p-2 bg-green-100 rounded-lg">
              <Star className="w-6 h-6 text-green-600" />
            </div>
            <div className="ml-4">
              <p className="text-sm font-medium text-gray-600">Total Badges</p>
              <p className="text-2xl font-bold text-gray-900">{badges.length}</p>
            </div>
          </div>
        </div>
      </div>

      {/* Earned Badges */}
      {earnedBadges.length > 0 && (
        <div className="mb-8">
          <h2 className="text-xl font-semibold text-gray-900 mb-4">Earned Badges</h2>
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
            {earnedBadges.map((badge) => (
              <div key={badge.id} className="badge-card bg-white rounded-lg border p-6 hover-lift">
                <div className="flex items-start">
                  <div className={`p-3 rounded-lg ${badge.color} text-white`}>
                    {getIcon(badge.icon)}
                  </div>
                  <div className="ml-4 flex-1">
                    <h3 className="font-semibold text-gray-900 mb-1">{badge.name}</h3>
                    <p className="text-sm text-gray-600 mb-2">{badge.description}</p>
                    <div className="flex items-center text-xs text-green-600">
                      <CheckCircle className="w-4 h-4 mr-1" />
                      <span>Earned on {new Date(badge.earnedDate).toLocaleDateString()}</span>
                    </div>
                  </div>
                </div>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* Available Badges */}
      {availableBadges.length > 0 && (
        <div>
          <h2 className="text-xl font-semibold text-gray-900 mb-4">Available Badges</h2>
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
            {availableBadges.map((badge) => (
              <div key={badge.id} className="badge-card bg-white rounded-lg border p-6 opacity-90 hover-lift">
                <div className="flex items-start">
                  <div className={`p-3 rounded-lg ${badge.color} text-white opacity-50`}>
                    {getIcon(badge.icon)}
                  </div>
                  <div className="ml-4 flex-1">
                    <h3 className="font-semibold text-gray-900 mb-1">{badge.name}</h3>
                    <p className="text-sm text-gray-600 mb-2">{badge.description}</p>
                    <div className="mb-2">
                      <p className="text-xs text-gray-500 mb-1">{badge.requirement}</p>
                      <div className="w-full bg-gray-200 rounded-full h-2">
                        <div 
                          className="bg-blue-600 h-2 rounded-full transition-all duration-300"
                          style={{ width: `${(badge.progress / badge.maxProgress) * 100}%` }}
                        ></div>
                      </div>
                      <p className="text-xs text-gray-500 mt-1">
                        {badge.progress} / {badge.maxProgress}
                      </p>
                    </div>
                  </div>
                </div>
              </div>
            ))}
          </div>
        </div>
      )}
    </div>
  );
};

export default Badges;
