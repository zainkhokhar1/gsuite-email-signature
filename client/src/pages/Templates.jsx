import { useEffect, useState, useRef } from 'react';
import { useNavigate } from 'react-router-dom';
import { Plus, FileText, Send, Edit2, Trash2, X, AlertCircle, ImagePlus, Loader2, MoreVertical } from 'lucide-react';
import { getTemplates, createTemplate, deleteTemplate, uploadImage } from '../api/index';
import SignaturePreview from '../components/SignaturePreview';
import SlideOver from '../components/SlideOver';

function Card({ children, className = '' }) {
    return <div className={`bg-white rounded-2xl border border-gray-100 shadow-sm ${className}`}>{children}</div>;
}

const DEFAULT_HTML = `<table style="font-family:Arial,sans-serif;font-size:14px;color:#333;border-collapse:collapse;">
  <tr><td style="padding-bottom:2px;"><strong style="font-size:15px;">{{name}}</strong></td></tr>
  <tr><td style="color:#666;padding-bottom:2px;">{{department}}</td></tr>
  <tr><td style="color:#16a34a;">{{email}}</td></tr>
</table>`;

export default function Templates() {
    const [templates, setTemplates] = useState([]);
    const [loading, setLoading] = useState(true);
    const [showModal, setShowModal] = useState(false);
    const [editing, setEditing] = useState(null);
    const [name, setName] = useState('');
    const [html, setHtml] = useState(DEFAULT_HTML);
    const [saving, setSaving] = useState(false);
    const [uploading, setUploading] = useState(false);
    const [error, setError] = useState('');
    const [deleteConfirm, setDeleteConfirm] = useState(null); // { id, name }
    const [deleting, setDeleting] = useState(false);
    const fileInputRef = useRef(null);
    const navigate = useNavigate();

    useEffect(() => { load(); }, []);

    function load() {
        setLoading(true);
        getTemplates()
            .then(d => setTemplates(d.templates))
            .catch(err => setError(err.message))
            .finally(() => setLoading(false));
    }

    function openCreate() {
        setEditing(null);
        setName('');
        setHtml(DEFAULT_HTML);
        setShowModal(true);
    }

    function openEdit(t) {
        setEditing(t);
        setName(t.name);
        setHtml(t.html);
        setShowModal(true);
    }

    async function handleImageUpload(e) {
        const file = e.target.files?.[0];
        if (!file) return;
        setUploading(true);
        setError('');
        try {
            const { url } = await uploadImage(file);
            setHtml(h => h + `\n<img src="${url}" alt="image" width="120" style="display:block;" />`);
        } catch (err) {
            setError(`Image upload failed: ${err.message}`);
        } finally {
            setUploading(false);
            e.target.value = '';
        }
    }

    async function handleSave() {
        if (!name.trim() || !html.trim()) return;
        setSaving(true);
        try {
            if (editing) await deleteTemplate(editing.id);
            await createTemplate(name.trim(), html.trim());
            setShowModal(false);
            load();
        } catch (err) {
            setError(err.message);
        } finally {
            setSaving(false);
        }
    }

    async function confirmDelete() {
        if (!deleteConfirm) return;
        setDeleting(true);
        try {
            await deleteTemplate(deleteConfirm.id);
            setDeleteConfirm(null);
            load();
        } catch (err) {
            setError(err.message);
            setDeleteConfirm(null);
        } finally {
            setDeleting(false);
        }
    }

    return (
        <div>
            <div className="flex items-center justify-between mb-6">
                <div>
                    <h1 className="text-2xl font-bold text-gray-900">Templates</h1>
                    <p className="text-sm text-gray-400 mt-0.5">Build and manage reusable signature templates.</p>
                </div>
                <button
                    onClick={openCreate}
                    className="flex items-center gap-2 text-sm font-medium text-white bg-gradient-to-r from-rose-500 to-pink-600 hover:from-rose-600 hover:to-pink-700 px-4 py-2.5 rounded-xl transition-colors shadow-sm"
                >
                    <Plus size={15} />
                    New Template
                </button>
            </div>

            {error && (
                <div className="flex items-center gap-2 bg-red-50 border border-red-100 text-red-600 text-sm rounded-xl px-4 py-3 mb-4">
                    <AlertCircle size={15} />{error}
                    <button onClick={() => setError('')} className="ml-auto"><X size={13} /></button>
                </div>
            )}

            {loading ? (
                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
                    {[1, 2, 3].map(i => (
                        <div key={i} className="bg-white rounded-2xl border border-gray-100 p-4 space-y-3">
                            <div className="flex items-center justify-between">
                                <div className="h-4 w-32 bg-gray-100 rounded animate-pulse" />
                                <div className="h-6 w-6 bg-gray-100 rounded-lg animate-pulse" />
                            </div>
                            <div className="h-44 bg-gray-50 rounded-xl animate-pulse" />
                            <div className="h-3 w-24 bg-gray-100 rounded animate-pulse" />
                        </div>
                    ))}
                </div>
            ) : templates.length === 0 ? (
                <Card className="p-16 text-center">
                    <FileText size={40} className="text-gray-200 mx-auto mb-3" />
                    <p className="text-gray-400 font-medium">No templates yet</p>
                    <p className="text-sm text-gray-300 mt-1">Create your first signature template to get started.</p>
                    <button onClick={openCreate} className="mt-4 flex items-center gap-2 text-sm font-medium text-white bg-gradient-to-r from-rose-500 to-pink-600 hover:from-rose-600 hover:to-pink-700 px-4 py-2 rounded-xl transition-colors mx-auto">
                        <Plus size={14} /> Create Template
                    </button>
                </Card>
            ) : (
                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
                    {templates.map(t => (
                        <div key={t.id} className="bg-white rounded-2xl border border-gray-100 shadow-sm flex flex-col">

                            {/* Header row */}
                            <div className="flex items-center justify-between px-4 pt-4 pb-2">
                                <h3 className="font-semibold text-sm text-gray-900 truncate flex-1 mr-2">{t.name}</h3>
                                <div className="dropdown dropdown-end shrink-0">
                                    <button
                                        tabIndex={0}
                                        className="w-7 h-7 flex items-center justify-center rounded-lg text-gray-300 hover:text-gray-600 hover:bg-gray-100 transition-colors"
                                    >
                                        <MoreVertical size={15} />
                                    </button>
                                    <ul
                                        tabIndex={0}
                                        className="dropdown-content z-[50] bg-white rounded-xl shadow-xl border border-gray-100 p-1 w-40 mt-1"
                                    >
                                        <li>
                                            <button
                                                onClick={() => navigate('/bulk-deploy', { state: { template: t } })}
                                                className="flex items-center gap-2.5 w-full px-3 py-2 text-xs text-gray-700 hover:bg-gray-50 rounded-lg transition-colors"
                                            >
                                                <Send size={12} className="text-rose-600" /> Deploy
                                            </button>
                                        </li>
                                        <li>
                                            <button
                                                onClick={() => openEdit(t)}
                                                className="flex items-center gap-2.5 w-full px-3 py-2 text-xs text-gray-700 hover:bg-gray-50 rounded-lg transition-colors"
                                            >
                                                <Edit2 size={12} className="text-blue-500" /> Edit
                                            </button>
                                        </li>
                                        <li className="border-t border-gray-100 mt-1 pt-1">
                                            <button
                                                onClick={() => setDeleteConfirm({ id: t.id, name: t.name })}
                                                className="flex items-center gap-2.5 w-full px-3 py-2 text-xs text-red-500 hover:bg-red-50 rounded-lg transition-colors"
                                            >
                                                <Trash2 size={12} /> Delete
                                            </button>
                                        </li>
                                    </ul>
                                </div>
                            </div>

                            {/* Preview — the star of the card */}
                            <div className="px-4 pb-2">
                                <SignaturePreview html={t.html} height="260px" scale={0.55} />
                            </div>

                            {/* Footer metadata */}
                            <div className="flex items-center justify-between px-4 py-2.5 mt-auto border-t border-gray-50">
                                <span className="text-[11px] text-gray-400">
                                    {new Date(t.createdAt).toLocaleDateString('en-US', { day: 'numeric', month: 'short', year: 'numeric' })}
                                </span>
                                <span className="text-[10px] font-medium text-gray-400 bg-gray-50 border border-gray-100 px-2 py-0.5 rounded-full">
                                    {t.html.length.toLocaleString()} chars
                                </span>
                            </div>
                        </div>
                    ))}
                </div>
            )}

            {/* Delete confirmation modal */}
            {deleteConfirm && (
                <div className="fixed inset-0 bg-black/40 backdrop-blur-sm flex items-center justify-center z-50 p-4">
                    <div className="bg-white rounded-2xl shadow-2xl w-full max-w-sm p-6">
                        <div className="w-10 h-10 bg-red-50 rounded-xl flex items-center justify-center mb-4">
                            <Trash2 size={18} className="text-red-500" />
                        </div>
                        <h3 className="font-semibold text-gray-900 mb-1">Delete template?</h3>
                        <p className="text-sm text-gray-500 mb-6">
                            <span className="font-medium text-gray-700">"{deleteConfirm.name}"</span> will be permanently removed. This cannot be undone.
                        </p>
                        <div className="flex gap-3">
                            <button
                                onClick={() => setDeleteConfirm(null)}
                                className="flex-1 text-sm font-medium text-gray-600 bg-gray-100 hover:bg-gray-200 py-2.5 rounded-xl transition-colors"
                            >
                                Cancel
                            </button>
                            <button
                                onClick={confirmDelete}
                                disabled={deleting}
                                className="flex-1 flex items-center justify-center gap-2 text-sm font-medium text-white bg-red-500 hover:bg-red-600 disabled:opacity-60 py-2.5 rounded-xl transition-colors"
                            >
                                {deleting ? <span className="loading loading-spinner loading-xs" /> : <Trash2 size={13} />}
                                Delete
                            </button>
                        </div>
                    </div>
                </div>
            )}

            {/* Create / Edit Template — SlideOver */}
            <SlideOver
                open={showModal}
                onClose={() => setShowModal(false)}
                title={editing ? 'Edit Template' : 'New Template'}
                subtitle={editing ? `Editing: ${editing.name}` : 'Create a reusable signature template'}
            >
                <div className="h-full flex flex-col">
                    <div className="flex-1 grid grid-cols-[1fr_420px] gap-0 overflow-hidden">

                        {/* Left — editor */}
                        <div className="flex flex-col overflow-hidden border-r border-gray-100 px-6 py-5 gap-3">

                            {/* Template name */}
                            <input
                                type="text"
                                placeholder="Template name…"
                                className="w-full border border-gray-200 rounded-xl px-4 py-2.5 text-sm text-gray-800 outline-none focus:border-rose-400 focus:ring-2 focus:ring-rose-50 transition-all shrink-0"
                                value={name}
                                onChange={e => setName(e.target.value)}
                            />

                            {/* Toolbar: vars + upload + char count */}
                            <div className="flex items-center flex-wrap gap-1.5 shrink-0">
                                {['{{name}}','{{email}}','{{department}}','{{title}}','{{phone}}','{{photo}}'].map(v => (
                                    <button
                                        key={v}
                                        type="button"
                                        onClick={() => setHtml(h => h + v)}
                                        className="text-xs bg-gray-100 hover:bg-rose-50 hover:text-rose-700 text-gray-500 px-2 py-1 rounded-lg font-mono transition-colors"
                                    >
                                        {v}
                                    </button>
                                ))}
                                <label className={`flex items-center gap-1.5 text-xs font-medium px-3 py-1 rounded-lg cursor-pointer transition-colors ml-auto ${uploading ? 'bg-gray-100 text-gray-300' : 'bg-rose-50 text-rose-700 hover:bg-rose-100'}`}>
                                    {uploading ? <Loader2 size={11} className="animate-spin" /> : <ImagePlus size={11} />}
                                    {uploading ? 'Uploading…' : 'Upload Image'}
                                    <input ref={fileInputRef} type="file" accept="image/*,.svg" className="hidden" disabled={uploading} onChange={handleImageUpload} />
                                </label>
                                <span className={`text-xs font-semibold tabular-nums ${html.length > 10000 ? 'text-red-500' : html.length > 9000 ? 'text-yellow-500' : 'text-gray-400'}`}>
                                    {html.length.toLocaleString()} / 10,000
                                </span>
                            </div>

                            {/* Warning */}
                            <div className="flex items-start gap-2 bg-amber-50 border border-amber-100 rounded-xl px-3 py-2 text-xs text-amber-700 shrink-0">
                                <AlertCircle size={12} className="shrink-0 mt-0.5 text-amber-500" />
                                <span><strong>No inline SVG or base64</strong> — Gmail's 10,000 char limit. Use hosted image URLs.</span>
                            </div>

                            {/* Textarea fills remaining */}
                            <textarea
                                className={`flex-1 w-full border rounded-xl px-3 py-2.5 text-xs font-mono text-gray-700 outline-none focus:ring-2 transition-all resize-none ${
                                    html.length > 10000 ? 'border-red-300 focus:border-red-400 focus:ring-red-50' : 'border-gray-200 focus:border-rose-400 focus:ring-rose-50'
                                }`}
                                value={html}
                                onChange={e => setHtml(e.target.value)}
                            />

                            {html.length > 10000 && (
                                <p className="text-xs text-red-500 -mt-1 shrink-0">
                                    {(html.length - 10000).toLocaleString()} chars over Gmail's limit.
                                </p>
                            )}
                        </div>

                        {/* Right — preview + actions */}
                        <div className="flex flex-col overflow-hidden px-6 py-5 gap-4 bg-gray-50/50">
                            <p className="text-xs font-medium text-gray-500 shrink-0">Live Preview</p>

                            <div className="flex-1 overflow-auto rounded-2xl border border-gray-100 bg-white">
                                <SignaturePreview html={html} height="520px" />
                            </div>

                            <div className="flex items-center gap-3 shrink-0 pt-2 border-t border-gray-100">
                                <button
                                    onClick={() => setShowModal(false)}
                                    className="flex-1 text-sm font-medium text-gray-500 bg-white border border-gray-200 hover:bg-gray-50 py-2.5 rounded-xl transition-colors"
                                >
                                    Cancel
                                </button>
                                <button
                                    onClick={handleSave}
                                    disabled={saving || !name.trim() || !html.trim() || html.length > 10000}
                                    className="flex-1 flex items-center justify-center gap-2 text-sm font-medium text-white bg-gradient-to-r from-rose-500 to-pink-600 hover:from-rose-600 hover:to-pink-700 disabled:opacity-50 disabled:cursor-not-allowed py-2.5 rounded-xl transition-colors"
                                >
                                    {saving ? <span className="loading loading-spinner loading-xs" /> : null}
                                    {editing ? 'Save Changes' : 'Create Template'}
                                </button>
                            </div>
                        </div>
                    </div>
                </div>
            </SlideOver>
        </div>
    );
}
