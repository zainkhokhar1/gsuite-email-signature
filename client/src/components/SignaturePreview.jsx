// Wraps HTML in a minimal document that resets body margin/padding so the
// signature sits flush at the top with no white gap below it.
function wrapHtml(html) {
    return `<!DOCTYPE html><html><head><style>html,body{margin:0;padding:0;overflow:hidden;background:transparent;}</style></head><body>${html}</body></html>`;
}

export default function SignaturePreview({ html, height = '150px', scale = 1 }) {
    if (!html) {
        return (
            <div
                className="flex items-center justify-center bg-gray-50 rounded-xl border border-gray-100 text-xs text-gray-300"
                style={{ height }}
            >
                No preview
            </div>
        );
    }

    const srcDoc = wrapHtml(html);

    if (scale !== 1) {
        const visibleH = parseInt(height);
        const iframeH = Math.round(visibleH / scale);
        const iframeW = Math.round(100 / scale);
        return (
            <div
                style={{
                    height,
                    overflow: 'hidden',
                    borderRadius: '12px',
                    border: '1px solid #e5e7eb',
                    background: '#f8fafc',
                    position: 'relative',
                }}
            >
                <iframe
                    srcDoc={srcDoc}
                    title="Signature Preview"
                    sandbox=""
                    style={{
                        width: `${iframeW}%`,
                        height: `${iframeH}px`,
                        transform: `scale(${scale})`,
                        transformOrigin: 'top left',
                        border: 'none',
                        display: 'block',
                    }}
                />
            </div>
        );
    }

    return (
        <iframe
            srcDoc={srcDoc}
            className="w-full"
            style={{ height, display: 'block', border: 'none', background: 'transparent' }}
            title="Signature Preview"
            sandbox=""
        />
    );
}
