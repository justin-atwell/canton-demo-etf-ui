import { useState } from 'react';
import type { Role } from './types';
import { navItems } from './config/navigation';
import Layout from './components/layout/Layout';
import RolePicker from './pages/RolePicker';
import Dashboard from './pages/Dashboard';
import Rebalance from './pages/Rebalance';
import Compliance from './pages/Compliance';
import AuditTrail from './pages/AuditTrail';
import EtfManagement from './pages/EtfManagement';
import CollateralMonitor from './pages/CollateralMonitor';

function App() {
  const [authenticated, setAuthenticated] = useState(false);
  const [activePage, setActivePage] = useState('dashboard');
  const [currentRole, setCurrentRole] = useState<Role>('FundManager');

  const handleRoleSelect = (role: Role) => {
    setCurrentRole(role);
    setAuthenticated(true);
  };

  const handleRoleChange = (role: Role) => {
    setCurrentRole(role);
    const currentItem = navItems.find(item => item.id === activePage);
    if (currentItem && !currentItem.roles.includes(role)) {
      setActivePage('dashboard');
    }
  };

  if (!authenticated) {
    return <RolePicker onSelect={handleRoleSelect} />;
  }

  const renderPage = () => {
    switch (activePage) {
      case 'dashboard':  return <Dashboard />;
      case 'rebalance':  return <Rebalance currentRole={currentRole} />;
      case 'compliance': return <Compliance currentRole={currentRole} />;
      case 'audit':      return <AuditTrail currentRole={currentRole} />;
      case 'etf':        return <EtfManagement currentRole={currentRole} />;
      case 'collateral': return <CollateralMonitor currentRole={currentRole} />;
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
    >
      {renderPage()}
    </Layout>
  );
}

export default App;