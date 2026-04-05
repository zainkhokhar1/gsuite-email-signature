export default function StatCard({ title, value, icon, colorClass = 'bg-primary' }) {
    return (
        <div className={`card ${colorClass} text-primary-content shadow`}>
            <div className="card-body p-5">
                <div className="flex items-center justify-between">
                    <span className="text-3xl">{icon}</span>
                    <span className="text-4xl font-bold">{value ?? <span className="loading loading-spinner loading-sm" />}</span>
                </div>
                <p className="text-sm opacity-80 mt-1">{title}</p>
            </div>
        </div>
    );
}
