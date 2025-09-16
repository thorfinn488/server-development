import React, { useState, useEffect } from 'react';
import { Bell, AlertTriangle, Info, CheckCircle, Clock, Filter } from 'lucide-react';
import { useAuth } from '../../contexts/AuthContext';

const Alerts = () => {
  const { user } = useAuth();
  const [alerts, setAlerts] = useState([]);
  const [loading, setLoading] = useState(true);
  const [filter, setFilter] = useState('all'); // all, unread, emergency, info

  useEffect(() => {
    // Fetch alerts for the user
    const fetchAlerts = async () => {
      try {
        setLoading(true);
        // This would typically fetch from your API
        // const response = await fetch('/api/alerts');
        // const data = await response.json();
        
        // Mock data for now
        const mockAlerts = [
          {
            id: 1,
            title: "Emergency Drill Scheduled",
            message: "There will be an emergency evacuation drill tomorrow at 10:00 AM. Please review the evacuation procedures.",
            type: "emergency",
            priority: "high",
            timestamp: "2024-01-20T09:00:00Z",
            read: false,
            institution: "Central High School"
          },
          {
            id: 2,
            title: "New Learning Module Available",
            message: "A new module on 'Fire Safety Procedures' has been added to your learning path.",
            type: "info",
            priority: "medium",
            timestamp: "2024-01-19T14:30:00Z",
            read: true,
            institution: "Central High School"
          },
          {
            id: 3,
            title: "Weather Alert",
            message: "Severe weather warning in your area. Please stay indoors and follow safety protocols.",
            type: "emergency",
            priority: "high",
            timestamp: "2024-01-18T16:45:00Z",
            read: false,
            institution: "Central High School"
          },
          {
            id: 4,
            title: "Badge Earned",
            message: "Congratulations! You've earned the 'Safety Expert' badge for completing 10 learning modules.",
            type: "info",
            priority: "low",
            timestamp: "2024-01-17T11:20:00Z",
            read: true,
            institution: "Central High School"
          },
          {
            id: 5,
            title: "System Maintenance",
            message: "The system will be under maintenance tonight from 11 PM to 1 AM. Some features may be unavailable.",
            type: "info",
            priority: "medium",
            timestamp: "2024-01-16T20:00:00Z",
            read: true,
            institution: "Central High School"
          }
        ];
        
        setAlerts(mockAlerts);
      } catch (err) {
        console.error('Error fetching alerts:', err);
      } finally {
        setLoading(false);
      }
    };

    fetchAlerts();
  }, []);

  const markAsRead = (alertId) => {
    setAlerts(prev => 
      prev.map(alert => 
        alert.id === alertId ? { ...alert, read: true } : alert
      )
    );
  };

  const markAllAsRead = () => {
    setAlerts(prev => 
      prev.map(alert => ({ ...alert, read: true }))
    );
  };

  const getAlertIcon = (type) => {
    switch (type) {
      case 'emergency':
        return <AlertTriangle className="w-5 h-5 text-red-500" />;
      case 'info':
        return <Info className="w-5 h-5 text-blue-500" />;
      default:
        return <Bell className="w-5 h-5 text-gray-500" />;
    }
  };

  const getPriorityColor = (priority) => {
    switch (priority) {
      case 'high':
        return 'border-l-red-500 bg-red-50';
      case 'medium':
        return 'border-l-yellow-500 bg-yellow-50';
      case 'low':
        return 'border-l-green-500 bg-green-50';
      default:
        return 'border-l-gray-500 bg-gray-50';
    }
  };

  const filteredAlerts = alerts.filter(alert => {
    switch (filter) {
      case 'unread':
        return !alert.read;
      case 'emergency':
        return alert.type === 'emergency';
      case 'info':
        return alert.type === 'info';
      default:
        return true;
    }
  });

  const unreadCount = alerts.filter(alert => !alert.read).length;

  if (loading) {
    return (
      <div className="flex items-center justify-center min-h-screen">
        <div className="animate-spin rounded-full h-32 w-32 border-b-2 border-blue-600"></div>
      </div>
    );
  }

  return (
    <div className="max-w-4xl mx-auto">
      <div className="mb-8">
        <div className="flex items-center justify-between">
          <div>
            <h1 className="text-3xl font-bold text-gray-900 mb-2">Alerts & Notifications</h1>
            <p className="text-gray-600">Stay informed about important updates and emergency information</p>
          </div>
          {unreadCount > 0 && (
            <button
              onClick={markAllAsRead}
              className="px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 text-sm"
            >
              Mark All as Read
            </button>
          )}
        </div>
      </div>

      {/* Filter Tabs */}
      <div className="mb-6">
        <div className="flex space-x-1 bg-gray-100 p-1 rounded-lg w-fit">
          {[
            { key: 'all', label: 'All', count: alerts.length },
            { key: 'unread', label: 'Unread', count: unreadCount },
            { key: 'emergency', label: 'Emergency', count: alerts.filter(a => a.type === 'emergency').length },
            { key: 'info', label: 'Info', count: alerts.filter(a => a.type === 'info').length }
          ].map(({ key, label, count }) => (
            <button
              key={key}
              onClick={() => setFilter(key)}
              className={`px-4 py-2 rounded-md text-sm font-medium transition-colors ${
                filter === key
                  ? 'bg-white text-blue-600 shadow-sm'
                  : 'text-gray-600 hover:text-gray-900'
              }`}
            >
              {label} ({count})
            </button>
          ))}
        </div>
      </div>

      {/* Alerts List */}
      <div className="space-y-4">
        {filteredAlerts.length === 0 ? (
          <div className="text-center py-12">
            <Bell className="mx-auto h-12 w-12 text-gray-400 mb-4" />
            <h3 className="text-lg font-medium text-gray-900 mb-2">No alerts found</h3>
            <p className="text-gray-600">
              {filter === 'unread' 
                ? "You're all caught up! No unread alerts."
                : "No alerts match your current filter."
              }
            </p>
          </div>
        ) : (
          filteredAlerts.map((alert) => (
            <div
              key={alert.id}
              className={`bg-white rounded-lg shadow-sm border-l-4 p-6 hover:shadow-md transition-shadow ${
                getPriorityColor(alert.priority)
              } ${!alert.read ? 'ring-2 ring-blue-100' : ''}`}
            >
              <div className="flex items-start">
                <div className="flex-shrink-0 mr-4">
                  {getAlertIcon(alert.type)}
                </div>
                
                <div className="flex-1 min-w-0">
                  <div className="flex items-center justify-between">
                    <h3 className={`text-lg font-semibold ${!alert.read ? 'text-gray-900' : 'text-gray-700'}`}>
                      {alert.title}
                    </h3>
                    <div className="flex items-center space-x-2">
                      <span className="text-xs text-gray-500">
                        {new Date(alert.timestamp).toLocaleDateString()}
                      </span>
                      {!alert.read && (
                        <div className="w-2 h-2 bg-blue-600 rounded-full"></div>
                      )}
                    </div>
                  </div>
                  
                  <p className="mt-2 text-gray-600">{alert.message}</p>
                  
                  <div className="mt-4 flex items-center justify-between">
                    <div className="flex items-center space-x-4 text-sm text-gray-500">
                      <span className="flex items-center">
                        <Clock className="w-4 h-4 mr-1" />
                        {new Date(alert.timestamp).toLocaleTimeString()}
                      </span>
                      <span>{alert.institution}</span>
                    </div>
                    
                    {!alert.read && (
                      <button
                        onClick={() => markAsRead(alert.id)}
                        className="text-sm text-blue-600 hover:text-blue-800 font-medium"
                      >
                        Mark as read
                      </button>
                    )}
                  </div>
                </div>
              </div>
            </div>
          ))
        )}
      </div>
    </div>
  );
};

export default Alerts;
