import React from 'react';
import { ReactFlow, Background, Controls } from '@xyflow/react';
import '@xyflow/react/dist/style.css';

export default function FlowCanvas({ nodes, edges }) {
  return (
    <div style={{ width: '100%', height: '70vh', background: '#f9f9f9' }}>
      <ReactFlow nodes={nodes} edges={edges} fitView>
        <Background variant="dots" gap={12} size={1} />
        <Controls />
      </ReactFlow>
    </div>
  );
}