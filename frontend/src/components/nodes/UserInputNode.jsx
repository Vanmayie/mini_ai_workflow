import { Handle, Position } from '@xyflow/react';
import { useState } from 'react';

export default function UserInputNode({ data, isConnectable }) {
  const [message, setMessage] = useState(data.message || '');

  const handleChange = (e) => {
    setMessage(e.target.value);
    data.onChange?.(e.target.value);
  };

  return (
    <div className="node user-input-node">
      <div className="node-header">
        <span className="node-title">User Input</span>
      </div>
      <div className="node-content">
        <textarea
          placeholder="Enter user message..."
          value={message}
          onChange={handleChange}
          rows={3}
        />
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
