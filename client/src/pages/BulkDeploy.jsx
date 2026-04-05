import { useEffect, useState } from 'react';
import { useLocation } from 'react-router-dom';
import { Send, CheckCircle, XCircle, Users, FileText, AlertCircle } from 'lucide-react';
import { getUsers, getTemplates, bulkUpdate } from '../api/index';
import SignaturePreview from '../components/SignaturePreview';

function Card({ children, className = '' }) {
    return <div className={`bg-white rounded-2xl border border-gray-100 shadow-sm ${className}`}>{children}</div>;
}

export default function BulkDeploy() {
    const location = useLocation();
    const [users, setUsers] = useState([]);
    const [templates, setTemplates] = useState([]);
    const [selectedTemplate, setSelectedTemplate] = useState(location.state?.template || null);
    const [selectedEmails, setSelectedEmails] = useState(new Set());
    const [results, setResults] = useState([]);
    const [isDeploying, setIsDeploying] = useState(false);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState('');

    useEffect(() => {
        Promise.all([getUsers(), getTemplates()])
            .then(([ud, td]) => { setUsers(ud.users); setTemplates(td.templates); })
            .catch(err => setError(err.message))
            .finally(() => setLoading(false));
    }, []);

    function toggleEmail(email) {
        setSelectedEmails(prev => {
            const next = new Set(prev);
            next.has(email) ? next.delete(email) : next.add(email);
            return next;
        });
    }

    function toggleAll() {
        setSelectedEmails(selectedEmails.size === users.length ? new Set() : new Set(users.map(u => u.email)));
    }

    async function handleDeploy() {
        if (!selectedTemplate || selectedEmails.size === 0) return;
        setIsDeploying(true);
        setResults([]);
        try {
            const usersData = users.filter(u => selectedEmails.has(u.email)).map(u => ({
                email: u.email, name: u.name, department: u.department,
                title: u.title, phone: u.phone, photoUrl: u.photoUrl,
            }));
            const data = await bulkUpdate(selectedTemplate.html, [...selectedEmails], usersData);
            setResults(data.results);
        } catch (err) {
            setError(err.message);
        } finally {
            setIsDeploying(false);
        }
    }

    const succeeded = results.filter(r => r.success).length;
    const failed = results.filter(r => !r.success).length;

    if (loading) {
        return (
            <div className="flex items-center justify-center py-24">
                <div className="text-center">
                    <div className="w-10 h-10 border-2 border-rose-600 border-t-transparent rounded-full animate-spin mx-auto mb-3" />
                    <p className="text-sm text-gray-400">Loading...</p>
                </div>
            </div>
        );
    }

    return (
        <div>
            <div className="mb-6">
                <h1 className="text-2xl font-bold text-gray-900">Bulk Deploy</h1>
                <p className="text-sm text-gray-400 mt-0.5">Push a signature template to multiple users at once.</p>
            </div>

            {error && (
                <div className="flex items-center gap-2 bg-red-50 border border-red-100 text-red-600 text-sm rounded-xl px-4 py-3 mb-4">
                    <AlertCircle size={15} />{error}
                </div>
            )}

            <div className="grid grid-cols-2 gap-5 mb-5">
                {/* Template Picker */}
                <Card className="p-5">
                    <h2 className="text-sm font-semibold text-gray-700 flex items-center gap-2 mb-4">
                        <FileText size={15} className="text-rose-600" />
                        1. Select Template
                    </h2>
                    {templates.length === 0 ? (
                        <p className="text-sm text-gray-400 py-4">No templates yet. Create one first.</p>
                    ) : (
                        <div className="flex flex-col gap-1.5">
                            {templates.map(t => (
                                <button
                                    key={t.id}
                                    onClick={() => setSelectedTemplate(t)}
                                    className={`flex items-center gap-3 px-3 py-2.5 rounded-xl text-sm font-medium transition-all text-left ${
                                        selectedTemplate?.id === t.id
                                            ? 'bg-gradient-to-r from-rose-500 to-pink-600 text-white'
                                            : 'bg-gray-50 text-gray-600 hover:bg-gray-100'
                                    }`}
                                >
                                    <FileText size={14} />
                                    {t.name}
                                </button>
                            ))}
                        </div>
                    )}
                    {selectedTemplate && (
                        <div className="mt-4 pt-4 border-t border-gray-100">
                            <p className="text-xs text-gray-400 mb-2">Preview</p>
                            <SignaturePreview html={selectedTemplate.html} height="240px" scale={0.55} />
                        </div>
                    )}
                </Card>

                {/* User Picker */}
                <Card className="p-5">
                    <div className="flex items-center justify-between mb-4">
                        <h2 className="text-sm font-semibold text-gray-700 flex items-center gap-2">
                            <Users size={15} className="text-rose-600" />
                            2. Select Users
                        </h2>
                        <button onClick={toggleAll} className="text-xs text-rose-600 font-medium hover:underline">
                            {selectedEmails.size === users.length ? 'Deselect All' : 'Select All'}
                        </button>
                    </div>
                    <div className="max-h-72 overflow-y-auto flex flex-col gap-1 pr-1">
                        {users.map(u => (
                            <label key={u.email} className="flex items-center gap-3 px-3 py-2 rounded-xl hover:bg-gray-50 cursor-pointer transition-colors">
                                <input
                                    type="checkbox"
                                    className="w-4 h-4 rounded border-gray-300 text-rose-600 focus:ring-rose-500"
                                    checked={selectedEmails.has(u.email)}
                                    onChange={() => toggleEmail(u.email)}
                                />
                                <div className="w-7 h-7 rounded-full bg-gradient-to-br from-violet-400 to-indigo-600 flex items-center justify-center text-white text-xs font-bold shrink-0">
                                    {u.name?.charAt(0) || '?'}
                                </div>
                                <div className="flex-1 min-w-0">
                                    <p className="text-sm font-medium text-gray-700 truncate">{u.name}</p>
                                    <p className="text-xs text-gray-400 truncate">{u.email}</p>
                                </div>
                            </label>
                        ))}
                    </div>
                    <div className="mt-3 pt-3 border-t border-gray-100 text-xs text-gray-400">
                        {selectedEmails.size} of {users.length} selected
                    </div>
                </Card>
            </div>

            {/* Deploy Button */}
            <div className="flex items-center gap-4 mb-5">
                <button
                    onClick={handleDeploy}
                    disabled={!selectedTemplate || selectedEmails.size === 0 || isDeploying}
                    className="flex items-center gap-2.5 text-sm font-semibold text-white bg-gradient-to-r from-rose-500 to-pink-600 hover:from-rose-600 hover:to-pink-700 disabled:opacity-50 disabled:cursor-not-allowed px-6 py-3 rounded-xl transition-colors shadow-sm"
                >
                    {isDeploying ? (
                        <><span className="w-4 h-4 border-2 border-white/30 border-t-white rounded-full animate-spin" />Deploying...</>
                    ) : (
                        <><Send size={15} />Deploy to {selectedEmails.size} user{selectedEmails.size !== 1 ? 's' : ''}</>
                    )}
                </button>
                {results.length > 0 && (
                    <div className="flex items-center gap-3 text-sm">
                        <span className="flex items-center gap-1.5 text-green-700 bg-green-50 px-3 py-1.5 rounded-full font-medium">
                            <CheckCircle size={14} />{succeeded} succeeded
                        </span>
                        {failed > 0 && (
                            <span className="flex items-center gap-1.5 text-red-600 bg-red-50 px-3 py-1.5 rounded-full font-medium">
                                <XCircle size={14} />{failed} failed
                            </span>
                        )}
                    </div>
                )}
            </div>

            {/* Results */}
            {results.length > 0 && (
                <Card className="p-5">
                    <h3 className="text-sm font-semibold text-gray-700 mb-3">Deployment Results</h3>
                    <div className="flex flex-col gap-1.5 max-h-72 overflow-y-auto">
                        {results.map(r => (
                            <div key={r.email} className={`flex items-center gap-3 px-4 py-2.5 rounded-xl text-sm ${r.success ? 'bg-green-50' : 'bg-red-50'}`}>
                                {r.success ? <CheckCircle size={15} className="text-green-600 shrink-0" /> : <XCircle size={15} className="text-red-500 shrink-0" />}
                                <span className={`flex-1 font-medium ${r.success ? 'text-green-800' : 'text-red-700'}`}>{r.email}</span>
                                {r.error && <span className="text-xs text-red-500">{r.error}</span>}
                            </div>
                        ))}
                    </div>
                </Card>
            )}
        </div>
    );
}
