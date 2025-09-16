import React, { useState, useEffect } from 'react';
import { useAuth } from '../../contexts/AuthContext';
import { useSocket } from '../../contexts/SocketContext';
import axios from 'axios';
import { 
  AlertTriangle, 
  Phone, 
  MapPin, 
  Send, 
  CheckCircle,
  Clock,
  Users,
  Shield
} from 'lucide-react';
import LoadingSpinner from '../../components/common/LoadingSpinner';
import toast from 'react-hot-toast';

const EmergencySOS = () => {
  const { user } = useAuth();
  const { sendEmergencyAlert } = useSocket();
  const [loading, setLoading] = useState(false);
  const [location, setLocation] = useState(null);
  const [sosData, setSosData] = useState({
    message: '',
    emergencyType: 'medical',
    location: null
  });
  const [recentSOS, setRecentSOS] = useState([]);
  const [sosSent, setSosSent] = useState(false);

  useEffect(() => {
    getCurrentLocation();
    fetchRecentSOS();
  }, []);

  const getCurrentLocation = () => {
    if (navigator.geolocation) {
      navigator.geolocation.getCurrentPosition(
        (position) => {
          setLocation({
            latitude: position.coords.latitude,
            longitude: position.coords.longitude
          });
          setSosData(prev => ({
            ...prev,
            location: {
              latitude: position.coords.latitude,
              longitude: position.coords.longitude
            }
          }));
        },
        (error) => {
          console.error('Error getting location:', error);
          toast.error('Unable to get your location. Please enable location services.');
        }
      );
    } else {
      toast.error('Geolocation is not supported by this browser.');
    }
  };

  const fetchRecentSOS = async () => {
    try {
      const response = await axios.get('/api/emergency/active');
      setRecentSOS(response.data.alerts);
    } catch (error) {
      console.error('Failed to fetch recent SOS:', error);
    }
  };

  const handleSOSSubmit = async (e) => {
    e.preventDefault();
    
    if (!location) {
      toast.error('Please enable location services to send SOS');
      return;
    }

    setLoading(true);
    
    try {
      const response = await axios.post('/api/emergency/sos', {
        message: sosData.message,
        emergencyType: sosData.emergencyType,
        location: sosData.location
      });

      // Send real-time alert
      sendEmergencyAlert({
        institutionId: user.institution,
        alert: response.data
      });

      setSosSent(true);
      toast.success('Emergency SOS sent successfully!');
      
      // Reset form after 3 seconds
      setTimeout(() => {
        setSosSent(false);
        setSosData({
          message: '',
          emergencyType: 'medical',
          location: location
        });
      }, 3000);

      // Refresh recent SOS
      fetchRecentSOS();
    } catch (error) {
      toast.error(error.response?.data?.message || 'Failed to send SOS');
    } finally {
      setLoading(false);
    }
  };

  const emergencyTypes = [
    { value: 'medical', label: 'Medical Emergency', icon: '🏥' },
    { value: 'fire', label: 'Fire Emergency', icon: '🔥' },
    { value: 'security', label: 'Security Threat', icon: '🛡️' },
    { value: 'disaster', label: 'Natural Disaster', icon: '🌪️' },
    { value: 'other', label: 'Other Emergency', icon: '⚠️' }
  ];

  const getEmergencyIcon = (type) => {
    const icons = {
      medical: '🏥',
      fire: '🔥',
      security: '🛡️',
      disaster: '🌪️',
      other: '⚠️'
    };
    return icons[type] || '⚠️';
  };

  const getSeverityColor = (severity) => {
    switch (severity) {
      case 'critical':
        return 'bg-red-100 text-red-800 border-red-200';
      case 'high':
        return 'bg-orange-100 text-orange-800 border-orange-200';
      case 'medium':
        return 'bg-yellow-100 text-yellow-800 border-yellow-200';
      default:
        return 'bg-gray-100 text-gray-800 border-gray-200';
    }
  };

  return (
    <div className="max-w-4xl mx-auto">
      <div className="mb-6">
        <h1 className="text-3xl font-bold text-gray-900 flex items-center">
          <AlertTriangle className="w-8 h-8 text-red-600 mr-3" />
          Emergency SOS
        </h1>
        <p className="mt-2 text-gray-600">
          Send emergency alerts to your institution and local authorities
        </p>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* SOS Form */}
        <div className="bg-white p-6 rounded-lg shadow-sm border border-gray-200">
          <h2 className="text-xl font-semibold text-gray-900 mb-4">
            Send Emergency Alert
          </h2>

          {sosSent ? (
            <div className="text-center py-8">
              <CheckCircle className="mx-auto h-16 w-16 text-green-600 mb-4" />
              <h3 className="text-lg font-semibold text-gray-900 mb-2">
                SOS Sent Successfully!
              </h3>
              <p className="text-gray-600">
                Emergency services have been notified and help is on the way.
              </p>
            </div>
          ) : (
            <form onSubmit={handleSOSSubmit} className="space-y-4">
              {/* Emergency Type */}
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  Emergency Type
                </label>
                <div className="grid grid-cols-2 gap-2">
                  {emergencyTypes.map((type) => (
                    <button
                      key={type.value}
                      type="button"
                      onClick={() => setSosData(prev => ({ ...prev, emergencyType: type.value }))}
                      className={`p-3 text-left rounded-md border-2 transition-colors ${
                        sosData.emergencyType === type.value
                          ? 'border-red-500 bg-red-50'
                          : 'border-gray-200 hover:border-gray-300'
                      }`}
                    >
                      <span className="text-2xl mr-2">{type.icon}</span>
                      <span className="text-sm font-medium">{type.label}</span>
                    </button>
                  ))}
                </div>
              </div>

              {/* Message */}
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  Additional Details (Optional)
                </label>
                <textarea
                  value={sosData.message}
                  onChange={(e) => setSosData(prev => ({ ...prev, message: e.target.value }))}
                  rows={3}
                  className="block w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-blue-500 focus:border-blue-500 sm:text-sm"
                  placeholder="Describe the emergency situation..."
                />
              </div>

              {/* Location Status */}
              <div className="flex items-center space-x-2 p-3 bg-gray-50 rounded-md">
                <MapPin className="w-5 h-5 text-gray-600" />
                <span className="text-sm text-gray-600">
                  {location ? 'Location detected' : 'Getting location...'}
                </span>
                {location && <CheckCircle className="w-4 h-4 text-green-600" />}
              </div>

              {/* Emergency Contacts */}
              <div className="bg-red-50 border border-red-200 rounded-md p-4">
                <h3 className="text-sm font-medium text-red-800 mb-2">
                  Emergency Contacts
                </h3>
                <div className="space-y-1 text-sm text-red-700">
                  <div className="flex items-center justify-between">
                    <span>Police</span>
                    <span className="font-mono">100</span>
                  </div>
                  <div className="flex items-center justify-between">
                    <span>Fire Service</span>
                    <span className="font-mono">101</span>
                  </div>
                  <div className="flex items-center justify-between">
                    <span>Medical Emergency</span>
                    <span className="font-mono">108</span>
                  </div>
                </div>
              </div>

              {/* Submit Button */}
              <button
                type="submit"
                disabled={loading || !location}
                className="w-full flex items-center justify-center px-4 py-3 bg-red-600 text-white rounded-md hover:bg-red-700 focus:outline-none focus:ring-2 focus:ring-red-500 disabled:opacity-50 disabled:cursor-not-allowed"
              >
                {loading ? (
                  <LoadingSpinner size="sm" />
                ) : (
                  <>
                    <Send className="w-5 h-5 mr-2" />
                    Send Emergency SOS
                  </>
                )}
              </button>
            </form>
          )}
        </div>

        {/* Recent SOS Alerts */}
        <div className="bg-white p-6 rounded-lg shadow-sm border border-gray-200">
          <h2 className="text-xl font-semibold text-gray-900 mb-4">
            Recent Emergency Alerts
          </h2>

          {recentSOS.length === 0 ? (
            <div className="text-center py-8">
              <Shield className="mx-auto h-12 w-12 text-gray-400" />
              <p className="mt-2 text-sm text-gray-500">No recent emergency alerts</p>
            </div>
          ) : (
            <div className="space-y-3">
              {recentSOS.map((alert) => (
                <div
                  key={alert._id}
                  className={`p-4 rounded-lg border ${getSeverityColor(alert.severity)}`}
                >
                  <div className="flex items-start justify-between">
                    <div className="flex items-start space-x-3">
                      <span className="text-2xl">
                        {getEmergencyIcon(alert.type)}
                      </span>
                      <div>
                        <h3 className="font-medium">{alert.title}</h3>
                        <p className="text-sm opacity-75 mt-1">{alert.message}</p>
                        <div className="flex items-center space-x-4 mt-2 text-xs">
                          <div className="flex items-center space-x-1">
                            <Clock className="w-3 h-3" />
                            <span>
                              {new Date(alert.createdAt).toLocaleString()}
                            </span>
                          </div>
                          <div className="flex items-center space-x-1">
                            <Users className="w-3 h-3" />
                            <span>{alert.acknowledgments?.length || 0} responses</span>
                          </div>
                        </div>
                      </div>
                    </div>
                    <span className="text-xs font-medium uppercase">
                      {alert.severity}
                    </span>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      </div>

      {/* Safety Instructions */}
      <div className="mt-6 bg-blue-50 border border-blue-200 rounded-lg p-6">
        <h3 className="text-lg font-semibold text-blue-900 mb-3">
          Safety Instructions
        </h3>
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4 text-sm text-blue-800">
          <div>
            <h4 className="font-medium mb-2">Before Emergency:</h4>
            <ul className="space-y-1 list-disc list-inside">
              <li>Stay calm and assess the situation</li>
              <li>Ensure your own safety first</li>
              <li>Call emergency services immediately</li>
              <li>Follow evacuation procedures if needed</li>
            </ul>
          </div>
          <div>
            <h4 className="font-medium mb-2">During Emergency:</h4>
            <ul className="space-y-1 list-disc list-inside">
              <li>Follow instructions from authorities</li>
              <li>Stay in designated safe areas</li>
              <li>Keep emergency supplies ready</li>
              <li>Stay informed through official channels</li>
            </ul>
          </div>
        </div>
      </div>
    </div>
  );
};

export default EmergencySOS;
