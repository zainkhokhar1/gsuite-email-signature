import { useEffect, useState, useCallback } from 'react';
import { Send, FileText, Trash2, RefreshCw, ClipboardList } from 'lucide-react';
import { getAudit } from '../api/index';

function Card({ children, className = '' }) {
    return <div className={`bg-white rounded-2xl border border-gray-100 shadow-sm ${className}`}>{children}</div>;
}

const ACTION_ICONS = {
    'bulk-update': Send,
    'update-signature': Send,
    'create-template': FileText,
    'delete-template': Trash2,
};

export default function Audit() {
    const [log, setLog] = useState([]);
    const [loading, setLoading] = useState(true);
    const [refreshing, setRefreshing] = useState(false);

    const load = useCallback((isRefresh = false) => {
        if (isRefresh) setRefreshing(true);
        getAudit()
            .then(d => setLog(d.log))
            .finally(() => { setLoading(false); setRefreshing(false); });
    }, []);

    useEffect(() => {
        load();
        const interval = setInterval(() => load(false), 30000);
        return () => clearInterval(interval);
    }, [load]);

    return (
        <div>
            <div className="flex items-center justify-between mb-6">
                <div>
                    <h1 className="text-2xl font-bold text-gray-900">Audit Log</h1>
                    <p className="text-sm text-gray-400 mt-0.5">Track all signature deployments and changes.</p>
                </div>
                <button
                    onClick={() => load(true)}
                    disabled={refreshing}
                    className="flex items-center gap-2 text-sm font-medium text-gray-600 bg-white border border-gray-200 hover:bg-gray-50 px-4 py-2 rounded-xl transition-colors"
                >
                    <RefreshCw size={14} className={refreshing ? 'animate-spin' : ''} />
                    Refresh
                </button>
            </div>

            <Card>
                {loading ? (
                    <div className="p-6 space-y-4">
                        {[1, 2, 3, 4].map(i => (
                            <div key={i} className="flex items-center gap-4">
                                <div className="w-8 h-8 bg-gray-100 rounded-lg animate-pulse" />
                                <div className="flex-1 space-y-2">
                                    <div className="h-3 w-40 bg-gray-100 rounded animate-pulse" />
                                    <div className="h-2 w-64 bg-gray-100 rounded animate-pulse" />
                                </div>
                                <div className="h-6 w-16 bg-gray-100 rounded-full animate-pulse" />
                            </div>
                        ))}
                    </div>
                ) : log.length === 0 ? (
                    <div className="text-center py-20">
                        <ClipboardList size={40} className="text-gray-200 mx-auto mb-3" />
                        <p className="text-gray-400 font-medium">No activity yet</p>
                        <p className="text-sm text-gray-300 mt-1">Actions will appear here after you deploy signatures.</p>
                    </div>
                ) : (
                    <div className="overflow-x-auto">
                        <table className="w-full text-sm">
                            <thead>
                                <tr className="border-b border-gray-100">
                                    <th className="text-left text-xs text-gray-400 font-medium px-5 py-3">Activity</th>
                                    <th className="text-left text-xs text-gray-400 font-medium px-4 py-3">Date & Time</th>
                                    <th className="text-left text-xs text-gray-400 font-medium px-4 py-3">Detail</th>
                                    <th className="text-left text-xs text-gray-400 font-medium px-4 py-3">Status</th>
                                </tr>
                            </thead>
                            <tbody>
                                {log.map(entry => {
                                    const Icon = ACTION_ICONS[entry.action] || ClipboardList;
                                    return (
                                        <tr key={entry.id} className="border-b border-gray-50 last:border-0 hover:bg-gray-50/50 transition-colors">
                                            <td className="px-5 py-3">
                                                <div className="flex items-center gap-3">
                                                    <div className="w-8 h-8 bg-green-50 rounded-lg flex items-center justify-center shrink-0">
                                                        <Icon size={14} className="text-green-600" />
                                                    </div>
                                                    <span className="font-medium text-gray-700 capitalize">{entry.action.replace(/-/g, ' ')}</span>
                                                </div>
                                            </td>
                                            <td className="px-4 py-3 text-xs text-gray-400 whitespace-nowrap">
                                                {new Date(entry.timestamp).toLocaleString('en-US', { weekday: 'short', day: 'numeric', month: 'short', year: 'numeric', hour: '2-digit', minute: '2-digit' })}
                                            </td>
                                            <td className="px-4 py-3 text-xs text-gray-500 max-w-xs truncate">{entry.detail}</td>
                                            <td className="px-4 py-3">
                                                <span className={`inline-flex items-center gap-1.5 text-xs font-medium px-2.5 py-1 rounded-full ${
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
                                    );
                                })}
                            </tbody>
                        </table>
                    </div>
                )}
            </Card>
        </div>
    );
}
