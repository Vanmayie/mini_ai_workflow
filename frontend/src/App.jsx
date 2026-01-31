import { useState, useCallback, useMemo } from 'react';
import {
  ReactFlow,
  Controls,
  Background,
  MiniMap,
  addEdge,
  useNodesState,
  useEdgesState,
} from '@xyflow/react';
import '@xyflow/react/dist/style.css';
import axios from 'axios';

import {
  UserInputNode,
  ConditionNode,
  AIResponseNode,
  WebhookNode,
  EndNode,
} from './components/nodes';

import './App.css';

const initialNodes = [
  {
    id: 'user-input',
    type: 'userInput',
    position: { x: 450, y: 30 },
    data: { message: '', onChange: null },
  },
  {
    id: 'condition',
    type: 'condition',
    position: { x: 450, y: 170 },
    data: { keyword: 'help', onChange: null },
  },
  {
    id: 'ai-response-true',
    type: 'aiResponse',
    position: { x: 180, y: 340 },
    data: { response: '', path: 'true' },
  },
  {
    id: 'ai-response-false',
    type: 'aiResponse',
    position: { x: 720, y: 340 },
    data: { response: '', path: 'false' },
  },
  {
    id: 'webhook',
    type: 'webhook',
    position: { x: 180, y: 500 },
    data: { webhookUrl: 'http://localhost:3001/webhook-test', onChange: null, status: null },
  },
  {
    id: 'end-true',
    type: 'end',
    position: { x: 180, y: 660 },
    data: { result: '', path: 'true' },
  },
  {
    id: 'end-false',
    type: 'end',
    position: { x: 720, y: 500 },
    data: { result: '', path: 'false' },
  },
];


const initialEdges = [
  { id: 'e1', source: 'user-input', target: 'condition', sourceHandle: 'output', targetHandle: 'input', animated: true },
  { id: 'e2', source: 'condition', target: 'ai-response-true', sourceHandle: 'true', targetHandle: 'input', animated: true, style: { stroke: '#22c55e' }, label: 'TRUE' },
  { id: 'e3', source: 'condition', target: 'ai-response-false', sourceHandle: 'false', targetHandle: 'input', animated: true, style: { stroke: '#ef4444' }, label: 'FALSE' },
  { id: 'e4', source: 'ai-response-true', target: 'webhook', sourceHandle: 'output', targetHandle: 'input', animated: true },
  { id: 'e5', source: 'webhook', target: 'end-true', sourceHandle: 'output', targetHandle: 'input', animated: true },
  { id: 'e6', source: 'ai-response-false', target: 'end-false', sourceHandle: 'output', targetHandle: 'input', animated: true },
];

const API_URL = 'http://localhost:3001';

