import SignaturePreview from './SignaturePreview';

export default function TemplateCard({ template, onEdit, onDelete, onDeploy }) {
    return (
        <div className="card bg-base-200 shadow">
            <div className="card-body p-4">
                <h3 className="font-semibold text-base">{template.name}</h3>
                <p className="text-xs opacity-50 mb-2">{new Date(template.createdAt).toLocaleDateString()}</p>
                <SignaturePreview html={template.html} height="120px" />
                <div className="flex gap-2 mt-3">
                    <button className="btn btn-xs btn-primary flex-1" onClick={() => onDeploy(template)}>Deploy</button>
                    <button className="btn btn-xs btn-ghost flex-1" onClick={() => onEdit(template)}>Edit</button>
                    <button className="btn btn-xs btn-error btn-outline" onClick={() => onDelete(template.id)}>✕</button>
                </div>
            </div>
        </div>
    );
}
