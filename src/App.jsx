import React from 'react';
import { 
  LayoutDashboard, 
  AlertOctagon, 
  GitFork, 
  Network, 
  Users, 
  UserCheck, 
  History, 
  Sliders, 
  Usb,
  ShieldCheck,
  Radio
} from 'lucide-react';
import { ResqMeshProvider, useResqMesh } from './context/ResqMeshContext';
import Navbar from './components/common/Navbar';
import LoginPage from './components/auth/LoginPage';
import UserMobileDashboard from './components/user/UserMobileDashboard';
import ResponderDashboard from './components/responder/ResponderDashboard';
import AdminDashboard from './components/admin/AdminDashboard';
import IncidentTraceView from './components/admin/IncidentTraceView';
import MeshTopologyView from './components/admin/MeshTopologyView';
import GatewayView from './components/admin/GatewayView';
import RespondersView from './components/admin/RespondersView';
import UsersManagementView from './components/admin/UsersManagementView';
import AlertHistoryView from './components/admin/AlertHistoryView';
import NodeSettingsView from './components/admin/NodeSettingsView';
import IncidentQueue from './components/admin/IncidentQueue';
import TacticalMap from './components/admin/TacticalMap';
import EmergencyDetailsModal from './components/admin/EmergencyDetailsModal';

import './index.css';
import './styles/admin.css';
import './styles/user.css';
import './styles/login.css';

function MainAppShell() {
  const { 
    authUser,
    currentRole, 
    adminTab, 
    setAdminTab,
    emergencies,
    setSelectedEmergencyId 
  } = useResqMesh();

  if (!authUser) {
    return <LoginPage />;
  }

  const activeEmergenciesCount = emergencies.filter(e => e.status === 'ACTIVE').length;

  return (
    <div className="resqmesh-app-root">
      {/* Top Navbar */}
      <Navbar />

      {/* Role-Based Rendering */}
      {currentRole === 'USER' && (
        <main className="user-view-container">
          <UserMobileDashboard />
        </main>
      )}

      {currentRole === 'RESPONDER' && (
        <main className="responder-view-container">
          <div className="admin-main-container">
            <ResponderDashboard />
          </div>
        </main>
      )}

      {currentRole === 'ADMIN' && (
        <div className="admin-command-shell">
          {/* Secondary Admin Navigation Bar (The 9 specified tabs) */}
          <nav className="admin-subnav-bar">
            <button
              className={`subnav-tab ${adminTab === 'dashboard' ? 'active' : ''}`}
              onClick={() => setAdminTab('dashboard')}
            >
              <LayoutDashboard size={15} />
              <span>Dashboard</span>
            </button>

            <button
              className={`subnav-tab ${adminTab === 'incidents' ? 'active' : ''}`}
              onClick={() => setAdminTab('incidents')}
            >
              <AlertOctagon size={15} />
              <span>Live Emergencies</span>
              {activeEmergenciesCount > 0 && (
                <span className="badge badge-emergency font-mono ml-1">
                  {activeEmergenciesCount}
                </span>
              )}
            </button>

            <button
              className={`subnav-tab ${adminTab === 'trace' ? 'active' : ''}`}
              onClick={() => setAdminTab('trace')}
            >
              <GitFork size={15} />
              <span>Incident Trace</span>
            </button>

            <button
              className={`subnav-tab ${adminTab === 'topology' ? 'active' : ''}`}
              onClick={() => setAdminTab('topology')}
            >
              <Network size={15} />
              <span>Mesh Topology</span>
            </button>

            <button
              className={`subnav-tab ${adminTab === 'responders' ? 'active' : ''}`}
              onClick={() => setAdminTab('responders')}
            >
              <UserCheck size={15} />
              <span>Responders</span>
            </button>

            <button
              className={`subnav-tab ${adminTab === 'users' ? 'active' : ''}`}
              onClick={() => setAdminTab('users')}
            >
              <Users size={15} />
              <span>Users</span>
            </button>

            <button
              className={`subnav-tab ${adminTab === 'history' ? 'active' : ''}`}
              onClick={() => setAdminTab('history')}
            >
              <History size={15} />
              <span>Alert History</span>
            </button>

            <button
              className={`subnav-tab ${adminTab === 'settings' ? 'active' : ''}`}
              onClick={() => setAdminTab('settings')}
            >
              <Sliders size={15} />
              <span>Node Settings</span>
            </button>

            <button
              className={`subnav-tab ${adminTab === 'gateway' ? 'active' : ''}`}
              onClick={() => setAdminTab('gateway')}
            >
              <Usb size={15} />
              <span>Gateway</span>
            </button>
          </nav>

          {/* Admin Tab View Router */}
          <main className="admin-main-container">
            {adminTab === 'dashboard' && (
              <AdminDashboard onSelectIncident={(id) => setSelectedEmergencyId(id)} />
            )}

            {adminTab === 'incidents' && (
              <div className="dashboard-main-grid">
                <div className="dashboard-map-panel">
                  <TacticalMap onSelectIncident={(id) => setSelectedEmergencyId(id)} />
                </div>
                <div className="dashboard-queue-panel">
                  <IncidentQueue onSelectIncident={(id) => setSelectedEmergencyId(id)} />
                </div>
              </div>
            )}

            {adminTab === 'trace' && <IncidentTraceView />}

            {adminTab === 'topology' && <MeshTopologyView />}

            {adminTab === 'responders' && <RespondersView />}

            {adminTab === 'users' && <UsersManagementView />}

            {adminTab === 'history' && <AlertHistoryView />}

            {adminTab === 'settings' && <NodeSettingsView />}

            {adminTab === 'gateway' && <GatewayView />}
          </main>
        </div>
      )}

      {/* Global Emergency Details Modal */}
      <EmergencyDetailsModal />
    </div>
  );
}

export default function App() {
  return (
    <ResqMeshProvider>
      <MainAppShell />
    </ResqMeshProvider>
  );
}
