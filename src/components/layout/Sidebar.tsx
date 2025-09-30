import { ReactNode } from 'react';
import { Link, useLocation } from 'react-router-dom';
import { motion } from 'framer-motion';
import { useAuth } from '../../hooks/useAuth';
import {
  LayoutDashboard,
  Link as LinkIcon,
  Ticket,
  TrendingUp,
  User,
  Users,
  DollarSign,
  Settings,
  BarChart3,
  X,
} from 'lucide-react';

interface SidebarProps {
  isOpen: boolean;
  onToggle?: () => void;
}

interface NavItemProps {
  to: string;
  icon: ReactNode;
  children: ReactNode;
  isActive: boolean;
}

function NavItem({ to, icon, children, isActive }: NavItemProps) {
  return (
    <Link to={to}>
      <motion.div
        className={`
          flex items-center space-x-3 px-4 py-3 rounded-xl mx-3 transition-colors
          ${isActive 
            ? 'bg-[#FF4500] text-white shadow-lg' 
            : 'text-gray-600 hover:bg-gray-100 hover:text-gray-900'
          }
        `}
        whileHover={{ x: isActive ? 0 : 4 }}
        whileTap={{ scale: 0.98 }}
      >
        <div className="text-lg">{icon}</div>
        <span className="font-medium">{children}</span>
      </motion.div>
    </Link>
  );
}

export function Sidebar({ isOpen, onToggle }: SidebarProps) {
  const location = useLocation();
  const { profile } = useAuth();
  const isAdmin = profile?.role === 'admin';

  const affiliateNavItems = [
    { to: '/dashboard', icon: <LayoutDashboard />, label: 'Dashboard' },
    { to: '/links', icon: <LinkIcon />, label: 'My Links' },
    { to: '/coupons', icon: <Ticket />, label: 'Coupons' },
    { to: '/sales', icon: <TrendingUp />, label: 'Sales' },
    { to: '/profile', icon: <User />, label: 'Profile' },
  ];

  const adminNavItems = [
    { to: '/admin', icon: <BarChart3 />, label: 'Overview' },
    { to: '/admin/affiliates', icon: <Users />, label: 'Affiliates' },
    { to: '/admin/sales', icon: <TrendingUp />, label: 'Sales' },
    { to: '/admin/payouts', icon: <DollarSign />, label: 'Payouts' },
    { to: '/admin/coupons', icon: <Ticket />, label: 'Coupons' },
    { to: '/admin/settings', icon: <Settings />, label: 'Settings' },
  ];

  const navItems = isAdmin ? adminNavItems : affiliateNavItems;

  return (
    <>
      {/* Mobile Sidebar */}
      <motion.div
        initial={false}
        animate={{ 
          x: isOpen ? 0 : '-100%'
        }}
        transition={{ duration: 0.3, ease: 'easeInOut' }}
        className="fixed top-16 bottom-0 left-0 z-50 w-64 bg-white border-r border-gray-200 shadow-lg lg:hidden"
      >
        <div className="flex flex-col h-full">
          <div className="p-6 border-b border-gray-200 flex items-center justify-between">
            <div className="flex items-center space-x-3">
              <div className="w-10 h-10 bg-[#FF4500] rounded-xl flex items-center justify-center">
                <span className="text-white font-bold text-xl">G</span>
              </div>
              <div>
                <h2 className="font-bold text-gray-900">Gacom</h2>
                <p className="text-sm text-gray-500 capitalize">{profile?.role || 'Loading'}</p>
              </div>
            </div>
            <button
              onClick={onToggle}
              className="p-2 hover:bg-gray-100 rounded-lg transition-colors"
            >
              <X className="w-5 h-5 text-gray-600" />
            </button>
          </div>

          <nav className="flex-1 pt-6 space-y-2 overflow-y-auto">
            {navItems.map((item) => (
              <NavItem
                key={item.to}
                to={item.to}
                icon={item.icon}
                isActive={location.pathname === item.to}
              >
                {item.label}
              </NavItem>
            ))}
          </nav>
        </div>
      </motion.div>

      {/* Desktop Sidebar - Always Visible */}
      <div className="hidden lg:block fixed inset-y-0 left-0 z-40 w-64 bg-white border-r border-gray-200">
        <div className="flex flex-col h-full">
          <div className="p-6 border-b border-gray-200">
            <div className="flex items-center space-x-3">
              <div className="w-10 h-10 bg-[#FF4500] rounded-xl flex items-center justify-center">
                <span className="text-white font-bold text-xl">G</span>
              </div>
              <div>
                <h2 className="font-bold text-gray-900">Gacom</h2>
                <p className="text-sm text-gray-500 capitalize">{profile?.role || 'Loading'}</p>
              </div>
            </div>
          </div>

          <nav className="flex-1 pt-6 space-y-2 overflow-y-auto">
            {navItems.map((item) => (
              <NavItem
                key={item.to}
                to={item.to}
                icon={item.icon}
                isActive={location.pathname === item.to}
              >
                {item.label}
              </NavItem>
            ))}
          </nav>
        </div>
      </div>
    </>
  );
}