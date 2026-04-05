import { google } from 'googleapis';
import { getAuthClient } from '../lib/googleAuth.js';

// Fast — only Admin Directory API (1 call)
export async function listUsers(req, res) {
    try {
        const auth = getAuthClient(process.env.ADMIN_EMAIL);
        const admin = google.admin({ version: 'directory_v1', auth });

        const response = await admin.users.list({
            customer: 'my_customer',
            maxResults: 200,
            orderBy: 'email',
        });

        const users = (response.data.users || []).map(user => ({
            id: user.id,
            name: user.name?.fullName || '',
            email: user.primaryEmail,
            department: user.organizations?.[0]?.department || '—',
            title: user.organizations?.[0]?.title || '',
            phone: user.phones?.[0]?.value || '',
            photoUrl: user.thumbnailPhotoUrl || '',
            isAdmin: user.isAdmin || false,
            suspended: user.suspended || false,
        }));

        res.json({ total: users.length, users });
    } catch (err) {
        res.status(500).json({ error: err.message });
    }
}

// Slow — checks Gmail API for each user (batched). Call separately after users load.
export async function getUserSignatures(req, res) {
    try {
        const auth = getAuthClient(process.env.ADMIN_EMAIL);
        const admin = google.admin({ version: 'directory_v1', auth });

        const response = await admin.users.list({
            customer: 'my_customer',
            maxResults: 200,
            orderBy: 'email',
        });

        const rawUsers = response.data.users || [];
        const BATCH = 5;
        const results = [];

        for (let i = 0; i < rawUsers.length; i += BATCH) {
            const batch = rawUsers.slice(i, i + BATCH);
            const checks = await Promise.allSettled(
                batch.map(async (user) => {
                    const gmailAuth = getAuthClient(user.primaryEmail);
                    const gmail = google.gmail({ version: 'v1', auth: gmailAuth });
                    const r = await gmail.users.settings.sendAs.list({ userId: user.primaryEmail });
                    const primary = r.data.sendAs?.find(a => a.isPrimary);
                    return !!primary?.signature;
                })
            );
            batch.forEach((user, idx) => {
                const result = checks[idx];
                results.push({
                    email: user.primaryEmail,
                    hasSignature: result.status === 'fulfilled' ? result.value : null,
                });
            });
        }

        res.json({ signatures: results });
    } catch (err) {
        res.status(500).json({ error: err.message });
    }
}
