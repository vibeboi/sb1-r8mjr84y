import { BrowserRouter as Router, Routes, Route, Navigate } from 'react-router-dom';
import { useState } from 'react';
import { AuthProvider, useAuth } from './hooks/useAuth';
import { AuthPage } from './pages/auth/AuthPage';
import { Navbar } from './components/layout/Navbar';
import { Sidebar } from './components/layout/Sidebar';

// Affiliate Pages
import { Dashboard } from './pages/affiliate/Dashboard';
import { Links } from './pages/affiliate/Links';
import { Coupons } from './pages/affiliate/Coupons';
import { Sales } from './pages/affiliate/Sales';
import { Profile } from './pages/affiliate/Profile';

// Admin Pages
import { Overview } from './pages/admin/Overview';
import { Affiliates } from './pages/admin/Affiliates';

function AppContent() {
  const { user, profile, loading } = useAuth();
  const [sidebarOpen, setSidebarOpen] = useState(true);

  if (loading) {
    return (
      <div className="min-h-screen bg-gray-50 flex items-center justify-center">
        <div className="text-center">
          <div className="w-16 h-16 bg-[#FF4500] rounded-2xl mx-auto mb-4 flex items-center justify-center animate-pulse">
            <span className="text-white font-bold text-2xl">G</span>
          </div>
          <p className="text-gray-600">Loading...</p>
        </div>
      </div>
    );
  }

  if (!user || !profile) {
    return <AuthPage />;
  }

  const isAdmin = profile.role === 'admin';

  return (
    <div className="min-h-screen bg-gray-50">
      <Navbar onToggleSidebar={() => setSidebarOpen(!sidebarOpen)} />
      
      <div className="flex">
        <Sidebar isOpen={sidebarOpen} />
        
        <main className={`flex-1 p-6 transition-all duration-300 ${sidebarOpen ? 'lg:ml-64' : ''}`}>
          <Routes>
            {isAdmin ? (
              // Admin Routes
              <>
                <Route path="/admin" element={<Overview />} />
                <Route path="/admin/affiliates" element={<Affiliates />} />
                <Route path="/admin/sales" element={<Sales />} />
                <Route path="/admin/payouts" element={<div>Payouts Page</div>} />
                <Route path="/admin/coupons" element={<div>Coupons Management</div>} />
                <Route path="/admin/settings" element={<div>Settings Page</div>} />
                <Route path="*" element={<Navigate to="/admin" replace />} />
              </>
            ) : (
              // Affiliate Routes
              <>
                <Route path="/dashboard" element={<Dashboard />} />
                <Route path="/links" element={<Links />} />
                <Route path="/coupons" element={<Coupons />} />
                <Route path="/sales" element={<Sales />} />
                <Route path="/profile" element={<Profile />} />
                <Route path="*" element={<Navigate to="/dashboard" replace />} />
              </>
            )}
          </Routes>
        </main>
      </div>
    </div>
  );
}

function App() {
  return (
    <Router>
      <AuthProvider>
        <AppContent />
      </AuthProvider>
    </Router>
  );
}

export default App;