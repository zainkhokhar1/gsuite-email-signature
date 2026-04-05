export default function AuditTable({ log }) {
    if (log.length === 0) {
        return <p className="text-center py-12 opacity-50">No audit entries yet.</p>;
    }
    return (
        <div className="overflow-x-auto">
            <table className="table table-sm w-full">
                <thead>
                    <tr>
                        <th>Time</th>
                        <th>Action</th>
                        <th>Detail</th>
                        <th>Status</th>
                    </tr>
                </thead>
                <tbody>
                    {log.map(entry => (
                        <tr key={entry.id}>
                            <td className="text-xs opacity-60 whitespace-nowrap">
                                {new Date(entry.timestamp).toLocaleString()}
                            </td>
                            <td>
                                <span className="badge badge-ghost badge-sm">{entry.action}</span>
                            </td>
                            <td className="text-sm">{entry.detail}</td>
                            <td>
                                <span className={`badge badge-sm ${
                                    entry.status === 'success' ? 'badge-success' :
                                    entry.status === 'partial' ? 'badge-warning' : 'badge-error'
                                }`}>
                                    {entry.status}
                                </span>
                            </td>
                        </tr>
                    ))}
                </tbody>
            </table>
        </div>
    );
}
