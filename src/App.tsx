import { useState } from 'react';
import type { Role } from './types';
import { navItems } from './config/navigation';
import { useAccess } from './hooks/useAccess';
import AccessGate from './pages/AccessGate';
import RolePicker from './pages/RolePicker';
import Layout from './components/layout/Layout';
import Dashboard from './pages/Dashboard';
import Rebalance from './pages/Rebalance';
import Compliance from './pages/Compliance';
import AuditTrail from './pages/AuditTrail';
import EtfManagement from './pages/EtfManagement';
import CollateralMonitor from './pages/CollateralMonitor';
import PrimeBrokerage from './pages/PrimeBrokerage';
import { Analytics } from '@vercel/analytics/react';

function App() {
  const { granted, error, submit, revoke } = useAccess();
  const [authenticated, setAuthenticated] = useState(false);
  const [activePage, setActivePage] = useState('dashboard');
  const [currentRole, setCurrentRole] = useState<Role>('FundManager');

  // Layer 1: access gate
  if (!granted) {
    return <AccessGate error={error} onSubmit={submit} />;
  }

  // Layer 2: role picker
  if (!authenticated) {
    return (
      <RolePicker
        onSelect={(role) => {
          setCurrentRole(role);
          setAuthenticated(true);
        }}
      />
    );
  }

  // Layer 3: full app
  const handleRoleChange = (role: Role) => {
    setCurrentRole(role);
    const currentItem = navItems.find(item => item.id === activePage);
    if (currentItem && !currentItem.roles.includes(role)) {
      setActivePage('dashboard');
    }
  };

  const renderPage = () => {
    switch (activePage) {
      case 'dashboard':  return <Dashboard />;
      case 'rebalance':  return <Rebalance currentRole={currentRole} />;
      case 'compliance': return <Compliance currentRole={currentRole} />;
      case 'audit':      return <AuditTrail currentRole={currentRole} />;
      case 'etf':        return <EtfManagement currentRole={currentRole} />;
      case 'collateral': return <CollateralMonitor currentRole={currentRole} />;
      case 'prime-brokerage':  return <PrimeBrokerage currentRole={currentRole} />;
      default: return (
        <div className="text-canton-text text-lg">
          Coming soon: {activePage}
        </div>
      );
    }
  };

  return (
    <Layout
      activePage={activePage}
      onNavigate={setActivePage}
      currentRole={currentRole}
      onRoleChange={handleRoleChange}
      onLogout={revoke}
    >
      {renderPage()}
      <Analytics />
    </Layout>
  );
}

export default App;