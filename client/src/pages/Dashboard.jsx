import { useEffect, useState } from 'react';
import { TrendingUp, TrendingDown, Download, Send, ClipboardList, MoreHorizontal, Users, CheckCircle, AlertCircle, FileText } from 'lucide-react';
import { useNavigate } from 'react-router-dom';
import {
    BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer,
} from 'recharts';
import { getUsers, getUserSignatures, getAudit, getTemplates } from '../api/index';

function getMonthlyDeployments(log) {
    const months = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];
    const now = new Date();
    return Array.from({ length: 6 }, (_, i) => {
        const d = new Date(now.getFullYear(), now.getMonth() - (5 - i), 1);
        const count = log
            .filter(e => {
                if (e.action !== 'bulk-update') return false;
                const ed = new Date(e.timestamp);
                return ed.getFullYear() === d.getFullYear() && ed.getMonth() === d.getMonth();
            })
            .reduce((sum, e) => {
                const m = e.detail.match(/to (\d+) users/);
                return sum + (m ? parseInt(m[1]) : 0);
            }, 0);
        return { month: months[d.getMonth()], deployed: count };
    });
}

function StatBadge({ value, up }) {
    const color = up ? 'text-green-600' : 'text-red-500';
    const Icon = up ? TrendingUp : TrendingDown;
    return (
        <span className={`flex items-center gap-1 text-xs font-medium ${color}`}>
            <Icon size={12} />
            {value}% from last check
        </span>
    );
}

function Card({ children, className = '' }) {
    return (
        <div className={`bg-white rounded-2xl border border-gray-100 shadow-sm ${className}`}>
            {children}
        </div>
    );
}

const CustomTooltip = ({ active, payload, label }) => {
    if (active && payload?.length) {
        return (
            <div className="bg-gray-900 text-white text-xs px-3 py-2 rounded-xl shadow-lg">
                <p className="font-semibold">{label}</p>
                <p className="text-rose-400">{payload[0].value} deployed</p>
            </div>
        );
    }
    return null;
};

