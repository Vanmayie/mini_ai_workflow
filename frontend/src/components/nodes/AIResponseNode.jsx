import { Handle, Position } from '@xyflow/react';

export default function AIResponseNode({ data, isConnectable }) {
    return (
        <div className="node ai-response-node">
            <Handle
                type="target"
                position={Position.Top}
                id="input"
                isConnectable={isConnectable}
            />
            <div className="node-header">
                <span className="node-title">AI Response</span>
            </div>
            <div className="node-content">
                {data.response ? (
                    <div className="response-display">{data.response}</div>
                ) : (
                    <div className="response-placeholder">AI will generate response here...</div>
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
