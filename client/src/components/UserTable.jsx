export default function UserTable({ users, onPreview }) {
    return (
        <div className="overflow-x-auto">
            <table className="table table-zebra w-full">
                <thead>
                    <tr>
                        <th>Name</th>
                        <th>Email</th>
                        <th>Department</th>
                        <th>Status</th>
                        <th>Actions</th>
                    </tr>
                </thead>
                <tbody>
                    {users.map(user => (
                        <tr key={user.email}>
                            <td className="font-medium">{user.name}</td>
                            <td className="text-sm opacity-70">{user.email}</td>
                            <td>{user.department}</td>
                            <td>
                                {user.hasSignature === true && <span className="badge badge-success badge-sm">Has Signature</span>}
                                {user.hasSignature === false && <span className="badge badge-error badge-sm">Missing</span>}
                                {user.hasSignature === null && <span className="badge badge-ghost badge-sm">Unknown</span>}
                            </td>
                            <td>
                                <button
                                    className="btn btn-xs btn-outline"
                                    onClick={() => onPreview(user.email)}
                                >
                                    Preview
                                </button>
                            </td>
                        </tr>
                    ))}
                </tbody>
            </table>
        </div>
    );
}
