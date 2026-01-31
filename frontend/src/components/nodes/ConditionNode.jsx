import { Handle, Position } from '@xyflow/react';
import { useState } from 'react';

export default function ConditionNode({ data, isConnectable }) {
    const [keyword, setKeyword] = useState(data.keyword || '');

    const handleChange = (e) => {
        setKeyword(e.target.value);
        data.onChange?.(e.target.value);
    };

    return (
        <div className="node condition-node">
            <Handle
                type="target"
                position={Position.Top}
                id="input"
                isConnectable={isConnectable}
            />
            <div className="node-header">
                <span className="node-title">Keyword Condition</span>
            </div>
            <div className="node-content">
                <label>Check for keyword:</label>
                <input
                    type="text"
                    placeholder="e.g., help"
                    value={keyword}
                    onChange={handleChange}
                />
            </div>
            <div className="condition-handles">
                <div className="handle-label true-label">TRUE</div>
                <div className="handle-label false-label">FALSE</div>
            </div>
            <Handle
                type="source"
                position={Position.Bottom}
                id="true"
                isConnectable={isConnectable}
                style={{ left: '30%' }}
                className="true-handle"
            />
            <Handle
                type="source"
                position={Position.Bottom}
                id="false"
                isConnectable={isConnectable}
                style={{ left: '70%' }}
                className="false-handle"
            />
        </div>
    );
}
