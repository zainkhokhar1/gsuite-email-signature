import { readFile, writeFile } from 'fs/promises';
import { fileURLToPath } from 'url';
import { dirname, join } from 'path';
import { v2 as cloudinary } from 'cloudinary';

const __dirname = dirname(fileURLToPath(import.meta.url));
const IMAGES_FILE = join(__dirname, '../data/images.json');

cloudinary.config({
    cloud_name: process.env.CLOUDINARY_CLOUD_NAME,
    api_key: process.env.CLOUDINARY_API_KEY,
    api_secret: process.env.CLOUDINARY_API_SECRET,
});

export async function readImages() {
    const raw = await readFile(IMAGES_FILE, 'utf-8');
    return JSON.parse(raw);
}

async function writeImages(images) {
    await writeFile(IMAGES_FILE, JSON.stringify(images, null, 2));
}

export async function saveImage(meta) {
    const images = await readImages();
    images.unshift(meta); // newest first
    await writeImages(images);
}

export async function listImages(req, res) {
    try {
        const images = await readImages();
        res.json({ images });
    } catch (err) {
        console.error('[gallery] listImages error:', err.message);
        res.status(500).json({ error: err.message });
    }
}

export async function deleteImage(req, res) {
    const { id } = req.params;
    try {
        const images = await readImages();
        const idx = images.findIndex(img => img.id === id);
        if (idx === -1) return res.status(404).json({ error: 'Image not found' });

        const [removed] = images.splice(idx, 1);

        // Delete from Cloudinary
        try {
            await cloudinary.uploader.destroy(removed.publicId);
            console.log('[gallery] deleted from Cloudinary:', removed.publicId);
        } catch (cloudErr) {
            console.error('[gallery] Cloudinary delete failed:', cloudErr.message);
            // still remove from local store even if Cloudinary delete fails
        }

        await writeImages(images);
        res.json({ deleted: true, id });
    } catch (err) {
        console.error('[gallery] deleteImage error:', err.message);
        res.status(500).json({ error: err.message });
    }
}
