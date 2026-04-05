import { v2 as cloudinary } from 'cloudinary';
import { saveImage } from './galleryController.js';

cloudinary.config({
    cloud_name: process.env.CLOUDINARY_CLOUD_NAME,
    api_key: process.env.CLOUDINARY_API_KEY,
    api_secret: process.env.CLOUDINARY_API_SECRET,
});

const ALLOWED_TYPES = ['image/jpeg', 'image/png', 'image/gif', 'image/webp', 'image/svg+xml'];
const MAX_BYTES = 8 * 1024 * 1024; // 8 MB base64-encoded ceiling

export async function uploadImage(req, res) {
    const { data, name, type } = req.body || {};

    console.log('[upload] hit —', name ?? 'no name', '|', type ?? 'no type');

    if (!data || !name) {
        return res.status(400).json({ error: 'No file received.' });
    }

    if (type && !ALLOWED_TYPES.includes(type)) {
        return res.status(400).json({ error: `File type "${type}" is not allowed.` });
    }

    // data is a base64 data URI from FileReader (e.g. "data:image/png;base64,...")
    const approxBytes = Math.round(data.length * 0.75);
    console.log('[upload] approx size:', approxBytes, 'bytes | type:', type);

    if (approxBytes > MAX_BYTES) {
        return res.status(400).json({ error: 'File too large (max 8 MB).' });
    }

    try {
        const result = await cloudinary.uploader.upload(data, {
            folder: 'signsync',
            format: 'png',
            transformation: [{ width: 600, crop: 'limit' }],
        });

        const meta = {
            id: crypto.randomUUID(),
            publicId: result.public_id,
            url: result.secure_url,
            originalName: name,
            format: result.format,
            width: result.width,
            height: result.height,
            bytes: result.bytes,
            uploadedAt: new Date().toISOString(),
        };

        await saveImage(meta);

        console.log('[upload] success →', result.secure_url);
        res.json({ url: meta.url, publicId: meta.publicId, id: meta.id });
    } catch (err) {
        console.error('[upload] Cloudinary error:', err.message);
        res.status(500).json({ error: err.message });
    }
}
