import React, { useMemo } from 'react';
import { useCollection } from '../../hooks/useFirestore';
import { db } from '../../lib/firebase';
import { doc, updateDoc } from 'firebase/firestore';
import { 
  BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, 
  PieChart, Pie, Cell, LineChart, Line 
} from 'recharts';
import { MapContainer, TileLayer, Marker, Popup, CircleMarker } from 'react-leaflet';
import 'leaflet/dist/leaflet.css';
import { AlertCircle, TrendingUp, Users, CheckCircle2, Map as MapIcon, LayoutGrid, Info, ShieldCheck, FileText } from 'lucide-react';

const COLORS = ['#111827', '#4B5563', '#9CA3AF', '#D1D5DB', '#E5E7EB'];

export function AdminDashboard() {
  const { data: reports, loading: reportsLoading } = useCollection<any>('reports');
  const { data: users, loading: usersLoading } = useCollection<any>('users');

  const stats = useMemo(() => {
    const pending = reports.filter(r => r.status === 'pending').length;
    const completed = reports.filter(r => r.status === 'completed').length;
    const highPriority = reports.filter(r => r.priorityScore > 75).length;
    
    return {
      pending,
      completed,
      highPriority,
      totalVolunteers: users.filter(u => u.role === 'volunteer').length,
    };
  }, [reports, users]);

  const chartData = useMemo(() => {
    const types: Record<string, number> = {};
    reports.forEach(r => {
      types[r.needType] = (types[r.needType] || 0) + 1;
    });
    return Object.entries(types).map(([name, value]) => ({ name, value }));
  }, [reports]);

  return (
    <div className="space-y-8">
      <header className="flex flex-col md:flex-row md:items-end md:justify-between gap-4">
        <div>
          <h1 className="text-4xl font-bold tracking-tighter italic serif underline decoration-1 underline-offset-8">MISSION CONTROL</h1>
          <p className="text-gray-500 mt-2 font-mono text-xs uppercase tracking-widest">System Status: <span className="text-green-500">OPERATIONAL // DATA SYNCHRONIZED</span></p>
        </div>
        <div className="flex gap-2">
          <div className="p-3 bg-white border border-[#E5E7EB] shadow-sm">
            <p className="text-[10px] font-mono font-bold text-gray-400 uppercase">Latency</p>
            <p className="text-sm font-mono tracking-tighter">14ms</p>
          </div>
          <div className="p-3 bg-white border border-[#E5E7EB] shadow-sm">
            <p className="text-[10px] font-mono font-bold text-gray-400 uppercase">Buffer State</p>
            <p className="text-sm font-mono tracking-tighter">OK</p>
          </div>
        </div>
      </header>

      {/* Verification Manager Panel */}
      <section className="bg-white border-2 border-black p-6 shadow-[8px_8px_0px_black]">
        <div className="flex items-center justify-between mb-6">
          <h2 className="text-xl font-black uppercase italic flex items-center gap-2">
            <ShieldCheck className="w-6 h-6 text-blue-600" /> IDENTITY VERIFICATION QUEUE
          </h2>
          <div className="flex gap-4">
            <span className="bg-red-100 text-red-600 px-3 py-1 text-[10px] font-black uppercase">
              {users.filter(u => u.role === 'organizer' && !u.verified).length} NGOS
            </span>
            <span className="bg-blue-100 text-blue-600 px-3 py-1 text-[10px] font-black uppercase">
              {users.filter(u => u.role === 'volunteer' && !u.verified).length} VOLUNTEERS
            </span>
          </div>
        </div>
        <div className="space-y-4 h-[400px] overflow-y-auto pr-2">
          {users.filter(u => !u.verified && u.role !== 'admin').map((user: any) => (
            <div key={user.userId || user.id} className="p-4 border-2 border-black hover:bg-gray-50 transition-all flex flex-col md:flex-row justify-between items-center gap-4">
              <div className="flex items-center gap-4">
                <div className="w-12 h-12 bg-black text-white flex items-center justify-center font-black text-xl">
                  {user.role === 'organizer' ? (user.organizerData?.orgName?.[0] || 'O') : (user.name?.[0] || 'V')}
                </div>
                <div>
                  <div className="flex items-center gap-2">
                    <h3 className="font-black uppercase tracking-tight">
                      {user.role === 'organizer' ? (user.organizerData?.orgName || 'Unknown NGO') : (user.name || 'Anonymous Volunteer')}
                    </h3>
                    <span className={`text-[8px] font-mono px-2 py-0.5 border border-black uppercase ${user.role === 'organizer' ? 'bg-purple-100' : 'bg-blue-100'}`}>
                      {user.role}
                    </span>
                  </div>
                  <p className="text-[10px] font-mono text-gray-400">EMAIL: {user.email} // PHONE: {user.phone || 'N/A'}</p>
                </div>
              </div>
              
              <div className="flex flex-col items-end gap-2">
                <div className="flex gap-2">
                  <button 
                    onClick={async () => {
                      await updateDoc(doc(db, 'users', user.id || user.userId), { verified: true });
                    }}
                    className="bg-green-500 text-white px-6 py-2 font-black uppercase text-[10px] hover:bg-green-600 transition-all shadow-[4px_4px_0px_rgba(0,0,0,0.2)]"
                  >
                    VALIDATE IDENTITY
                  </button>
                  {user.role === 'volunteer' && user.volunteerData?.idProofData && (
                    <button 
                      onClick={() => {
                        const win = window.open();
                        win?.document.write(`<img src="${user.volunteerData.idProofData}" style="max-width:100%"/>`);
                      }}
                      className="bg-white border-2 border-black text-black px-4 py-2 font-black uppercase text-[10px] hover:bg-gray-100 italic transition-all flex items-center gap-2"
                    >
                      <FileText className="w-3 h-3" /> VIEW PROOF
                    </button>
                  )}
                  {user.role === 'organizer' && (
                    <button className="bg-white border-2 border-black text-black px-4 py-2 font-black uppercase text-[10px] hover:bg-gray-100 italic transition-all">
                      VIEW DOCUMENTS
                    </button>
                  )}
                </div>
                {user.role === 'volunteer' && !user.volunteerData?.idProofData && (
                  <span className="text-[8px] font-mono text-orange-500 uppercase font-black">No Proof Uploaded</span>
                )}
              </div>
            </div>
          ))}
          {users.filter(u => !u.verified && u.role !== 'admin').length === 0 && (
            <div className="py-20 text-center text-gray-400 font-mono text-xs uppercase italic border-2 border-dashed border-gray-100">
              Clear Grid // No Pending Identities
            </div>
          )}
        </div>
      </section>

      {/* KPI Section */}
      <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
        {[
          { label: 'PENDING NEEDS', value: stats.pending, icon: AlertCircle, color: 'text-orange-500' },
          { label: 'COMPLETED ACTIONS', value: stats.completed, icon: CheckCircle2, color: 'text-green-500' },
          { label: 'HIGH PRIORITY', value: stats.highPriority, icon: TrendingUp, color: 'text-red-500' },
          { label: 'ACTIVE VOLUNTEERS', value: stats.totalVolunteers, icon: Users, color: 'text-black' },
        ].map((kpi, i) => (
          <div key={i} className="bg-white border border-[#E5E7EB] p-4 flex flex-col justify-between h-32 hover:border-black transition-colors cursor-default">
            <kpi.icon className={`w-5 h-5 ${kpi.color}`} />
            <div>
              <p className="text-3xl font-bold tracking-tighter leading-none">{kpi.value.toString().padStart(2, '0')}</p>
              <p className="text-[10px] font-mono font-bold text-gray-400 uppercase mt-1">{kpi.label}</p>
            </div>
          </div>
        ))}
      </div>

      <div className="grid md:grid-cols-3 gap-8">
        {/* Map Visualization */}
        <div className="md:col-span-2 space-y-4">
          <div className="flex items-center justify-between">
            <h2 className="text-sm font-mono font-bold uppercase tracking-widest flex items-center gap-2">
              <MapIcon className="w-4 h-4" /> GEOSPATIAL DISTRIBUTION
            </h2>
            <span className="text-[10px] text-gray-400 italic">LIVE FEED: REGION_ASIA_SOUTH</span>
          </div>
          <div className="border border-black bg-white overflow-hidden h-[450px]">
            <MapContainer center={[20, 78]} zoom={5} style={{ height: '100%', width: '100%' }}>
              <TileLayer
                url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png"
                attribution='&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a> contributors'
              />
              {reports.map((report: any) => (
                <CircleMarker 
                  key={report.id}
                  center={[report.location?.lat || 20, report.location?.lng || 78]}
                  radius={8 + (report.severity * 2)}
                  pathOptions={{ 
                    fillColor: report.status === 'completed' ? '#10b981' : report.priorityScore > 70 ? '#ef4444' : '#f59e0b',
                    color: '#000',
                    weight: 1,
                    fillOpacity: 0.6 
                  }}
                >
                  <Popup>
                    <div className="font-sans">
                      <p className="font-bold uppercase text-[10px] text-gray-400 mb-1">{report.needType}</p>
                      <p className="text-sm border-b pb-2 mb-2">{report.description}</p>
                      <p className="text-xs font-mono">PRIORITY: {report.priorityScore?.toFixed(0)}%</p>
                    </div>
                  </Popup>
                </CircleMarker>
              ))}
            </MapContainer>
          </div>
        </div>

        {/* Analytics & Feed */}
        <div className="space-y-8">
          <div className="space-y-4">
            <h2 className="text-sm font-mono font-bold uppercase tracking-widest flex items-center gap-2">
              <LayoutGrid className="w-4 h-4" /> NEED COMPOSITION
            </h2>
            <div className="h-[200px] bg-white border border-[#E5E7EB] p-4">
              <ResponsiveContainer width="100%" height="100%">
                <PieChart>
                  <Pie
                    data={chartData}
                    innerRadius={60}
                    outerRadius={80}
                    paddingAngle={5}
                    dataKey="value"
                  >
                    {chartData.map((entry, index) => (
                      <Cell key={`cell-${index}`} fill={COLORS[index % COLORS.length]} />
                    ))}
                  </Pie>
                  <Tooltip />
                </PieChart>
              </ResponsiveContainer>
            </div>
          </div>

          <div className="space-y-4">
            <h2 className="text-sm font-mono font-bold uppercase tracking-widest flex items-center gap-2">
              <AlertCircle className="w-4 h-4" /> CRITICAL QUEUE
            </h2>
            <div className="data-grid-container h-[200px] overflow-y-auto">
              {reports.filter(r => r.priorityScore > 60 && r.status === 'pending').sort((a,b) => b.priorityScore - a.priorityScore).map((report: any) => (
                <div key={report.id} className="data-row grid grid-cols-[1fr_50px] gap-2 hover:bg-red-50">
                  <div>
                    <p className="text-xs font-bold truncate">{report.description}</p>
                    <p className="text-[10px] font-mono text-gray-400">{report.needType.toUpperCase()}</p>
                  </div>
                  <span className="text-xs font-mono font-bold text-red-600 text-right">{report.priorityScore?.toFixed(0)}</span>
                </div>
              ))}
              {reports.filter(r => r.priorityScore > 60 && r.status === 'pending').length === 0 && (
                <div className="p-8 text-center text-gray-400 italic text-[10px] font-mono uppercase">Queue Empty</div>
              )}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
