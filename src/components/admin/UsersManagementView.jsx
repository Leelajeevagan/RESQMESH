import React, { useState } from 'react';
import { 
  Users, 
  ShieldCheck, 
  Search, 
  User, 
  Radio, 
  CheckCircle, 
  Clock 
} from 'lucide-react';
import { useResqMesh } from '../../context/ResqMeshContext';

export default function UsersManagementView() {
  const { users, emergencies } = useResqMesh();
  const [searchTerm, setSearchTerm] = useState('');

  const filteredUsers = users.filter(u => {
    const term = searchTerm.toLowerCase();
    return u.name.toLowerCase().includes(term) || u.userId.toLowerCase().includes(term);
  });

  return (
    <div className="users-management-view">
      <div className="tactical-card mb-4">
        <div className="flex items-center justify-between flex-wrap gap-3">
          <div className="flex items-center gap-3">
            <Users size={24} className="text-cyan" />
            <div>
              <h2 className="font-brand text-lg font-bold text-white tracking-wide">
                REGISTERED NETWORK USERS
              </h2>
              <p className="text-xs text-muted">
                Privacy-preserving user identity ledger. No unnecessary personal telemetry exposed.
              </p>
            </div>
          </div>

          <div className="user-search-box">
            <Search size={14} className="text-dim" />
            <input 
              type="text" 
              className="tactical-input font-mono text-xs"
              placeholder="Search User ID or Name..."
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
            />
          </div>
        </div>
      </div>

      {/* Users Table Card */}
      <div className="tactical-card">
        <div className="table-responsive">
          <table className="tactical-table font-mono text-xs">
            <thead>
              <tr>
                <th>USER</th>
                <th>USER ID</th>
                <th>PAIRED BEACON / CLIENT</th>
                <th>EMERGENCY COUNT</th>
                <th>STATUS</th>
                <th>LAST ACTIVE</th>
              </tr>
            </thead>
            <tbody>
              {filteredUsers.map(user => {
                // Dynamically count real-time emergencies associated with this user/node
                const count = emergencies.filter(e => 
                  (user.nodeAssigned === 'NODE 01' && e.originNodeId === 'NODE 01') ||
                  (e.userId === user.id)
                ).length;

                return (
                  <tr key={user.id} className="table-row-hover">
                    <td className="font-bold text-white flex items-center gap-2">
                      <User size={14} className="text-cyan" />
                      <span>{user.name}</span>
                    </td>
                    <td className="text-cyan">{user.userId}</td>
                    <td className="text-dim">
                      {user.nodeAssigned === 'NODE 01' ? (
                        <span className="badge badge-hardware">NODE 01 (ESP32)</span>
                      ) : (
                        <span className="badge badge-mobile">MOBILE CLIENT</span>
                      )}
                    </td>
                    <td>
                      <span className={`font-bold ${count > 0 ? 'text-red-emergency' : 'text-dim'}`}>
                        {count} Dispatches
                      </span>
                    </td>
                    <td>
                      <span className={`badge ${user.status.includes('ACTIVE') ? 'badge-emergency' : 'badge-resolved'}`}>
                        {user.status}
                      </span>
                    </td>
                    <td className="text-muted flex items-center gap-1">
                      <Clock size={12} className="text-dim" />
                      <span>{user.lastActive}</span>
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}