export default function Dashboard() {
    const [users, setUsers] = useState([]);
    const [signatures, setSignatures] = useState([]);
    const [log, setLog] = useState([]);
    const [templates, setTemplates] = useState([]);
    const [sigsLoaded, setSigsLoaded] = useState(false);
    const [usersLoaded, setUsersLoaded] = useState(false);
    const navigate = useNavigate();

    useEffect(() => {
        getUsers().then(d => { setUsers(d.users); setUsersLoaded(true); });
        getUserSignatures().then(d => { setSignatures(d.signatures); setSigsLoaded(true); });
        getAudit().then(d => setLog(d.log));
        getTemplates().then(d => setTemplates(d.templates));
    }, []);

    const total = users.length;
    const deployed = signatures.filter(s => s.hasSignature === true).length;
    const missing = signatures.filter(s => s.hasSignature === false).length;
    const coverage = total > 0 && sigsLoaded ? Math.round((deployed / total) * 100) : null;
    const chartData = getMonthlyDeployments(log);
    const today = new Date().toLocaleDateString('en-US', { weekday: 'short', day: 'numeric', month: 'long', year: 'numeric' });

    return (
        <div>
            {/* Page Header */}
            <div className="flex items-start justify-between mb-6">
                <div>
                    <h1 className="text-2xl font-bold text-gray-900">Welcome back, Admin</h1>
                    <p className="text-sm text-gray-400 mt-0.5">Monitor and manage your organization's email signatures.</p>
                </div>
                <div className="flex items-center gap-3">
                    <span className="flex items-center gap-2 text-sm text-gray-500 bg-white border border-gray-200 rounded-xl px-3 py-2">
                        <span className="text-gray-400">📅</span>
                        {today}
                    </span>
                    <button
                        onClick={() => navigate('/audit')}
                        className="flex items-center gap-2 bg-gray-900 text-white text-sm font-medium px-4 py-2 rounded-xl hover:bg-gray-800 transition-colors"
                    >
                        <Download size={14} />
                        Export
                    </button>
                </div>
            </div>

            {/* Top 3 Stat Cards */}
            <div className="grid grid-cols-3 gap-5 mb-5">
                {/* Big Card — Org Overview */}
                <Card className="p-5">
                    <div className="flex items-center justify-between mb-3">
                        <div className="flex items-center gap-2 text-sm text-gray-500 font-medium">
                            <Users size={15} className="text-rose-600" />
                            Org Overview
                        </div>
                        <button className="text-gray-300 hover:text-gray-500"><MoreHorizontal size={16} /></button>
                    </div>
                    <div className="mb-1">
                        {usersLoaded ? (
                            <p className="text-4xl font-bold text-gray-900">{total} <span className="text-lg font-normal text-gray-400">users</span></p>
                        ) : (
                            <div className="h-10 w-32 bg-gray-100 rounded-lg animate-pulse" />
                        )}
                    </div>
                    {sigsLoaded && coverage !== null && (
                        <StatBadge value={coverage} up={coverage >= 70} />
                    )}
                    <div className="flex gap-3 mt-4">
                        <button
                            onClick={() => navigate('/bulk-deploy')}
                            className="flex-1 flex items-center justify-center gap-2 bg-gradient-to-r from-rose-500 to-pink-600 hover:from-rose-600 hover:to-pink-700 text-white text-sm font-medium py-2 rounded-xl transition-colors shadow-sm"
                        >
                            <Send size={13} />
                            Deploy All
                        </button>
                        <button
                            onClick={() => navigate('/audit')}
                            className="flex-1 flex items-center justify-center gap-2 bg-gray-900 text-white text-sm font-medium py-2 rounded-xl hover:bg-gray-800 transition-colors"
                        >
                            <ClipboardList size={13} />
                            View Audit
                        </button>
                    </div>
                </Card>

                {/* Deployed */}
                <Card className="p-5">
                    <div className="flex items-center justify-between mb-3">
                        <div className="flex items-center gap-2 text-sm text-gray-500 font-medium">
                            <CheckCircle size={15} className="text-rose-600" />
                            Signatures Deployed
                        </div>
                        <button className="text-gray-300 hover:text-gray-500"><MoreHorizontal size={16} /></button>
                    </div>
                    {sigsLoaded ? (
                        <p className="text-4xl font-bold text-gray-900 mb-1">{deployed}</p>
                    ) : (
                        <div className="h-10 w-20 bg-gray-100 rounded-lg animate-pulse mb-1" />
                    )}
                    {sigsLoaded && <StatBadge value={total > 0 ? Math.round((deployed / total) * 100) : 0} up={true} />}
                    {sigsLoaded && total > 0 && (
                        <div className="mt-4">
                            <div className="flex justify-between text-xs text-gray-400 mb-1">
                                <span>Coverage</span>
                                <span>{Math.round((deployed / total) * 100)}%</span>
                            </div>
                            <div className="h-2 bg-gray-100 rounded-full overflow-hidden">
                                <div
                                    className="h-full bg-gradient-to-r from-rose-500 to-pink-500 rounded-full transition-all duration-700"
                                    style={{ width: `${Math.round((deployed / total) * 100)}%` }}
                                />
                            </div>
                        </div>
                    )}
                </Card>

                {/* Missing */}
                <Card className="p-5">
                    <div className="flex items-center justify-between mb-3">
                        <div className="flex items-center gap-2 text-sm text-gray-500 font-medium">
                            <AlertCircle size={15} className="text-red-500" />
                            Missing Signatures
                        </div>
                        <button className="text-gray-300 hover:text-gray-500"><MoreHorizontal size={16} /></button>
                    </div>
                    {sigsLoaded ? (
                        <p className="text-4xl font-bold text-gray-900 mb-1">{missing}</p>
                    ) : (
                        <div className="h-10 w-20 bg-gray-100 rounded-lg animate-pulse mb-1" />
                    )}
                    {sigsLoaded && <StatBadge value={total > 0 ? Math.round((missing / total) * 100) : 0} up={false} />}
                    {sigsLoaded && missing > 0 && (
                        <button
                            onClick={() => navigate('/bulk-deploy')}
                            className="mt-4 w-full flex items-center justify-center gap-2 text-xs font-medium text-red-500 bg-red-50 py-2 rounded-xl hover:bg-red-100 transition-colors"
                        >
                            <Send size={11} />
                            Fix {missing} users
                        </button>
                    )}
                </Card>
            </div>

            {/* Bottom Grid */}
            <div className="grid grid-cols-5 gap-5 items-stretch">
                {/* Left Column */}
                <div className="col-span-2 flex flex-col gap-5 h-full">
                    {/* Templates */}
                    <Card className="p-5">
                        <div className="flex items-center justify-between mb-4">
                            <h2 className="text-sm font-semibold text-gray-700 flex items-center gap-2">
                                <FileText size={15} className="text-rose-600" />
                                My Templates
                            </h2>
                            <button
                                onClick={() => navigate('/templates')}
                                className="text-xs text-rose-600 font-medium hover:underline flex items-center gap-1"
                            >
                                + Add New
                            </button>
                        </div>
                        {templates.length === 0 ? (
                            <p className="text-sm text-gray-400 text-center py-4">No templates yet.</p>
                        ) : (
                            <div className="flex flex-col gap-2">
                                {templates.slice(0, 4).map(t => (
                                    <div key={t.id} className="flex items-center justify-between py-2 border-b border-gray-50 last:border-0">
                                        <div className="flex items-center gap-3">
                                            <div className="w-8 h-8 bg-rose-50 rounded-lg flex items-center justify-center">
                                                <FileText size={14} className="text-rose-600" />
                                            </div>
                                            <div>
                                                <p className="text-sm font-medium text-gray-700">{t.name}</p>
                                                <p className="text-xs text-gray-400">{new Date(t.createdAt).toLocaleDateString()}</p>
                                            </div>
                                        </div>
                                        <button className="text-gray-300 hover:text-gray-500"><MoreHorizontal size={14} /></button>
                                    </div>
                                ))}
                            </div>
                        )}
                    </Card>

                    {/* Recent Users */}
                    <Card className="p-5 flex-1">
                        <div className="flex items-center justify-between mb-4">
                            <h2 className="text-sm font-semibold text-gray-700 flex items-center gap-2">
                                <Users size={15} className="text-rose-600" />
                                Recent Users
                            </h2>
                            <button onClick={() => navigate('/users')} className="text-xs text-rose-600 font-medium hover:underline">
                                View all
                            </button>
                        </div>
                        {!usersLoaded ? (
                            <div className="space-y-3">
                                {[1, 2, 3].map(i => (
                                    <div key={i} className="flex items-center gap-3">
                                        <div className="w-8 h-8 bg-gray-100 rounded-full animate-pulse" />
                                        <div className="flex-1 space-y-1">
                                            <div className="h-3 w-24 bg-gray-100 rounded animate-pulse" />
                                            <div className="h-2 w-32 bg-gray-100 rounded animate-pulse" />
                                        </div>
                                    </div>
                                ))}
                            </div>
                        ) : (
                            <div className="flex flex-col gap-2">
                                {users.slice(0, 4).map(u => {
                                    const sig = signatures.find(s => s.email === u.email);
                                    return (
                                        <div key={u.email} className="flex items-center justify-between py-1.5">
                                            <div className="flex items-center gap-3">
                                                <div className="w-8 h-8 rounded-full bg-gradient-to-br from-violet-500 to-indigo-600 flex items-center justify-center text-white text-xs font-bold shrink-0">
                                                    {u.name?.charAt(0) || '?'}
                                                </div>
                                                <div>
                                                    <p className="text-sm font-medium text-gray-700 leading-tight">{u.name}</p>
                                                    <p className="text-xs text-gray-400">{u.department}</p>
                                                </div>
                                            </div>
                                            {sigsLoaded && sig && (
                                                <span className={`text-xs px-2 py-0.5 rounded-full font-medium ${
                                                    sig.hasSignature
                                                        ? 'bg-green-50 text-green-700'
                                                        : 'bg-red-50 text-red-600'
                                                }`}>
                                                    {sig.hasSignature ? 'Active' : 'Missing'}
                                                </span>
                                            )}
                                        </div>
                                    );
                                })}
                            </div>
                        )}
                    </Card>
                </div>

                {/* Right Column */}
                <div className="col-span-3 flex flex-col gap-5 h-full">
                    {/* Overview Chart */}
                    <Card className="p-5">
                        <div className="flex items-center justify-between mb-4">
                            <h2 className="text-sm font-semibold text-gray-700">Deployment Overview</h2>
                            <div className="flex items-center gap-3">
                                <div className="flex items-center gap-1.5 text-xs text-gray-400">
                                    <span className="w-2.5 h-2.5 rounded-sm bg-rose-500 inline-block" />
                                    Deployed
                                </div>
                                <button className="text-xs font-medium bg-gray-900 text-white px-2.5 py-1 rounded-lg hover:bg-gray-800 transition-colors">
                                    This Year
                                </button>
                                <button className="text-gray-300 hover:text-gray-500"><MoreHorizontal size={14} /></button>
                            </div>
                        </div>
                        <ResponsiveContainer width="100%" height={200}>
                            <BarChart data={chartData} barSize={28} margin={{ top: 5, right: 5, left: -20, bottom: 0 }}>
                                <defs>
                                    <linearGradient id="barGrad" x1="0" y1="0" x2="0" y2="1">
                                        <stop offset="0%" stopColor="#e11d48" />
                                        <stop offset="100%" stopColor="#be185d" />
                                    </linearGradient>
                                </defs>
                                <CartesianGrid strokeDasharray="3 3" stroke="#f3f4f6" vertical={false} />
                                <XAxis dataKey="month" tick={{ fontSize: 11, fill: '#9ca3af' }} axisLine={false} tickLine={false} />
                                <YAxis tick={{ fontSize: 11, fill: '#9ca3af' }} axisLine={false} tickLine={false} allowDecimals={false} />
                                <Tooltip content={<CustomTooltip />} cursor={{ fill: '#f9fafb', radius: 8 }} />
                                <Bar dataKey="deployed" fill="url(#barGrad)" radius={[6, 6, 0, 0]} />
                            </BarChart>
                        </ResponsiveContainer>
                    </Card>

                    {/* Recent Activity */}
                    <Card className="p-5 flex-1">
                        <div className="flex items-center justify-between mb-4">
                            <h2 className="text-sm font-semibold text-gray-700">Recent Activity</h2>
                            <button className="text-xs font-medium bg-gray-900 text-white px-2.5 py-1 rounded-lg hover:bg-gray-800 transition-colors flex items-center gap-1">
                                Filter
                            </button>
                        </div>
                        {log.length === 0 ? (
                            <p className="text-sm text-gray-400 text-center py-6">No activity yet. Deploy your first signature!</p>
                        ) : (
                            <table className="w-full text-sm">
                                <thead>
                                    <tr className="border-b border-gray-100">
                                        <th className="text-left text-xs text-gray-400 font-medium pb-3">Activity</th>
                                        <th className="text-left text-xs text-gray-400 font-medium pb-3">Date</th>
                                        <th className="text-left text-xs text-gray-400 font-medium pb-3">Detail</th>
                                        <th className="text-left text-xs text-gray-400 font-medium pb-3">Status</th>
                                    </tr>
                                </thead>
                                <tbody>
                                    {log.slice(0, 5).map(entry => (
                                        <tr key={entry.id} className="border-b border-gray-50 last:border-0">
                                            <td className="py-3 pr-4">
                                                <div className="flex items-center gap-2.5">
                                                    <div className="w-7 h-7 rounded-lg bg-rose-50 flex items-center justify-center shrink-0">
                                                        <Send size={12} className="text-rose-600" />
                                                    </div>
                                                    <span className="font-medium text-gray-700 capitalize">{entry.action.replace(/-/g, ' ')}</span>
                                                </div>
                                            </td>
                                            <td className="py-3 pr-4 text-xs text-gray-400 whitespace-nowrap">
                                                {new Date(entry.timestamp).toLocaleDateString('en-US', { weekday: 'short', day: 'numeric', month: 'short', year: 'numeric' })}
                                            </td>
                                            <td className="py-3 pr-4 text-xs text-gray-500 max-w-[160px] truncate">
                                                {entry.detail}
                                            </td>
                                            <td className="py-3">
                                                <span className={`inline-flex items-center gap-1 text-xs font-medium px-2.5 py-1 rounded-full ${
                                                    entry.status === 'success' ? 'bg-green-50 text-green-700' :
                                                    entry.status === 'partial' ? 'bg-yellow-50 text-yellow-700' :
                                                    'bg-red-50 text-red-600'
                                                }`}>
                                                    <span className={`w-1.5 h-1.5 rounded-full ${
                                                        entry.status === 'success' ? 'bg-green-500' :
                                                        entry.status === 'partial' ? 'bg-yellow-400' : 'bg-red-400'
                                                    }`} />
                                                    {entry.status.charAt(0).toUpperCase() + entry.status.slice(1)}
                                                </span>
                                            </td>
                                        </tr>
                                    ))}
                                </tbody>
                            </table>
                        )}
                    </Card>
                </div>
            </div>
        </div>
    );
}
