import React, { useState } from 'react';
import { 
  History, 
  Download, 
  Search, 
  Filter, 
  Clock, 
  CheckCircle2, 
  FileText,
  Calendar
} from 'lucide-react';
import { useResqMesh } from '../../context/ResqMeshContext';

export default function AlertHistoryView() {
  const { emergencies } = useResqMesh();

  // Filters state
  const [filterType, setFilterType] = useState('ALL');
  const [filterSource, setFilterSource] = useState('ALL');
  const [filterStatus, setFilterStatus] = useState('ALL');
  const [searchTerm, setSearchTerm] = useState('');

  const filteredHistory = emergencies.filter(item => {
    if (filterType !== 'ALL' && item.emergencyType !== filterType) return false;
    if (filterSource !== 'ALL' && item.source !== filterSource) return false;
    if (filterStatus !== 'ALL' && item.status !== filterStatus) return false;
    if (searchTerm) {
      const term = searchTerm.toLowerCase();
      const matchId = item.requestId.toLowerCase().includes(term);
      const matchType = (item.emergencyTypeLabel || item.emergencyType).toLowerCase().includes(term);
      const matchUser = (item.originNodeId || item.userName || '').toLowerCase().includes(term);
      if (!matchId && !matchType && !matchUser) return false;
    }
    return true;
  });

  const exportCSV = () => {
    const headers = ['Request ID', 'Emergency Type', 'Source', 'User/Node', 'Status', 'Location', 'Created Time', 'Resolved Time'];
    const rows = filteredHistory.map(item => [
      item.requestId,
      item.emergencyTypeLabel || item.emergencyType,
      item.source,
      item.originNodeId || item.userName || 'Node 01',
      item.status,
      `"${item.locationDisplay}"`,
      new Date(item.createdAt).toISOString(),
      item.resolvedAt ? new Date(item.resolvedAt).toISOString() : 'N/A'
    ]);

    const csvContent = 'data:text/csv;charset=utf-8,' + [headers.join(','), ...rows.map(e => e.join(','))].join('\n');
    const encodedUri = encodeURI(csvContent);
    const link = document.createElement('a');
    link.setAttribute('href', encodedUri);
    link.setAttribute('download', `RESQMESH_Audit_Log_${Date.now()}.csv`);
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
  };

  return (
    <div className="alert-history-view">
      {/* Top Banner */}
      <div className="tactical-card mb-4">
        <div className="flex items-center justify-between flex-wrap gap-4">
          <div className="flex items-center gap-3">
            <History size={24} className="text-cyan" />
            <div>
              <h2 className="font-brand text-lg font-bold text-white tracking-wide">
                MISSION AUDIT &amp; ALERT HISTORY
              </h2>
              <p className="text-xs text-muted">
                Immutable chronological log of all hardware and mobile distress signals across 433 MHz mesh.
              </p>
            </div>
          </div>

          <div className="flex items-center gap-2">
            <button className="btn btn-outline-cyan font-mono text-xs" onClick={exportCSV}>
              <Download size={14} /> EXPORT CSV AUDIT LOG
            </button>
          </div>
        </div>

        {/* Filter Controls Bar */}
        <div className="filters-control-bar mt-4 pt-4 border-t border-border flex flex-wrap items-center gap-3">
          {/* Search */}
          <div className="filter-input-wrap">
            <Search size={14} className="text-dim" />
            <input 
              type="text" 
              className="tactical-input font-mono text-xs"
              placeholder="Search ID, Node, or Type..."
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
            />
          </div>

          {/* Filter Type */}
          <div className="filter-select-wrap font-mono text-xs">
            <span className="text-dim mr-1">TYPE:</span>
            <select 
              className="tactical-select-sm"
              value={filterType}
              onChange={(e) => setFilterType(e.target.value)}
            >
              <option value="ALL">ALL TYPES</option>
              <option value="GENERAL">GENERAL SOS</option>
              <option value="MEDICAL">MEDICAL</option>
              <option value="ACCIDENT">ACCIDENT</option>
              <option value="FIRE">FIRE</option>
              <option value="NATURAL_DISASTER">NATURAL DISASTER</option>
            </select>
          </div>

          {/* Filter Source */}
          <div className="filter-select-wrap font-mono text-xs">
            <span className="text-dim mr-1">SOURCE:</span>
            <select 
              className="tactical-select-sm"
              value={filterSource}
              onChange={(e) => setFilterSource(e.target.value)}
            >
              <option value="ALL">ALL SOURCES</option>
              <option value="HARDWARE">HARDWARE (ESP32)</option>
              <option value="MOBILE">MOBILE APP</option>
            </select>
          </div>

          {/* Filter Status */}
          <div className="filter-select-wrap font-mono text-xs">
            <span className="text-dim mr-1">STATUS:</span>
            <select 
              className="tactical-select-sm"
              value={filterStatus}
              onChange={(e) => setFilterStatus(e.target.value)}
            >
              <option value="ALL">ALL STATUSES</option>
              <option value="ACTIVE">ACTIVE</option>
              <option value="ACKNOWLEDGED">ACKNOWLEDGED</option>
              <option value="ASSIGNED">ASSIGNED</option>
              <option value="RESOLVED">RESOLVED</option>
            </select>
          </div>
        </div>
      </div>

      {/* History Table (Exact Required Columns) */}
      <div className="tactical-card">
        <div className="table-responsive">
          <table className="tactical-table font-mono text-xs">
            <thead>
              <tr>
                <th>REQUEST ID</th>
                <th>EMERGENCY TYPE</th>
                <th>SOURCE</th>
                <th>USER / NODE</th>
                <th>STATUS</th>
                <th>LOCATION</th>
                <th>CREATED TIME</th>
                <th>RESOLVED TIME</th>
              </tr>
            </thead>
            <tbody>
              {filteredHistory.length === 0 ? (
                <tr>
                  <td colSpan={8} className="text-center py-8 text-dim">
                    No matching alert records found.
                  </td>
                </tr>
              ) : (
                filteredHistory.map(item => (
                  <tr key={item.id} className="table-row-hover">
                    <td className="font-bold text-cyan font-mono">
                      {item.requestId}{item.sequence ? ` #${item.sequence}` : ''}
                    </td>
                    <td className="font-brand font-semibold text-white">
                      {item.emergencyTypeLabel || item.emergencyType}
                    </td>
                    <td>
                      <span className={`badge ${item.source === 'HARDWARE' ? 'badge-hardware' : 'badge-mobile'}`}>
                        {item.source}
                      </span>
                    </td>
                    <td className="text-muted">
                      {item.originNodeId || item.userName || 'Node 01'}
                    </td>
                    <td>
                      <span className={`badge badge-${item.status.toLowerCase()}`}>
                        {item.status}
                      </span>
                    </td>
                    <td className={item.locationDisplay === 'LOCATION UNAVAILABLE' ? 'text-amber' : 'text-cyan'}>
                      {item.locationDisplay}
                    </td>
                    <td className="text-dim">
                      {item.timeDisplay ? `${new Date(item.createdAt || item.timestamp).toLocaleDateString()} ${item.timeDisplay}` : new Date(item.createdAt || item.timestamp).toLocaleString()}
                    </td>
                    <td className={item.resolvedAt ? 'text-green' : 'text-dim'}>
                      {item.resolvedAt ? new Date(item.resolvedAt).toLocaleString() : '—'}
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}
