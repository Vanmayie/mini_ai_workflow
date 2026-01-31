import { Handle, Position } from '@xyflow/react';
import { useState } from 'react';

export default function WebhookNode({ data, isConnectable }) {
    const [url, setUrl] = useState(data.webhookUrl || '');

    const handleChange = (e) => {
        setUrl(e.target.value);
        data.onChange?.(e.target.value);
    };

    return (
        <div className="node webhook-node">
            <Handle
                type="target"
                position={Position.Top}
                id="input"
                isConnectable={isConnectable}
            />
            <div className="node-header">
                <span className="node-title">Webhook</span>
            </div>
            <div className="node-content">
                <label>Webhook URL:</label>
                <input
                    type="text"
                    placeholder="https://webhook.site/..."
                    value={url}
                    onChange={handleChange}
                />
                {data.status && (
                    <div className={`webhook-status ${data.status}`}>
                        {data.status === 'success' ? 'Sent' : 'Failed'}
                    </div>
                )}
            </div>
            <Handle
                type="source"
                position={Position.Bottom}
                id="output"
                isConnectable={isConnectable}
            />
        </div>
    );
}
