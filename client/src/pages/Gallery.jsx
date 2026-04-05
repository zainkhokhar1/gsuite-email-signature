import { useState, useEffect, useRef } from 'react';
import { getGallery, deleteGalleryImage, uploadImage } from '../api';
import {
    Image, Trash2, Copy, Check, Upload,
    Calendar, Ruler, HardDrive, FileImage, X, ImageOff,
} from 'lucide-react';

function formatBytes(bytes) {
    if (bytes < 1024) return `${bytes} B`;
    if (bytes < 1024 * 1024) return `${(bytes / 1024).toFixed(1)} KB`;
    return `${(bytes / (1024 * 1024)).toFixed(2)} MB`;
}

function formatDate(iso) {
    return new Date(iso).toLocaleString(undefined, {
        year: 'numeric', month: 'short', day: 'numeric',
        hour: '2-digit', minute: '2-digit',
    });
}

export default function Gallery() {
    const [images, setImages] = useState([]);
    const [loading, setLoading] = useState(true);
    const [selected, setSelected] = useState(null);
    const [deleting, setDeleting] = useState(false);
    const [copied, setCopied] = useState(false);
    const [uploading, setUploading] = useState(false);
    const [uploadError, setUploadError] = useState('');
    const fileRef = useRef();

    useEffect(() => {
        load();
    }, []);

    // Keep selected in sync if images list changes
    useEffect(() => {
        if (selected) {
            const fresh = images.find(img => img.id === selected.id);
            if (!fresh) setSelected(null);
            else setSelected(fresh);
        }
    }, [images]);

    async function load() {
        setLoading(true);
        try {
            const data = await getGallery();
            setImages(data.images || []);
        } catch (e) {
            console.error(e);
        } finally {
            setLoading(false);
        }
    }

    async function handleDelete(id) {
        if (!window.confirm('Delete this image from Cloudinary and gallery?')) return;
        setDeleting(true);
        try {
            await deleteGalleryImage(id);
            setImages(prev => prev.filter(img => img.id !== id));
            if (selected?.id === id) setSelected(null);
        } catch (e) {
            alert('Delete failed: ' + e.message);
        } finally {
            setDeleting(false);
        }
    }

    async function handleUpload(e) {
        const file = e.target.files?.[0];
        if (!file) return;
        setUploading(true);
        setUploadError('');
        try {
            await uploadImage(file);
            await load();
        } catch (err) {
            setUploadError(err.message);
        } finally {
            setUploading(false);
            e.target.value = '';
        }
    }

    function copyUrl(url) {
        navigator.clipboard.writeText(url).then(() => {
            setCopied(true);
            setTimeout(() => setCopied(false), 2000);
        });
    }

    return (
        <div className="h-full flex flex-col gap-4">
            {/* Header */}
            <div className="flex items-center justify-between">
                <div>
                    <h1 className="text-xl font-bold text-gray-900">Image Gallery</h1>
                    <p className="text-sm text-gray-500 mt-0.5">
                        {images.length} image{images.length !== 1 ? 's' : ''} stored in Cloudinary
                    </p>
                </div>
                <div className="flex items-center gap-2">
                    {uploadError && (
                        <span className="text-xs text-red-500">{uploadError}</span>
                    )}
                    <input
                        ref={fileRef}
                        type="file"
                        accept="image/png,image/jpeg,image/gif,image/webp,image/svg+xml"
                        className="hidden"
                        onChange={handleUpload}
                    />
                    <button
                        onClick={() => fileRef.current?.click()}
                        disabled={uploading}
                        className="flex items-center gap-2 bg-gradient-to-r from-rose-500 to-pink-600 hover:from-rose-600 hover:to-pink-700 text-white text-sm font-medium px-4 py-2 rounded-xl transition-colors disabled:opacity-60"
                    >
                        {uploading ? (
                            <>
                                <span className="loading loading-spinner loading-xs" />
                                Uploading…
                            </>
                        ) : (
                            <>
                                <Upload size={15} />
                                Upload Image
                            </>
                        )}
                    </button>
                </div>
            </div>

            {/* Body */}
            <div className="flex-1 flex gap-4 min-h-0">
                {/* Grid */}
                <div className="flex-1 overflow-y-auto">
                    {loading ? (
                        <div className="grid grid-cols-3 gap-3">
                            {Array.from({ length: 6 }).map((_, i) => (
                                <div key={i} className="aspect-square bg-gray-100 rounded-xl animate-pulse" />
                            ))}
                        </div>
                    ) : images.length === 0 ? (
                        <div className="flex flex-col items-center justify-center h-64 text-gray-400 gap-3">
                            <ImageOff size={40} strokeWidth={1.5} />
                            <p className="text-sm">No images yet. Upload one to get started.</p>
                        </div>
                    ) : (
                        <div className="grid grid-cols-3 gap-3">
                            {images.map(img => (
                                <button
                                    key={img.id}
                                    onClick={() => setSelected(img)}
                                    className={`relative aspect-square rounded-xl overflow-hidden border-2 transition-all focus:outline-none ${
                                        selected?.id === img.id
                                            ? 'border-rose-600 shadow-md'
                                            : 'border-transparent hover:border-gray-200'
                                    }`}
                                >
                                    <img
                                        src={img.url}
                                        alt={img.originalName}
                                        className="w-full h-full object-cover"
                                    />
                                    {selected?.id === img.id && (
                                        <div className="absolute inset-0 bg-rose-600/10" />
                                    )}
                                </button>
                            ))}
                        </div>
                    )}
                </div>

                {/* Detail panel */}
                <div className="w-72 shrink-0">
                    {selected ? (
                        <div className="bg-white border border-gray-100 rounded-2xl p-4 flex flex-col gap-4 h-full overflow-y-auto">
                            {/* Preview */}
                            <div className="relative bg-gray-50 rounded-xl overflow-hidden aspect-video flex items-center justify-center">
                                <img
                                    src={selected.url}
                                    alt={selected.originalName}
                                    className="max-h-full max-w-full object-contain"
                                />
                                <button
                                    onClick={() => setSelected(null)}
                                    className="absolute top-2 right-2 bg-white/80 hover:bg-white rounded-lg p-1 text-gray-500 transition-colors"
                                >
                                    <X size={14} />
                                </button>
                            </div>

                            {/* Name */}
                            <div>
                                <p className="text-xs text-gray-400 mb-0.5">File name</p>
                                <p className="text-sm font-medium text-gray-800 truncate" title={selected.originalName}>
                                    {selected.originalName}
                                </p>
                            </div>

                            {/* URL copy */}
                            <div>
                                <p className="text-xs text-gray-400 mb-1">Cloudinary URL</p>
                                <div className="flex items-center gap-2">
                                    <input
                                        readOnly
                                        value={selected.url}
                                        className="flex-1 text-xs bg-gray-50 border border-gray-200 rounded-lg px-2 py-1.5 text-gray-600 truncate"
                                    />
                                    <button
                                        onClick={() => copyUrl(selected.url)}
                                        className={`shrink-0 p-1.5 rounded-lg border transition-colors ${
                                            copied
                                                ? 'bg-rose-50 border-rose-200 text-rose-600'
                                                : 'bg-white border-gray-200 text-gray-500 hover:border-gray-300'
                                        }`}
                                    >
                                        {copied ? <Check size={14} /> : <Copy size={14} />}
                                    </button>
                                </div>
                            </div>

                            {/* Meta rows */}
                            <div className="space-y-2.5">
                                <MetaRow icon={Ruler} label="Dimensions" value={`${selected.width} × ${selected.height} px`} />
                                <MetaRow icon={HardDrive} label="File size" value={formatBytes(selected.bytes)} />
                                <MetaRow icon={FileImage} label="Format" value={selected.format?.toUpperCase() ?? '—'} />
                                <MetaRow icon={Calendar} label="Uploaded" value={formatDate(selected.uploadedAt)} />
                            </div>

                            {/* Delete */}
                            <div className="mt-auto pt-2 border-t border-gray-100">
                                <button
                                    onClick={() => handleDelete(selected.id)}
                                    disabled={deleting}
                                    className="w-full flex items-center justify-center gap-2 bg-red-50 hover:bg-red-100 text-red-600 text-sm font-medium py-2 rounded-xl transition-colors disabled:opacity-60"
                                >
                                    {deleting ? (
                                        <span className="loading loading-spinner loading-xs" />
                                    ) : (
                                        <Trash2 size={14} />
                                    )}
                                    Delete Image
                                </button>
                            </div>
                        </div>
                    ) : (
                        <div className="bg-white border border-gray-100 rounded-2xl h-full flex flex-col items-center justify-center gap-3 text-gray-300">
                            <Image size={40} strokeWidth={1} />
                            <p className="text-sm text-gray-400 text-center px-6">
                                Click an image to view details
                            </p>
                        </div>
                    )}
                </div>
            </div>
        </div>
    );
}

function MetaRow({ icon: Icon, label, value }) {
    return (
        <div className="flex items-center gap-2.5">
            <div className="w-7 h-7 bg-gray-50 rounded-lg flex items-center justify-center shrink-0">
                <Icon size={13} className="text-gray-400" />
            </div>
            <div className="min-w-0">
                <p className="text-[10px] text-gray-400 leading-none mb-0.5">{label}</p>
                <p className="text-xs font-medium text-gray-700">{value}</p>
            </div>
        </div>
    );
}
