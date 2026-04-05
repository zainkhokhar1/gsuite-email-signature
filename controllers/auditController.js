export const auditLog = [];

export function logAction({ action, detail, status = 'success' }) {
    auditLog.unshift({
        id: crypto.randomUUID(),
        timestamp: new Date().toISOString(),
        action,
        detail,
        status,
    });
    if (auditLog.length > 200) auditLog.pop();
}

export function getAudit(req, res) {
    res.json({ log: auditLog });
}