function App() {
  const [nodes, setNodes, onNodesChange] = useNodesState(initialNodes);
  const [edges, setEdges, onEdgesChange] = useEdgesState(initialEdges);
  const [isExecuting, setIsExecuting] = useState(false);
  const [executionLog, setExecutionLog] = useState([]);

  // Create node data with onChange handlers
  const nodesWithHandlers = useMemo(() => {
    return nodes.map(node => {
      if (node.type === 'userInput') {
        return {
          ...node,
          data: {
            ...node.data,
            onChange: (value) => {
              setNodes(nds => nds.map(n =>
                n.id === node.id ? { ...n, data: { ...n.data, message: value } } : n
              ));
            }
          }
        };
      }
      if (node.type === 'condition') {
        return {
          ...node,
          data: {
            ...node.data,
            onChange: (value) => {
              setNodes(nds => nds.map(n =>
                n.id === node.id ? { ...n, data: { ...n.data, keyword: value } } : n
              ));
            }
          }
        };
      }
      if (node.type === 'webhook') {
        return {
          ...node,
          data: {
            ...node.data,
            onChange: (value) => {
              setNodes(nds => nds.map(n =>
                n.id === node.id ? { ...n, data: { ...n.data, webhookUrl: value } } : n
              ));
            }
          }
        };
      }
      return node;
    });
  }, [nodes, setNodes]);

  const nodeTypes = useMemo(() => ({
    userInput: UserInputNode,
    condition: ConditionNode,
    aiResponse: AIResponseNode,
    webhook: WebhookNode,
    end: EndNode,
  }), []);

  const onConnect = useCallback((params) => {
    setEdges((eds) => addEdge({ ...params, animated: true }, eds));
  }, [setEdges]);

  const addLog = (message) => {
    setExecutionLog(prev => [...prev, `[${new Date().toLocaleTimeString()}] ${message}`]);
  };

  const clearResults = () => {
    setNodes(nds => nds.map(node => {
      if (node.type === 'aiResponse') {
        return { ...node, data: { ...node.data, response: '' } };
      }
      if (node.type === 'webhook') {
        return { ...node, data: { ...node.data, status: null } };
      }
      if (node.type === 'end') {
        return { ...node, data: { ...node.data, result: '' } };
      }
      return node;
    }));
    setExecutionLog([]);
  };

  const executeFlow = async () => {
    clearResults();
    setIsExecuting(true);
    addLog('[START] Starting flow execution...');

    // Get current values from nodes
    const userInputNode = nodes.find(n => n.id === 'user-input');
    const conditionNode = nodes.find(n => n.id === 'condition');
    const webhookNode = nodes.find(n => n.id === 'webhook');

    const flowData = {
      nodes: nodes.map(n => ({
        id: n.id,
        type: n.type,
        data: n.data,
      })),
      edges: edges,
      inputData: {
        userMessage: userInputNode?.data?.message || '',
        keyword: conditionNode?.data?.keyword || '',
        webhookUrl: webhookNode?.data?.webhookUrl || '',
      }
    };

    try {
      addLog(`[INPUT] User message: "${flowData.inputData.userMessage}"`);
      addLog(`[INPUT] Checking for keyword: "${flowData.inputData.keyword}"`);

      const response = await axios.post(`${API_URL}/execute`, flowData);
      const result = response.data;

      addLog(`[RESULT] Condition result: ${result.conditionResult ? 'TRUE' : 'FALSE'}`);
      addLog(`[AI] AI Response: "${result.aiResponse}"`);

      // Update nodes with results
      setNodes(nds => nds.map(node => {
        if (node.id === 'ai-response-true' && result.conditionResult) {
          return { ...node, data: { ...node.data, response: result.aiResponse } };
        }
        if (node.id === 'ai-response-false' && !result.conditionResult) {
          return { ...node, data: { ...node.data, response: result.aiResponse } };
        }
        if (node.id === 'webhook' && result.conditionResult) {
          addLog(result.webhookCalled ? '[WEBHOOK] Webhook called successfully!' : '[ERROR] Webhook call failed');
          return { ...node, data: { ...node.data, status: result.webhookCalled ? 'success' : 'error' } };
        }
        if (node.id === 'end-true' && result.conditionResult) {
          return { ...node, data: { ...node.data, result: result.finalResponse } };
        }
        if (node.id === 'end-false' && !result.conditionResult) {
          return { ...node, data: { ...node.data, result: result.finalResponse } };
        }
        return node;
      }));

      addLog(`[DONE] Flow completed! Path: ${result.conditionResult ? 'TRUE (with webhook)' : 'FALSE (no webhook)'}`);

    } catch (error) {
      addLog(`[ERROR] Error: ${error.message}`);
      console.error('Execution error:', error);
    } finally {
      setIsExecuting(false);
    }
  };

  return (
    <div className="app">
      <header className="header">
        <h1>Mini AI Workflow Builder</h1>
        <div className="header-actions">
          <button
            className="execute-btn"
            onClick={executeFlow}
            disabled={isExecuting}
          >
            {isExecuting ? 'Executing...' : 'Execute Flow'}
          </button>
          <button className="clear-btn" onClick={clearResults}>
            Clear Results
          </button>
        </div>
      </header>

      <div className="main-container">
        <div className="flow-container">
          <ReactFlow
            nodes={nodesWithHandlers}
            edges={edges}
            onNodesChange={onNodesChange}
            onEdgesChange={onEdgesChange}
            onConnect={onConnect}
            nodeTypes={nodeTypes}
            fitView
            attributionPosition="bottom-right"
          >
            <Controls />
            <MiniMap
              nodeColor={(node) => {
                switch (node.type) {
                  case 'userInput': return '#8b7355';
                  case 'condition': return '#d4a84b';
                  case 'aiResponse': return '#9a7a5c';
                  case 'webhook': return '#6a8a70';
                  case 'end': return '#c45c3e';
                  default: return '#a8a098';
                }
              }}
              maskColor="rgba(250, 249, 247, 0.85)"
            />
            <Background variant="dots" gap={20} size={1} color="#d8d4ce" />
          </ReactFlow>
        </div>

        <div className="log-panel">
          <h3>Execution Log</h3>
          <div className="log-content">
            {executionLog.length === 0 ? (
              <p className="log-placeholder">Click "Execute Flow" to see logs...</p>
            ) : (
              executionLog.map((log, index) => (
                <div key={index} className="log-entry">{log}</div>
              ))
            )}
          </div>
        </div>
      </div>
    </div>
  );
}

export default App;
