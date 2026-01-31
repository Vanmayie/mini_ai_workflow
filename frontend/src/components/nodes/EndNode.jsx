import { Handle, Position } from '@xyflow/react';

export default function EndNode({ data, isConnectable }) {
    return (
        <div className="node end-node">
            <Handle
                type="target"
                position={Position.Top}
                id="input"
                isConnectable={isConnectable}
            />
            <div className="node-header">
                <span className="node-title">End</span>
            </div>
            <div className="node-content">
                {data.result ? (
                    <div className="result-display">{data.result}</div>
                ) : (
                    <div className="result-placeholder">Final result appears here...</div>
                )}
            </div>
        </div>
    );
}
