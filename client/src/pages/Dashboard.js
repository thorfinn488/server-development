import React, { useState, useEffect } from 'react';
import { useAuth } from '../contexts/AuthContext';
import axios from 'axios';
import { 
  BookOpen, 
  Trophy, 
  Shield, 
  AlertTriangle, 
  Users, 
  BarChart3,
  TrendingUp,
  Clock,
  CheckCircle,
  Star,
  Activity
} from 'lucide-react';
import LoadingSpinner from '../components/common/LoadingSpinner';

const Dashboard = () => {
  const { user } = useAuth();
  const [dashboardData, setDashboardData] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [isMenuOpen, setIsMenuOpen] = useState(false);
  const [isProfileOpen, setIsProfileOpen] = useState(false);

  useEffect(() => {
    const fetchDashboardData = async () => {
      try {
        setLoading(true);
        let endpoint = '/api/dashboard/student';
        
        if (user.role === 'admin' || user.role === 'teacher') {
          endpoint = '/api/dashboard/institution';
        } else if (user.role === 'parent') {
          endpoint = '/api/dashboard/parent';
        }

        const response = await axios.get(endpoint);
        setDashboardData(response.data);
      } catch (err) {
        setError(err.response?.data?.message || 'Failed to load dashboard data');
      } finally {
        setLoading(false);
      }
    };

    if (user) {
      fetchDashboardData();
    }
  }, [user]);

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

  const renderStudentDashboard = () => (
    <div className="space-y-6">
      {/* Welcome Section */}
      <div className="bg-gradient-to-r from-blue-500 to-purple-600 rounded-lg p-6 text-white">
        <h1 className="text-2xl font-bold mb-2">
          Welcome back, {user.name}!
        </h1>
        <p className="text-blue-100">
          Continue your disaster preparedness journey
        </p>
      </div>

      {/* Stats Cards */}
      <div className="widget-grid">
        <div className="widget hover-lift gradient-border">
          <div className="flex items-center">
            <div className="stat-icon" style={{ background: 'linear-gradient(135deg,#93c5fd,#3b82f6)' }}>
              <BookOpen className="w-5 h-5 text-white" />
            </div>
            <div className="ml-4">
              <p className="text-sm font-medium text-gray-600">Completed Modules</p>
              <div className="widget__kpi">
                <div className="kpi__value">{dashboardData?.stats?.completedModules || 0}</div>
              </div>
            </div>
          </div>
        </div>

        <div className="widget hover-lift gradient-border">
          <div className="flex items-center">
            <div className="stat-icon" style={{ background: 'linear-gradient(135deg,#86efac,#22c55e)' }}>
              <Trophy className="w-5 h-5 text-white" />
            </div>
            <div className="ml-4">
              <p className="text-sm font-medium text-gray-600">Total Score</p>
              <div className="widget__kpi">
                <div className="kpi__value">{dashboardData?.stats?.totalScore || 0}</div>
              </div>
            </div>
          </div>
        </div>

        <div className="widget hover-lift gradient-border">
          <div className="flex items-center">
            <div className="stat-icon" style={{ background: 'linear-gradient(135deg,#c4b5fd,#8b5cf6)' }}>
              <Shield className="w-5 h-5 text-white" />
            </div>
            <div className="ml-4">
              <p className="text-sm font-medium text-gray-600">Badges Earned</p>
              <div className="widget__kpi">
                <div className="kpi__value">{dashboardData?.stats?.totalBadges || 0}</div>
              </div>
            </div>
          </div>
        </div>

        <div className="widget hover-lift gradient-border">
          <div className="flex items-center">
            <div className="stat-icon" style={{ background: 'linear-gradient(135deg,#fcd34d,#f59e0b)' }}>
              <Clock className="w-5 h-5 text-white" />
            </div>
            <div className="ml-4">
              <p className="text-sm font-medium text-gray-600">Time Spent</p>
              <div className="widget__kpi">
                <div className="kpi__value">{Math.round((dashboardData?.stats?.totalTimeSpent || 0) / 60)}h</div>
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Quick Tiles */}
      <div className="tiles">
        <div className="tile hover-lift">
          <div className="tile__label">Next Module</div>
          <div className="tile__value">Earthquake Basics</div>
        </div>
        <div className="tile hover-lift">
          <div className="tile__label">Pending Quizzes</div>
          <div className="tile__value">2</div>
        </div>
        <div className="tile hover-lift">
          <div className="tile__label">Active Streak</div>
          <div className="tile__value">5 days</div>
        </div>
      </div>

      {/* Recent Progress and Recommended Modules */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Recent Progress */}
        <div className="widget">
          <h3 className="text-lg font-semibold text-gray-900 mb-4">Recent Progress</h3>
          <div className="space-y-3">
            {dashboardData?.progress?.slice(0, 5).map((item) => (
              <div key={item._id} className="flex items-center justify-between p-3 bg-gray-50 rounded-lg hover-lift">
                <div>
                  <p className="font-medium text-gray-900">{item.module?.title}</p>
                  <p className="text-sm text-gray-600 capitalize">
                    {item.module?.disasterType} • {item.module?.difficultyLevel}
                  </p>
                </div>
                <div className="text-right">
                  <p className="text-sm font-medium text-gray-900">{item.score} pts</p>
                  <div className="w-16 bg-gray-200 rounded-full h-2 mt-1">
                    <div 
                      className="bg-blue-600 h-2 rounded-full" 
                      style={{ width: `${item.progress}%` }}
                    ></div>
                  </div>
                </div>
              </div>
            ))}
          </div>
        </div>

        {/* Recommended Modules */}
        <div className="widget">
          <h3 className="text-lg font-semibold text-gray-900 mb-4">Recommended for You</h3>
          <div className="space-y-3">
            {dashboardData?.recommendedModules?.map((module) => (
              <div key={module._id} className="flex items-center justify-between p-3 bg-gray-50 rounded-lg hover-lift">
                <div>
                  <p className="font-medium text-gray-900">{module.title}</p>
                  <p className="text-sm text-gray-600 capitalize">
                    {module.disasterType} • {module.difficultyLevel}
                  </p>
                </div>
                <div className="text-right">
                  <div className="ring" style={{ ['--p']: `${Math.min(100, module.averageScore || 0)}%` }}>
                    <div className="ring__inner text-xs">{module.averageScore || 0}%</div>
                  </div>
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  );

  const renderInstitutionDashboard = () => (
    <div className="space-y-6">
      {/* Institution Overview */}
      <div className="bg-gradient-to-r from-green-500 to-blue-600 rounded-lg p-6 text-white">
        <h1 className="text-2xl font-bold mb-2">
          {dashboardData?.institution?.name}
        </h1>
        <p className="text-green-100">
          Disaster Preparedness Score: {dashboardData?.institution?.preparednessScore}%
        </p>
      </div>

      {/* Key Metrics */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
        <div className="bg-white p-6 rounded-lg shadow-sm border border-gray-200">
          <div className="flex items-center">
            <div className="p-2 bg-blue-100 rounded-lg">
              <Users className="w-6 h-6 text-blue-600" />
            </div>
            <div className="ml-4">
              <p className="text-sm font-medium text-gray-600">Total Users</p>
              <p className="text-2xl font-bold text-gray-900">
                {dashboardData?.users?.reduce((sum, role) => sum + role.count, 0) || 0}
              </p>
            </div>
          </div>
        </div>

        <div className="bg-white p-6 rounded-lg shadow-sm border border-gray-200">
          <div className="flex items-center">
            <div className="p-2 bg-green-100 rounded-lg">
              <CheckCircle className="w-6 h-6 text-green-600" />
            </div>
            <div className="ml-4">
              <p className="text-sm font-medium text-gray-600">Completed Modules</p>
              <p className="text-2xl font-bold text-gray-900">
                {dashboardData?.learning?.completedModules || 0}
              </p>
            </div>
          </div>
        </div>

        <div className="bg-white p-6 rounded-lg shadow-sm border border-gray-200">
          <div className="flex items-center">
            <div className="p-2 bg-orange-100 rounded-lg">
              <Activity className="w-6 h-6 text-orange-600" />
            </div>
            <div className="ml-4">
              <p className="text-sm font-medium text-gray-600">Recent Drills</p>
              <p className="text-2xl font-bold text-gray-900">
                {dashboardData?.drills?.totalDrills || 0}
              </p>
            </div>
          </div>
        </div>

        <div className="bg-white p-6 rounded-lg shadow-sm border border-gray-200">
          <div className="flex items-center">
            <div className="p-2 bg-purple-100 rounded-lg">
              <BarChart3 className="w-6 h-6 text-purple-600" />
            </div>
            <div className="ml-4">
              <p className="text-sm font-medium text-gray-600">Avg Participation</p>
              <p className="text-2xl font-bold text-gray-900">
                {Math.round(dashboardData?.drills?.averageParticipation || 0)}%
              </p>
            </div>
          </div>
        </div>
      </div>

      {/* Recent Alerts and Compliance Status */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <div className="bg-white p-6 rounded-lg shadow-sm border border-gray-200">
          <h3 className="text-lg font-semibold text-gray-900 mb-4">Recent Alerts</h3>
          <div className="space-y-3">
            {dashboardData?.recentAlerts?.map((alert) => (
              <div key={alert._id} className="flex items-center justify-between p-3 bg-gray-50 rounded-lg">
                <div className="flex items-center space-x-3">
                  <AlertTriangle className={`w-5 h-5 ${
                    alert.severity === 'critical' ? 'text-red-500' :
                    alert.severity === 'high' ? 'text-orange-500' :
                    'text-blue-500'
                  }`} />
                  <div>
                    <p className="font-medium text-gray-900">{alert.title}</p>
                    <p className="text-sm text-gray-600">{alert.type}</p>
                  </div>
                </div>
                <span className="text-xs text-gray-500">
                  {new Date(alert.createdAt).toLocaleDateString()}
                </span>
              </div>
            ))}
          </div>
        </div>

        <div className="bg-white p-6 rounded-lg shadow-sm border border-gray-200">
          <h3 className="text-lg font-semibold text-gray-900 mb-4">Compliance Status</h3>
          <div className="space-y-3">
            <div className="flex items-center justify-between">
              <span className="text-sm text-gray-600">NDMA Guidelines</span>
              <span className={`px-2 py-1 rounded-full text-xs font-medium ${
                dashboardData?.compliance?.ndmaGuidelines === 'compliant' ? 'bg-green-100 text-green-800' :
                dashboardData?.compliance?.ndmaGuidelines === 'partially_compliant' ? 'bg-yellow-100 text-yellow-800' :
                'bg-red-100 text-red-800'
              }`}>
                {dashboardData?.compliance?.ndmaGuidelines?.replace('_', ' ')}
              </span>
            </div>
            <div className="flex items-center justify-between">
              <span className="text-sm text-gray-600">Emergency Plan</span>
              <span className={`px-2 py-1 rounded-full text-xs font-medium ${
                dashboardData?.compliance?.facilities?.hasEmergencyPlan ? 'bg-green-100 text-green-800' : 'bg-red-100 text-red-800'
              }`}>
                {dashboardData?.compliance?.facilities?.hasEmergencyPlan ? 'Yes' : 'No'}
              </span>
            </div>
            <div className="flex items-center justify-between">
              <span className="text-sm text-gray-600">Emergency Exits</span>
              <span className="text-sm font-medium text-gray-900">
                {dashboardData?.compliance?.facilities?.emergencyExits || 0}
              </span>
            </div>
            <div className="flex items-center justify-between">
              <span className="text-sm text-gray-600">Fire Extinguishers</span>
              <span className="text-sm font-medium text-gray-900">
                {dashboardData?.compliance?.facilities?.fireExtinguishers || 0}
              </span>
            </div>
          </div>
        </div>
      </div>
    </div>
  );

  const renderParentDashboard = () => (
    <div className="space-y-6">
      {/* Welcome Section */}
      <div className="bg-gradient-to-r from-purple-500 to-pink-600 rounded-lg p-6 text-white">
        <h1 className="text-2xl font-bold mb-2">
          Welcome, {user.name}!
        </h1>
        <p className="text-purple-100">
          Monitor your children's disaster preparedness progress
        </p>
      </div>

      {/* Children's Progress */}
      <div className="space-y-6">
        {dashboardData?.children?.map((child) => (
          <div key={child.child.id} className="bg-white p-6 rounded-lg shadow-sm border border-gray-200">
            <div className="flex items-center justify-between mb-4">
              <div>
                <h3 className="text-lg font-semibold text-gray-900">{child.child.name}</h3>
                <p className="text-sm text-gray-600">
                  {child.child.grade} • {child.child.institution.name}
                </p>
              </div>
              <div className="text-right">
                <p className="text-sm text-gray-600">Total Score</p>
                <p className="text-2xl font-bold text-gray-900">{child.stats.totalScore}</p>
              </div>
            </div>

            <div className="grid grid-cols-3 gap-4 mb-4">
              <div className="text-center">
                <p className="text-2xl font-bold text-blue-600">{child.stats.completedModules}</p>
                <p className="text-sm text-gray-600">Modules Completed</p>
              </div>
              <div className="text-center">
                <p className="text-2xl font-bold text-green-600">{child.stats.totalBadges}</p>
                <p className="text-sm text-gray-600">Badges Earned</p>
              </div>
              <div className="text-center">
                <p className="text-2xl font-bold text-purple-600">{child.stats.totalScore}</p>
                <p className="text-sm text-gray-600">Total Points</p>
              </div>
            </div>

            {/* Recent Progress */}
            <div>
              <h4 className="text-sm font-medium text-gray-900 mb-2">Recent Progress</h4>
              <div className="space-y-2">
                {child.progress?.map((item) => (
                  <div key={item._id} className="flex items-center justify-between p-2 bg-gray-50 rounded">
                    <span className="text-sm text-gray-900">{item.module?.title}</span>
                    <span className="text-sm font-medium text-gray-900">{item.score} pts</span>
                  </div>
                ))}
              </div>
            </div>
          </div>
        ))}
      </div>

      {/* Recent Alerts */}
      {dashboardData?.recentAlerts?.length > 0 && (
        <div className="bg-white p-6 rounded-lg shadow-sm border border-gray-200">
          <h3 className="text-lg font-semibold text-gray-900 mb-4">Recent Alerts</h3>
          <div className="space-y-3">
            {dashboardData.recentAlerts.map((alert) => (
              <div key={alert._id} className="flex items-center justify-between p-3 bg-gray-50 rounded-lg">
                <div className="flex items-center space-x-3">
                  <AlertTriangle className="w-5 h-5 text-orange-500" />
                  <div>
                    <p className="font-medium text-gray-900">{alert.title}</p>
                    <p className="text-sm text-gray-600">{alert.institution.name}</p>
                  </div>
                </div>
                <span className="text-xs text-gray-500">
                  {new Date(alert.createdAt).toLocaleDateString()}
                </span>
              </div>
            ))}
          </div>
        </div>
      )}
    </div>
  );

  return (
    <div className="max-w-7xl mx-auto">
      {/* Sticky Top Navbar */}
      <div className="topbar glass-effect shadow-soft rounded-xl mb-6">
        <div className="topbar__inner">
          <div className="topbar__brand">
            <div className="logo">DP</div>
            <span>DisasterPrep</span>
          </div>

          {/* Desktop nav */}
          <div className="hidden md:flex items-center gap-2">
            <a href="/dashboard" className="btn btn-ghost">Dashboard</a>
            <a href="/learning" className="btn btn-ghost">Learning</a>
            <a href="/gamification/leaderboard" className="btn btn-ghost">Leaderboard</a>
            <a href="/gamification/badges" className="btn btn-ghost">Badges</a>
            <a href="/alerts" className="btn btn-ghost">Alerts</a>
            <a href="/emergency" className="btn btn-outline">SOS</a>
            <div className="relative">
              <button className="btn btn-icon btn-ghost" onClick={() => setIsProfileOpen(!isProfileOpen)}>
                <img
                  alt="avatar"
                  className="w-8 h-8 rounded-full"
                  src={`https://ui-avatars.com/api/?name=${encodeURIComponent(user.name || 'User')}&background=14b8a6&color=fff`}
                />
              </button>
              {isProfileOpen && (
                <div className="absolute right-0 mt-2 w-56 glass-effect shadow-soft rounded-xl p-3 z-10">
                  <div className="flex items-center gap-3 p-2 rounded-lg hover:bg-gray-50">
                    <img alt="avatar" className="w-8 h-8 rounded-full" src={`https://ui-avatars.com/api/?name=${encodeURIComponent(user.name || 'User')}&background=14b8a6&color=fff`} />
                    <div>
                      <div className="font-semibold text-gray-800">{user.name}</div>
                      <div className="text-xs text-gray-500 capitalize">{user.role}</div>
                    </div>
                  </div>
                  <a href="/profile" className="btn btn-ghost w-full mt-2">Profile</a>
                  <a href="/logout" className="btn btn-outline w-full mt-2">Logout</a>
                </div>
              )}
            </div>
          </div>

          {/* Mobile controls */}
          <div className="md:hidden flex items-center gap-2">
            <button className="btn btn-outline" onClick={() => (window.location.href = '/emergency')}>SOS</button>
            <button className="btn btn-icon btn-ghost" onClick={() => setIsMenuOpen(!isMenuOpen)}>
              <span style={{ width: 20, height: 2, background: '#374151', display: 'block', borderRadius: 2 }}></span>
            </button>
          </div>
        </div>

        {/* Mobile menu */}
        {isMenuOpen && (
          <div className="p-3 md:hidden">
            <div className="grid gap-2">
              <a href="/dashboard" className="btn btn-ghost">Dashboard</a>
              <a href="/learning" className="btn btn-ghost">Learning</a>
              <a href="/gamification/leaderboard" className="btn btn-ghost">Leaderboard</a>
              <a href="/gamification/badges" className="btn btn-ghost">Badges</a>
              <a href="/alerts" className="btn btn-ghost">Alerts</a>
              <div className="flex items-center gap-2 mt-2">
                <img alt="avatar" className="w-8 h-8 rounded-full" src={`https://ui-avatars.com/api/?name=${encodeURIComponent(user.name || 'User')}&background=14b8a6&color=fff`} />
                <div>
                  <div className="font-semibold text-gray-800">{user.name}</div>
                  <div className="text-xs text-gray-500 capitalize">{user.role}</div>
                </div>
              </div>
              <div className="grid grid-cols-2 gap-2 mt-2">
                <a href="/profile" className="btn btn-ghost">Profile</a>
                <a href="/logout" className="btn btn-outline">Logout</a>
              </div>
            </div>
          </div>
        )}
      </div>

      {/* Hero Section */}
      <div className="hero shadow-soft rounded-2xl mb-6" style={{ background: 'linear-gradient(135deg, #14b8a6 0%, #3b82f6 50%, #6366f1 100%)' }}>
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4 items-center">
          <div>
            <h1 className="hero-title">Welcome back, {user.name}!</h1>
            <p className="hero-subtitle">Continue your disaster preparedness journey.</p>
          </div>
          <div className="justify-self-end hidden md:block">
            <div className="ring" style={{ ['--p']: `${Math.min(100, (dashboardData?.stats?.totalScore || 0) / 10)}%` }}>
              <div className="ring__inner">{dashboardData?.stats?.totalScore || 0}</div>
            </div>
          </div>
        </div>
      </div>

      {/* Student / Other Dashboards */}
      {user.role === 'student' && renderStudentDashboard()}
      {['admin', 'teacher'].includes(user.role) && renderInstitutionDashboard()}
      {user.role === 'parent' && renderParentDashboard()}

      {/* Quote Banner */}
      <div className="glass-effect shadow-soft rounded-xl p-4 mt-8 text-center">
        <div className="text-sm text-gray-600">“Duty, Honor, Readiness — preparedness today saves lives tomorrow.”</div>
      </div>
    </div>
  );
};

export default Dashboard;
