import { readFile, writeFile } from 'fs/promises';
import { fileURLToPath } from 'url';
import { dirname, join } from 'path';
import { logAction } from './auditController.js';

const __dirname = dirname(fileURLToPath(import.meta.url));
const TEMPLATES_FILE = join(__dirname, '../data/templates.json');

async function readTemplates() {
    const raw = await readFile(TEMPLATES_FILE, 'utf-8');
    return JSON.parse(raw);
}

async function writeTemplates(templates) {
    await writeFile(TEMPLATES_FILE, JSON.stringify(templates, null, 2));
}

export async function listTemplates(req, res) {
    try {
        const templates = await readTemplates();
        res.json({ templates });
    } catch (err) {
        res.status(500).json({ error: err.message });
    }
}

export async function createTemplate(req, res) {
    const { name, html } = req.body;
    if (!name || !html) return res.status(400).json({ error: 'name and html are required' });

    try {
        const templates = await readTemplates();
        const newTemplate = {
            id: crypto.randomUUID(),
            name,
            html,
            createdAt: new Date().toISOString(),
        };
        templates.push(newTemplate);
        await writeTemplates(templates);
        logAction({ action: 'create-template', detail: `Created template: ${name}` });
        res.status(201).json({ template: newTemplate });
    } catch (err) {
        res.status(500).json({ error: err.message });
    }
}

export async function deleteTemplate(req, res) {
    const { id } = req.params;
    try {
        const templates = await readTemplates();
        const idx = templates.findIndex(t => t.id === id);
        if (idx === -1) return res.status(404).json({ error: 'Template not found' });

        const [removed] = templates.splice(idx, 1);
        await writeTemplates(templates);
        logAction({ action: 'delete-template', detail: `Deleted template: ${removed.name}` });
        res.json({ deleted: true, id });
    } catch (err) {
        res.status(500).json({ error: err.message });
    }
}
