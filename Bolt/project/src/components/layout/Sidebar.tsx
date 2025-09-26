import React from 'react';
import { NavLink, useNavigate } from 'react-router-dom';
import { 
  LayoutDashboard, 
  FileText, 
  Package, 
  ClipboardList, 
  Truck, 
  Receipt, 
  BarChart3, 
  Users,
  LogOut,
  Settings
} from 'lucide-react';
import { useAuth } from '../../hooks/useAuth';

const navigationItems = [
  { 
    name: 'Dashboard', 
    href: '/dashboard', 
    icon: LayoutDashboard,
    roles: ['admin', 'production_manager', 'quotation_staff', 'accounts']
  },
  { 
    name: 'Binding ', 
    href: '/binding-advice', 
    icon: FileText,
    roles: ['admin', 'quotation_staff']
  },
  { 
    name: 'Inventory', 
    href: '/inventory', 
    icon: Package,
    roles: ['admin', 'production_manager']
  },
  { 
    name: 'Job Cards', 
    href: '/job-cards', 
    icon: ClipboardList,
    roles: ['admin', 'production_manager']
  },
  { 
    name: 'Dispatch', 
    href: '/dispatch', 
    icon: Truck,
    roles: ['admin', 'production_manager']
  },
  { 
    name: 'Billing', 
    href: '/billing', 
    icon: Receipt,
    roles: ['admin', 'accounts']
  },
  { 
    name: 'Reports', 
    href: '/reports', 
    icon: BarChart3,
    roles: ['admin', 'production_manager', 'accounts']
  },
  { 
    name: 'Clients', 
    href: '/clients', 
    icon: Users,
    roles: ['admin', 'quotation_staff', 'accounts']
  },
];

export default function Sidebar() {
  const { user, logout } = useAuth();
  const navigate = useNavigate();

  const handleLogout = () => {
    logout();
    navigate('/login');
  };

  const visibleItems = navigationItems.filter(item => 
    user && item.roles.includes(user.role)
  );

  return (
    <div className="flex h-full w-64 flex-col bg-white shadow-lg">
      <div className="flex items-center justify-center h-16 px-4 bg-blue-600">
        <h1 className="text-xl font-bold text-white">Sai Technologies</h1>
      </div>
      
      <nav className="flex-1 space-y-1 px-2 py-4">
        {visibleItems.map((item) => {
          const Icon = item.icon;
          return (
            <NavLink
              key={item.name}
              to={item.href}
              className={({ isActive }) =>
                `group flex items-center px-3 py-2 text-sm font-medium rounded-md transition-colors ${
                  isActive
                    ? 'bg-blue-100 text-blue-900'
                    : 'text-gray-600 hover:bg-gray-50 hover:text-gray-900'
                }`
              }
            >
              <Icon className="mr-3 h-5 w-5" />
              {item.name}
            </NavLink>
          );
        })}
      </nav>

      <div className="border-t border-gray-200 p-4">
        <div className="flex items-center mb-4">
          <div className="h-8 w-8 rounded-full bg-blue-500 flex items-center justify-center">
            <span className="text-sm font-medium text-white">
              {user?.name.charAt(0)}
            </span>
          </div>
          <div className="ml-3">
            <p className="text-sm font-medium text-gray-900">{user?.name}</p>
            <p className="text-xs text-gray-500 capitalize">{user?.role.replace('_', ' ')}</p>
          </div>
        </div>
        
        <div className="space-y-1">
          <button className="group flex w-full items-center px-3 py-2 text-sm font-medium text-gray-600 rounded-md hover:bg-gray-50 hover:text-gray-900 transition-colors">
            <Settings className="mr-3 h-5 w-5" />
            Settings
          </button>
          <button 
            onClick={handleLogout}
            className="group flex w-full items-center px-3 py-2 text-sm font-medium text-gray-600 rounded-md hover:bg-gray-50 hover:text-gray-900 transition-colors"
          >
            <LogOut className="mr-3 h-5 w-5" />
            Logout
          </button>
        </div>
      </div>
    </div>
  );
}