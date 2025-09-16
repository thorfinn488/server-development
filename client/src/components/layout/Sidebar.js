import React from 'react';
import { Link, useLocation } from 'react-router-dom';
import { useAuth } from '../../contexts/AuthContext';
import { 
  Home, 
  BookOpen, 
  Trophy, 
  Shield, 
  Bell, 
  AlertTriangle, 
  Users, 
  BarChart3,
  Settings,
  GraduationCap,
  UserCheck,
  FileText
} from 'lucide-react';

const Sidebar = () => {
  const location = useLocation();
  const { user } = useAuth();

  const isActive = (path) => {
    return location.pathname === path || location.pathname.startsWith(path + '/');
  };

  const getNavigationItems = () => {
    const baseItems = [
      {
        name: 'Dashboard',
        href: '/dashboard',
        icon: Home,
        roles: ['student', 'teacher', 'admin', 'parent']
      },
      {
        name: 'Learning Modules',
        href: '/learning',
        icon: BookOpen,
        roles: ['student', 'teacher', 'admin']
      },
      {
        name: 'Age-Appropriate Learning',
        href: '/age-appropriate-learning',
        icon: GraduationCap,
        roles: ['student', 'teacher', 'admin']
      },
      {
        name: 'Leaderboard',
        href: '/leaderboard',
        icon: Trophy,
        roles: ['student', 'teacher', 'admin']
      },
      {
        name: 'Badges',
        href: '/badges',
        icon: Shield,
        roles: ['student', 'teacher', 'admin']
      },
      {
        name: 'Alerts',
        href: '/alerts',
        icon: Bell,
        roles: ['student', 'teacher', 'admin', 'parent']
      },
      {
        name: 'Emergency SOS',
        href: '/emergency',
        icon: AlertTriangle,
        roles: ['student', 'teacher', 'admin']
      }
    ];

    // Add admin/teacher specific items
    if (['admin', 'teacher'].includes(user?.role)) {
      baseItems.push(
        {
          name: 'Users',
          href: '/admin/users',
          icon: Users,
          roles: ['admin', 'teacher']
        },
        {
          name: 'Analytics',
          href: '/admin/analytics',
          icon: BarChart3,
          roles: ['admin', 'teacher']
        },
        {
          name: 'Institution',
          href: '/admin/institution',
          icon: GraduationCap,
          roles: ['admin', 'teacher']
        }
      );
    }

    // Add parent specific items
    if (user?.role === 'parent') {
      baseItems.push(
        {
          name: 'My Children',
          href: '/parent/children',
          icon: UserCheck,
          roles: ['parent']
        }
      );
    }

    return baseItems.filter(item => item.roles.includes(user?.role));
  };

  const navigationItems = getNavigationItems();

  return (
    <div className="hidden md:flex md:w-64 md:flex-col md:fixed md:inset-y-0 md:pt-16">
      <div className="flex-1 flex flex-col min-h-0 bg-white border-r border-gray-200">
        <div className="flex-1 flex flex-col pt-5 pb-4 overflow-y-auto">
          <nav className="mt-5 flex-1 px-2 space-y-1">
            {navigationItems.map((item) => {
              const Icon = item.icon;
              return (
                <Link
                  key={item.name}
                  to={item.href}
                  className={`group flex items-center px-2 py-2 text-sm font-medium rounded-md transition-colors ${
                    isActive(item.href)
                      ? 'bg-blue-100 text-blue-900'
                      : 'text-gray-600 hover:bg-gray-50 hover:text-gray-900'
                  }`}
                >
                  <Icon
                    className={`mr-3 flex-shrink-0 h-5 w-5 ${
                      isActive(item.href)
                        ? 'text-blue-500'
                        : 'text-gray-400 group-hover:text-gray-500'
                    }`}
                  />
                  {item.name}
                </Link>
              );
            })}
          </nav>
        </div>
        
        {/* User info at bottom */}
        <div className="flex-shrink-0 flex border-t border-gray-200 p-4">
          <div className="flex items-center">
            <div className="flex-shrink-0">
              <div className="h-8 w-8 rounded-full bg-blue-100 flex items-center justify-center">
                <span className="text-sm font-medium text-blue-600">
                  {user?.name?.charAt(0)}
                </span>
              </div>
            </div>
            <div className="ml-3">
              <p className="text-sm font-medium text-gray-700 group-hover:text-gray-900">
                {user?.name}
              </p>
              <p className="text-xs font-medium text-gray-500 group-hover:text-gray-700 capitalize">
                {user?.role}
              </p>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default Sidebar;
