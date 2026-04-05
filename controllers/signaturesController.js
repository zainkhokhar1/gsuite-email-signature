import { google } from 'googleapis';
import { getAuthClient } from '../lib/googleAuth.js';
import { logAction } from './auditController.js';

function substituteVars(html, user) {
    const photo = user.photoUrl
        ? `<img src="${user.photoUrl}" alt="${user.name || ''}" width="64" height="64" style="border-radius:50%;object-fit:cover;" />`
        : '';
    return html
        .replace(/\{\{name\}\}/g, user.name || '')
        .replace(/\{\{email\}\}/g, user.email || '')
        .replace(/\{\{department\}\}/g, user.department || '')
        .replace(/\{\{title\}\}/g, user.title || '')
        .replace(/\{\{phone\}\}/g, user.phone || '')
        .replace(/\{\{photo\}\}/g, photo);
}

export async function getSignature(req, res) {
    const { email } = req.body;
    if (!email) return res.status(400).json({ error: 'email is required' });

    try {
        const auth = getAuthClient(email);
        const gmail = google.gmail({ version: 'v1', auth });
        const response = await gmail.users.settings.sendAs.list({ userId: email });

        const primary = response.data.sendAs?.find(a => a.isPrimary);
        res.json({
            email,
            signature: primary?.signature || '',
            displayName: primary?.displayName || '',
        });
    } catch (err) {
        res.status(500).json({ error: err.message });
    }
}

export async function updateSignature(req, res) {
    const { email, html } = req.body;
    if (!email || !html) return res.status(400).json({ error: 'email and html are required' });

    try {
        const auth = getAuthClient(email);
        const gmail = google.gmail({ version: 'v1', auth });

        await gmail.users.settings.sendAs.update({
            userId: email,
            sendAsEmail: email,
            requestBody: { signature: html },
        });

        logAction({ action: 'update-signature', detail: `Updated signature for ${email}` });
        res.json({ success: true, email });
    } catch (err) {
        const googleError = err.response?.data?.error;
        console.error(`[updateSignature] Failed for ${email}`);
        console.error(`  Status : ${err.status || err.code || 'unknown'}`);
        console.error(`  Message: ${err.message}`);
        if (googleError) console.error(`  Google : ${JSON.stringify(googleError)}`);

        res.status(500).json({
            error: err.message,
            details: googleError || null,
        });
    }
}

export async function bulkUpdate(req, res) {
    const { templateHtml, emails, usersData = [] } = req.body;
    if (!templateHtml || !Array.isArray(emails) || emails.length === 0) {
        return res.status(400).json({ error: 'templateHtml and non-empty emails array are required' });
    }

    const results = [];
    let succeeded = 0;
    let failed = 0;

    for (const email of emails) {
        try {
            const userData = usersData.find(u => u.email === email) || { email };
            const finalHtml = substituteVars(templateHtml, userData);

            const auth = getAuthClient(email);
            const gmail = google.gmail({ version: 'v1', auth });

            await gmail.users.settings.sendAs.update({
                userId: email,
                sendAsEmail: email,
                requestBody: { signature: finalHtml },
            });

            results.push({ email, success: true });
            succeeded++;
        } catch (err) {
            results.push({ email, success: false, error: err.message });
            failed++;
        }
    }

    logAction({
        action: 'bulk-update',
        detail: `Pushed template to ${emails.length} users (${succeeded} ok, ${failed} failed)`,
        status: failed > 0 ? 'partial' : 'success',
    });

    res.json({ total: emails.length, succeeded, failed, results });
}
