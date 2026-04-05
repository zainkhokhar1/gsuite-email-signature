export default function DeployResultLog({ results, isDeploying }) {
    if (isDeploying) {
        return (
            <div className="flex items-center gap-3 py-6">
                <span className="loading loading-spinner" />
                <span className="text-sm opacity-60">Deploying signatures...</span>
            </div>
        );
    }
    if (results.length === 0) return null;

    const succeeded = results.filter(r => r.success).length;
    const failed = results.filter(r => !r.success).length;

    return (
        <div className="mt-4">
            <div className="flex gap-3 mb-3">
                <span className="badge badge-success">{succeeded} succeeded</span>
                {failed > 0 && <span className="badge badge-error">{failed} failed</span>}
            </div>
            <div className="max-h-64 overflow-y-auto flex flex-col gap-1">
                {results.map(r => (
                    <div key={r.email} className={`flex items-center gap-2 px-3 py-2 rounded text-sm ${r.success ? 'bg-success/10' : 'bg-error/10'}`}>
                        <span>{r.success ? '✅' : '❌'}</span>
                        <span className="flex-1">{r.email}</span>
                        {r.error && <span className="text-xs opacity-60 text-error">{r.error}</span>}
                    </div>
                ))}
            </div>
        </div>
    );
}
