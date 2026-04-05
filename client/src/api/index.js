const BASE = '/api';

async function request(url, options = {}) {
    const res = await fetch(url, options);
    if (!res.ok) {
        const err = await res.json().catch(() => ({ error: res.statusText }));
        throw new Error(err.error || res.statusText);
    }
    return res.json();
}

export const getUsers = () => request(`${BASE}/users`);
export const getUserSignatures = () => request(`${BASE}/users/signatures`);

export const getSignature = (email) =>
    request(`${BASE}/signatures/get`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ email }),
    });

export const updateSignature = (email, html) =>
    request(`${BASE}/signatures/update`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ email, html }),
    });

export const bulkUpdate = (templateHtml, emails, usersData) =>
    request(`${BASE}/signatures/bulk-update`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ templateHtml, emails, usersData }),
    });

export const getTemplates = () => request(`${BASE}/templates`);

export const createTemplate = (name, html) =>
    request(`${BASE}/templates`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ name, html }),
    });

export const deleteTemplate = (id) =>
    request(`${BASE}/templates/${id}`, { method: 'DELETE' });

export const getAudit = () => request(`${BASE}/audit`);

export const uploadImage = (file) => {
    return new Promise((resolve, reject) => {
        const reader = new FileReader();
        reader.onerror = () => reject(new Error('Failed to read file'));
        reader.onload = () => {
            request(`${BASE}/upload`, {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({
                    data: reader.result,   // base64 data URI
                    name: file.name,
                    type: file.type,
                }),
            }).then(resolve).catch(reject);
        };
        reader.readAsDataURL(file);
    });
};

export const getGallery = () => request(`${BASE}/gallery`);
export const deleteGalleryImage = (id) => request(`${BASE}/gallery/${id}`, { method: 'DELETE' });
