import { useEffect, useState, useRef } from 'react';
import { Search, Eye, Edit2, CheckCircle, AlertCircle, X, Save, ImagePlus, Loader2, FileText, Mail, Building2 } from 'lucide-react';
import { getUsers, getUserSignatures, getSignature, updateSignature, uploadImage, getTemplates } from '../api/index';
import SignaturePreview from '../components/SignaturePreview';
import SlideOver from '../components/SlideOver';

function substituteVars(html, user) {
    const photo = user.photoUrl
        ? `<img src="${user.photoUrl}" width="60" height="60" style="border-radius:50%;object-fit:cover;display:block;" />`
        : '';
    return html
        .replace(/\{\{name\}\}/g, user.name || '')
        .replace(/\{\{email\}\}/g, user.email || '')
        .replace(/\{\{department\}\}/g, user.department || '')
        .replace(/\{\{title\}\}/g, user.title || '')
        .replace(/\{\{phone\}\}/g, user.phone || '')
        .replace(/\{\{photo\}\}/g, photo);
}

function Card({ children, className = '' }) {
    return <div className={`bg-white rounded-2xl border border-gray-100 shadow-sm ${className}`}>{children}</div>;
}

export default function Users() {
    const [users, setUsers] = useState([]);
    const [signatures, setSignatures] = useState([]);
    const [usersLoading, setUsersLoading] = useState(true);
    const [search, setSearch] = useState('');
    const [error, setError] = useState('');

    // Preview modal
    const [previewOpen, setPreviewOpen] = useState(false);
    const [previewData, setPreviewData] = useState(null);
    const [previewLoading, setPreviewLoading] = useState(false);

    // Edit modal
    const [editOpen, setEditOpen] = useState(false);
    const [editUser, setEditUser] = useState(null);
    const [editHtml, setEditHtml] = useState('');
    const [editLoading, setEditLoading] = useState(false);
    const [saving, setSaving] = useState(false);
    const [saveSuccess, setSaveSuccess] = useState(false);
    const [editError, setEditError] = useState('');
    const [uploading, setUploading] = useState(false);
    const fileInputRef = useRef(null);

    // Templates for picker
    const [templates, setTemplates] = useState([]);
    const [replaceConfirm, setReplaceConfirm] = useState(null); // filled HTML pending confirmation

    useEffect(() => {
        getUsers()
            .then(d => { setUsers(d.users); setUsersLoading(false); })
            .catch(err => setError(err.message));
        getUserSignatures()
            .then(d => setSignatures(d.signatures))
            .catch(() => {});
        getTemplates()
            .then(d => setTemplates(d.templates || []))
            .catch(() => {});
    }, []);

    const filtered = users.filter(u =>
        u.name.toLowerCase().includes(search.toLowerCase()) ||
        u.email.toLowerCase().includes(search.toLowerCase()) ||
        u.department.toLowerCase().includes(search.toLowerCase())
    );

    async function openPreview(email) {
        setPreviewOpen(true);
        setPreviewLoading(true);
        setPreviewData(null);
        try {
            const data = await getSignature(email);
            setPreviewData(data);
        } catch (err) {
            setPreviewData({ email, signature: '', error: err.message });
        } finally {
            setPreviewLoading(false);
        }
    }

    const GMAIL_LIMIT = 10000;

    async function handleImageUpload(e) {
        const file = e.target.files?.[0];
        if (!file) return;
        setUploading(true);
        setEditError('');
        try {
            const { url } = await uploadImage(file);
            setEditHtml(h => h + `\n<img src="${url}" alt="image" width="120" style="display:block;" />`);
        } catch (err) {
            setEditError(`Image upload failed: ${err.message}`);
        } finally {
            setUploading(false);
            e.target.value = '';
        }
    }

    async function openEdit(user) {
        setEditUser(user);
        setEditOpen(true);
        setEditLoading(true);
        setEditError('');
        setSaveSuccess(false);
        try {
            const data = await getSignature(user.email);
            setEditHtml(data.signature || '');
        } catch (err) {
            setEditHtml('');
            setEditError(`Could not load current signature: ${err.message}`);
        } finally {
            setEditLoading(false);
        }
    }

    async function handleSave() {
        if (!editUser) return;
        if (editHtml.length > GMAIL_LIMIT) {
            setEditError(`Signature is ${editHtml.length.toLocaleString()} characters. Gmail's limit is ${GMAIL_LIMIT.toLocaleString()}. Please shorten it.`);
            return;
        }
        setSaving(true);
        setEditError('');
        try {
            await updateSignature(editUser.email, editHtml);
            setSaveSuccess(true);
            setSignatures(prev => prev.map(s =>
                s.email === editUser.email ? { ...s, hasSignature: !!editHtml } : s
            ));
            setTimeout(() => setEditOpen(false), 800);
        } catch (err) {
            setEditError(err.message);
        } finally {
            setSaving(false);
        }
    }

    function getSigStatus(email) {
        const sig = signatures.find(s => s.email === email);
        if (!sig) return null;
        return sig.hasSignature;
    }

    return (
        <div>
            {/* Header */}
            <div className="flex items-center justify-between mb-6">
                <div>
                    <h1 className="text-2xl font-bold text-gray-900">Users</h1>
                    <p className="text-sm text-gray-400 mt-0.5">Manage email signatures for all org members.</p>
                </div>
                <div className="flex items-center gap-2 bg-white border border-gray-200 rounded-xl px-3 py-2 w-64">
                    <Search size={14} className="text-gray-400 shrink-0" />
                    <input
                        type="text"
                        placeholder="Search users..."
                        className="bg-transparent text-sm text-gray-600 placeholder-gray-400 outline-none flex-1"
                        value={search}
                        onChange={e => setSearch(e.target.value)}
                    />
                </div>
            </div>

            {error && (
                <div className="flex items-center gap-2 bg-red-50 border border-red-100 text-red-600 text-sm rounded-xl px-4 py-3 mb-4">
                    <AlertCircle size={15} />
                    {error}
                </div>
            )}

            <Card>
                {usersLoading ? (
                    <div className="p-6 space-y-4">
                        {[1, 2, 3, 4, 5].map(i => (
                            <div key={i} className="flex items-center gap-4">
                                <div className="w-9 h-9 bg-gray-100 rounded-full animate-pulse" />
                                <div className="flex-1 space-y-2">
                                    <div className="h-3 w-32 bg-gray-100 rounded animate-pulse" />
                                    <div className="h-2 w-48 bg-gray-100 rounded animate-pulse" />
                                </div>
                                <div className="h-6 w-20 bg-gray-100 rounded-full animate-pulse" />
                            </div>
                        ))}
                    </div>
                ) : (
                    <div className="overflow-x-auto">
                        <table className="w-full text-sm">
                            <thead>
                                <tr className="border-b border-gray-100">
                                    <th className="text-left text-xs text-gray-400 font-medium px-5 py-3">User</th>
                                    <th className="text-left text-xs text-gray-400 font-medium px-4 py-3">Department</th>
                                    <th className="text-left text-xs text-gray-400 font-medium px-4 py-3">Role</th>
                                    <th className="text-left text-xs text-gray-400 font-medium px-4 py-3">Signature</th>
                                    <th className="text-left text-xs text-gray-400 font-medium px-4 py-3">Actions</th>
                                </tr>
                            </thead>
                            <tbody>
                                {filtered.map(user => {
                                    const hasSig = getSigStatus(user.email);
                                    return (
                                        <tr key={user.email} className="border-b border-gray-50 last:border-0 hover:bg-gray-50/50 transition-colors">
                                            <td className="px-5 py-3">
                                                <div className="flex items-center gap-3">
                                                    <div className="w-9 h-9 rounded-full bg-gradient-to-br from-violet-400 to-indigo-600 flex items-center justify-center text-white text-xs font-bold shrink-0">
                                                        {user.name?.charAt(0) || '?'}
                                                    </div>
                                                    <div>
                                                        <p className="font-medium text-gray-800">{user.name}</p>
                                                        <p className="text-xs text-gray-400">{user.email}</p>
                                                    </div>
                                                </div>
                                            </td>
                                            <td className="px-4 py-3 text-gray-500">{user.department}</td>
                                            <td className="px-4 py-3">
                                                {user.isAdmin ? (
                                                    <span className="text-xs font-medium px-2 py-0.5 bg-purple-50 text-purple-700 rounded-full">Admin</span>
                                                ) : (
                                                    <span className="text-xs font-medium px-2 py-0.5 bg-gray-100 text-gray-500 rounded-full">Member</span>
                                                )}
                                            </td>
                                            <td className="px-4 py-3">
                                                {hasSig === true && (
                                                    <span className="inline-flex items-center gap-1 text-xs font-medium px-2.5 py-1 rounded-full bg-green-50 text-green-700">
                                                        <span className="w-1.5 h-1.5 bg-green-500 rounded-full" /> Active
                                                    </span>
                                                )}
                                                {hasSig === false && (
                                                    <span className="inline-flex items-center gap-1 text-xs font-medium px-2.5 py-1 rounded-full bg-red-50 text-red-600">
                                                        <span className="w-1.5 h-1.5 bg-red-400 rounded-full" /> Missing
                                                    </span>
                                                )}
                                                {hasSig === null && (
                                                    <span className="inline-flex items-center gap-1 text-xs font-medium px-2.5 py-1 rounded-full bg-gray-100 text-gray-400">
                                                        <span className="w-1.5 h-1.5 bg-gray-300 rounded-full" /> Unknown
                                                    </span>
                                                )}
                                            </td>
                                            <td className="px-4 py-3">
                                                <div className="flex items-center gap-2">
                                                    <button
                                                        onClick={() => openPreview(user.email)}
                                                        className="flex items-center gap-1.5 text-xs font-medium text-gray-500 bg-gray-100 hover:bg-gray-200 px-3 py-1.5 rounded-lg transition-colors"
                                                    >
                                                        <Eye size={12} />
                                                        Preview
                                                    </button>
                                                    <button
                                                        onClick={() => openEdit(user)}
                                                        className="flex items-center gap-1.5 text-xs font-medium text-white bg-gradient-to-r from-rose-500 to-pink-600 hover:from-rose-600 hover:to-pink-700 px-3 py-1.5 rounded-lg transition-colors"
                                                    >
                                                        <Edit2 size={12} />
                                                        Edit
                                                    </button>
                                                </div>
                                            </td>
                                        </tr>
                                    );
                                })}
                            </tbody>
                        </table>
                    </div>
                )}
            </Card>

            {/* Preview Modal */}
            {previewOpen && (
                <div className="fixed inset-0 bg-black/40 backdrop-blur-sm flex items-center justify-center z-50 p-4">
                    <div className="bg-white rounded-2xl shadow-2xl w-full max-w-xl">
                        <div className="flex items-center justify-between p-5 border-b border-gray-100">
                            <div>
                                <h3 className="font-semibold text-gray-900">Signature Preview</h3>
                                {previewData && <p className="text-xs text-gray-400 mt-0.5">{previewData.email}</p>}
                            </div>
                            <button onClick={() => setPreviewOpen(false)} className="w-8 h-8 flex items-center justify-center rounded-xl bg-gray-100 hover:bg-gray-200 text-gray-500 transition-colors">
                                <X size={15} />
                            </button>
                        </div>
                        <div className="p-5">
                            {previewLoading ? (
                                <div className="flex justify-center py-10"><span className="loading loading-spinner text-rose-600" /></div>
                            ) : previewData?.error ? (
                                <div className="flex items-center gap-2 bg-red-50 text-red-600 text-sm rounded-xl p-4">
                                    <AlertCircle size={15} />{previewData.error}
                                </div>
                            ) : (
                                <SignaturePreview html={previewData?.signature} height="200px" />
                            )}
                        </div>
                        <div className="flex justify-end p-5 pt-0">
                            <button
                                onClick={() => { setPreviewOpen(false); if (previewData) openEdit(users.find(u => u.email === previewData.email)); }}
                                className="flex items-center gap-2 text-sm font-medium text-white bg-gradient-to-r from-rose-500 to-pink-600 hover:from-rose-600 hover:to-pink-700 px-4 py-2 rounded-xl transition-colors"
                            >
                                <Edit2 size={13} /> Edit Signature
                            </button>
                        </div>
                    </div>
                </div>
            )}

            {/* Edit Signature — SlideOver */}
            <SlideOver
                open={editOpen}
                onClose={() => setEditOpen(false)}
                title="Edit Signature"
                subtitle={editUser ? `${editUser.name} · ${editUser.email}` : ''}
            >
                {editLoading ? (
                    <div className="flex items-center justify-center h-full">
                        <span className="loading loading-spinner loading-lg text-rose-600" />
                    </div>
                ) : (
                    <div className="h-full flex flex-col">
                        {editError && (
                            <div className="mx-6 mt-4 flex items-start gap-2 bg-red-50 border border-red-100 text-red-600 text-sm rounded-xl px-4 py-3">
                                <AlertCircle size={15} className="shrink-0 mt-0.5" />
                                <span className="flex-1">{editError}</span>
                                <button onClick={() => setEditError('')}><X size={13} /></button>
                            </div>
                        )}

                        <div className="flex-1 grid grid-cols-[1fr_420px] gap-0 overflow-hidden">

                            {/* Left — editor */}
                            <div className="flex flex-col overflow-hidden border-r border-gray-100 px-6 py-5 gap-4">

                                {/* Template picker */}
                                {templates.length > 0 && (
                                    <div className="flex items-center gap-2 p-3 bg-gray-50 border border-gray-100 rounded-xl">
                                        <FileText size={13} className="text-gray-400 shrink-0" />
                                        <span className="text-xs text-gray-500 shrink-0 font-medium">Load template:</span>
                                        <select
                                            className="flex-1 bg-white border border-gray-200 rounded-lg text-xs text-gray-700 px-2 py-1.5 outline-none focus:border-rose-400 cursor-pointer"
                                            defaultValue=""
                                            onChange={e => {
                                                const t = templates.find(t => t.id === e.target.value);
                                                if (t && editUser) {
                                                    const filled = substituteVars(t.html, editUser);
                                                    if (!editHtml) { setEditHtml(filled); setEditError(''); }
                                                    else setReplaceConfirm(filled);
                                                }
                                                e.target.value = '';
                                            }}
                                        >
                                            <option value="" disabled>— pick a template —</option>
                                            {templates.map(t => (
                                                <option key={t.id} value={t.id}>{t.name}</option>
                                            ))}
                                        </select>
                                    </div>
                                )}

                                {/* Toolbar */}
                                <div className="flex items-center justify-between">
                                    <p className="text-xs font-medium text-gray-500">HTML Editor</p>
                                    <div className="flex items-center gap-3">
                                        <label className={`flex items-center gap-1.5 text-xs font-medium px-3 py-1.5 rounded-lg cursor-pointer transition-colors ${uploading ? 'bg-gray-100 text-gray-300' : 'bg-rose-50 text-rose-700 hover:bg-rose-100'}`}>
                                            {uploading ? <Loader2 size={11} className="animate-spin" /> : <ImagePlus size={11} />}
                                            {uploading ? 'Uploading…' : 'Upload Image'}
                                            <input ref={fileInputRef} type="file" accept="image/*,.svg" className="hidden" disabled={uploading} onChange={handleImageUpload} />
                                        </label>
                                        <span className={`text-xs font-semibold tabular-nums ${editHtml.length > GMAIL_LIMIT ? 'text-red-500' : editHtml.length > GMAIL_LIMIT * 0.9 ? 'text-yellow-500' : 'text-gray-400'}`}>
                                            {editHtml.length.toLocaleString()} / {GMAIL_LIMIT.toLocaleString()}
                                        </span>
                                    </div>
                                </div>

                                {/* Textarea — fills remaining height */}
                                <textarea
                                    className={`flex-1 w-full border rounded-xl px-3 py-2.5 text-xs font-mono text-gray-700 outline-none focus:ring-2 transition-all resize-none ${
                                        editHtml.length > GMAIL_LIMIT
                                            ? 'border-red-300 focus:border-red-400 focus:ring-red-50'
                                            : 'border-gray-200 focus:border-rose-400 focus:ring-rose-50'
                                    }`}
                                    value={editHtml}
                                    onChange={e => { setEditHtml(e.target.value); setEditError(''); }}
                                    placeholder="Paste your HTML signature here…"
                                />

                                {editHtml.length > GMAIL_LIMIT * 0.9 && (
                                    <p className={`text-xs -mt-2 ${editHtml.length > GMAIL_LIMIT ? 'text-red-500' : 'text-yellow-500'}`}>
                                        {editHtml.length > GMAIL_LIMIT
                                            ? `${(editHtml.length - GMAIL_LIMIT).toLocaleString()} chars over Gmail's limit — shorten before saving.`
                                            : "Approaching Gmail's 10,000 character limit."}
                                    </p>
                                )}
                            </div>

                            {/* Right — preview + user info + actions */}
                            <div className="flex flex-col overflow-hidden px-6 py-5 gap-4 bg-gray-50/50">

                                {/* User info card */}
                                {editUser && (
                                    <div className="bg-white border border-gray-100 rounded-2xl p-4 flex items-center gap-3 shrink-0">
                                        <div className="w-10 h-10 rounded-full bg-gradient-to-br from-violet-400 to-indigo-600 flex items-center justify-center text-white font-bold text-sm shrink-0">
                                            {editUser.name?.charAt(0) || '?'}
                                        </div>
                                        <div className="min-w-0">
                                            <p className="font-semibold text-sm text-gray-900 truncate">{editUser.name}</p>
                                            <div className="flex items-center gap-3 mt-0.5">
                                                <span className="flex items-center gap-1 text-[11px] text-gray-400 truncate">
                                                    <Mail size={10} />{editUser.email}
                                                </span>
                                                {editUser.department && (
                                                    <span className="flex items-center gap-1 text-[11px] text-gray-400 shrink-0">
                                                        <Building2 size={10} />{editUser.department}
                                                    </span>
                                                )}
                                            </div>
                                        </div>
                                    </div>
                                )}

                                {/* Preview label */}
                                <p className="text-xs font-medium text-gray-500 shrink-0 -mb-2">Live Preview</p>

                                {/* Preview — grows to fill */}
                                <div className="flex-1 overflow-auto rounded-2xl border border-gray-100 bg-white">
                                    <SignaturePreview html={editHtml} height="520px" />
                                </div>

                                {/* Actions */}
                                <div className="flex items-center gap-3 shrink-0 pt-2 border-t border-gray-100">
                                    <p className="text-xs text-gray-400 flex-1">Applies to Gmail account</p>
                                    <button
                                        onClick={() => setEditOpen(false)}
                                        className="text-sm font-medium text-gray-500 bg-white border border-gray-200 hover:bg-gray-50 px-4 py-2 rounded-xl transition-colors"
                                    >
                                        Cancel
                                    </button>
                                    <button
                                        onClick={handleSave}
                                        disabled={saving || saveSuccess || editHtml.length > GMAIL_LIMIT}
                                        className="flex items-center gap-2 text-sm font-medium text-white bg-gradient-to-r from-rose-500 to-pink-600 hover:from-rose-600 hover:to-pink-700 disabled:opacity-50 disabled:cursor-not-allowed px-5 py-2 rounded-xl transition-colors"
                                    >
                                        {saving ? <span className="loading loading-spinner loading-xs" />
                                            : saveSuccess ? <><CheckCircle size={14} /> Saved!</>
                                            : <><Save size={13} /> Save Signature</>}
                                    </button>
                                </div>
                            </div>
                        </div>
                    </div>
                )}
            </SlideOver>

            {/* Replace template confirmation modal */}
            {replaceConfirm && (
                <div className="fixed inset-0 bg-black/50 backdrop-blur-sm flex items-center justify-center z-[60] p-4">
                    <div className="bg-white rounded-2xl shadow-2xl w-full max-w-sm p-6">
                        <div className="w-10 h-10 bg-amber-50 rounded-xl flex items-center justify-center mb-4">
                            <FileText size={18} className="text-amber-500" />
                        </div>
                        <h3 className="font-semibold text-gray-900 mb-1">Replace signature?</h3>
                        <p className="text-sm text-gray-500 mb-6">
                            This will overwrite the current HTML with the selected template. Your existing content will be lost.
                        </p>
                        <div className="flex gap-3">
                            <button
                                onClick={() => setReplaceConfirm(null)}
                                className="flex-1 text-sm font-medium text-gray-600 bg-gray-100 hover:bg-gray-200 py-2.5 rounded-xl transition-colors"
                            >
                                Keep current
                            </button>
                            <button
                                onClick={() => {
                                    setEditHtml(replaceConfirm);
                                    setEditError('');
                                    setReplaceConfirm(null);
                                }}
                                className="flex-1 text-sm font-medium text-white bg-gradient-to-r from-rose-500 to-pink-600 hover:from-rose-600 hover:to-pink-700 py-2.5 rounded-xl transition-colors"
                            >
                                Replace
                            </button>
                        </div>
                    </div>
                </div>
            )}
        </div>
    );
}
