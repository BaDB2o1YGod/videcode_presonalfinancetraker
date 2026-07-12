import React, { useState } from 'react';
import { FaThLarge, FaHistory, FaTags, FaBars, FaTimes, FaWallet, FaSignOutAlt } from 'react-icons/fa';
import { BrowserRouter as Router, Routes, Route } from 'react-router-dom';
import Dashboard from './pages/Dashboard';
import HistoryPage from './pages/History';
import CategorySettings from './pages/CategorySettings';
import Login from './pages/Login';
import Register from './pages/Register';
import { AuthProvider, useAuth } from './contexts/AuthContext';
import { ProtectedRoute } from './components/ProtectedRoute';


type Page = 'dashboard' | 'history' | 'categories';

const NAV_ITEMS: { id: Page; label: string; icon: React.ReactNode }[] = [
  { id: 'dashboard', label: 'แดชบอร์ด', icon: <FaThLarge size={17} /> },
  { id: 'history', label: 'ประวัติรายการ', icon: <FaHistory size={17} /> },
  { id: 'categories', label: 'หมวดหมู่', icon: <FaTags size={17} /> },
];

const MainLayout: React.FC = () => {
  const [page, setPage] = useState<Page>('dashboard');
  const [sidebarOpen, setSidebarOpen] = useState(false);
  const { logout, user } = useAuth();

  const renderPage = () => {
    switch (page) {
      case 'dashboard':  return <Dashboard />;
      case 'history':    return <HistoryPage />;
      case 'categories': return <CategorySettings />;
    }
  };

  return (
    <div style={{ display: 'flex', minHeight: '100vh', background: 'var(--bg-primary)' }}>

      {/* ── Desktop Sidebar ─────────────────────────────── */}
      <aside
        style={{
          width: 232,
          background: 'white',
          borderRight: '1px solid var(--border)',
          padding: '20px 12px',
          flexDirection: 'column',
          gap: 4,
          flexShrink: 0,
          position: 'sticky',
          top: 0,
          height: '100vh',
          boxShadow: '1px 0 0 var(--border)',
        }}
        className="hidden md:flex"
      >
        {/* Logo */}
        <div style={{ padding: '8px 10px', marginBottom: 20 }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
            <div style={{
              width: 36,
              height: 36,
              background: 'linear-gradient(135deg, #6366f1, #4f46e5)',
              borderRadius: 10,
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              fontSize: '1.1rem',
              boxShadow: '0 2px 8px rgba(99,102,241,0.3)',
              flexShrink: 0,
            }}>
              <FaWallet size={20} color="white" />
            </div>
            <div>
              <div className="gradient-text" style={{ fontSize: '1rem', fontWeight: 800 }}>
                FinanceTracker
              </div>
              <p style={{ color: 'var(--text-muted)', fontSize: '0.68rem', marginTop: 1 }}>
                Personal Finance
              </p>
            </div>
          </div>
        </div>

        {/* Section Label */}
        <div style={{ padding: '0 10px', marginBottom: 4 }}>
          <span className="section-label">เมนูหลัก</span>
        </div>

        {/* Nav */}
        {NAV_ITEMS.map((item) => (
          <button
            key={item.id}
            id={`nav-${item.id}`}
            className={`nav-link ${page === item.id ? 'active' : ''}`}
            style={{
              background: 'transparent',
              border: 'none',
              textAlign: 'left',
              width: '100%',
              cursor: 'pointer',
              fontFamily: 'inherit',
            }}
            onClick={() => setPage(item.id)}
          >
            <span style={{
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              width: 28,
              height: 28,
              borderRadius: 7,
              background: page === item.id ? 'var(--accent-bg)' : '#f8fafc',
              flexShrink: 0,
            }}>
              <span style={{ color: page === item.id ? 'var(--accent)' : 'var(--text-muted)' }}>
                {item.icon}
              </span>
            </span>
            {item.label}
          </button>
        ))}

        {/* Footer */}
        <div style={{ marginTop: 'auto', padding: '12px 10px', borderTop: '1px solid var(--border)' }}>
          <div className="mb-4 px-2">
            <p className="text-sm font-medium text-slate-700 truncate">{user?.name || user?.email}</p>
          </div>
          <button
            onClick={logout}
            className="w-full flex items-center gap-2 px-3 py-2 text-sm text-red-600 hover:bg-red-50 rounded-lg transition-colors"
          >
            <FaSignOutAlt size={16} />
            ออกจากระบบ
          </button>
        </div>
      </aside>

      {/* ── Mobile Header ────────────────────────────────── */}
      <div
        style={{
          position: 'fixed',
          top: 0, left: 0, right: 0,
          height: 56,
          background: 'white',
          borderBottom: '1px solid var(--border)',
          alignItems: 'center',
          padding: '0 16px',
          gap: 12,
          zIndex: 40,
          boxShadow: '0 1px 4px rgba(0,0,0,0.05)',
        }}
        className="flex md:hidden"
      >
        <button
          id="mobile-menu-btn"
          className="btn-ghost"
          style={{ padding: '6px 8px' }}
          onClick={() => setSidebarOpen(!sidebarOpen)}
        >
          {sidebarOpen ? <FaTimes size={20} /> : <FaBars size={20} />}
        </button>
        <span className="gradient-text flex items-center gap-2" style={{ fontWeight: 800, fontSize: '1rem' }}>
          <FaWallet size={18} color="var(--accent)" /> FinanceTracker
        </span>
      </div>

      {/* ── Mobile Drawer ─────────────────────────────────── */}
      {sidebarOpen && (
        <div style={{ position: 'fixed', inset: 0, zIndex: 39, display: 'flex' }}>
          <div
            style={{ flex: 1, background: 'rgba(15,23,42,0.3)', backdropFilter: 'blur(4px)' }}
            onClick={() => setSidebarOpen(false)}
          />
          <aside
            style={{
              width: 232,
              background: 'white',
              borderLeft: '1px solid var(--border)',
              padding: '70px 12px 20px',
              display: 'flex',
              flexDirection: 'column',
              gap: 4,
              boxShadow: '-4px 0 24px rgba(0,0,0,0.08)',
            }}
            className="animate-slide-up"
          >
            {NAV_ITEMS.map((item) => (
              <button
                key={item.id}
                className={`nav-link ${page === item.id ? 'active' : ''}`}
                style={{
                  background: 'transparent',
                  border: 'none',
                  textAlign: 'left',
                  width: '100%',
                  cursor: 'pointer',
                  fontFamily: 'inherit',
                }}
                onClick={() => { setPage(item.id); setSidebarOpen(false); }}
              >
                {item.icon}
                {item.label}
              </button>
            ))}
            
            <div className="mt-auto pt-4 border-t border-slate-100">
              <div className="mb-4 px-2">
                <p className="text-sm font-medium text-slate-700 truncate">{user?.name || user?.email}</p>
              </div>
              <button
                onClick={() => { logout(); setSidebarOpen(false); }}
                className="w-full flex items-center gap-2 px-3 py-2 text-sm text-red-600 hover:bg-red-50 rounded-lg transition-colors"
              >
                <FaSignOutAlt size={16} />
                ออกจากระบบ
              </button>
            </div>
          </aside>
        </div>
      )}

      {/* ── Main Content ──────────────────────────────────── */}
      <main
        style={{ flex: 1, minHeight: '100vh', overflowY: 'auto' }}
        className="md:pt-0 pt-14"
      >
        {renderPage()}
      </main>
    </div>
  );
};

const App: React.FC = () => {
  return (
    <AuthProvider>
      <Router>
        <Routes>
          <Route path="/login" element={<Login />} />
          <Route path="/register" element={<Register />} />
          <Route element={<ProtectedRoute />}>
            <Route path="/*" element={<MainLayout />} />
          </Route>
        </Routes>
      </Router>
    </AuthProvider>
  );
};

export default App;
