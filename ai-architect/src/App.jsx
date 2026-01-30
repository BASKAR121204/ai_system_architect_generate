import React, { useState } from 'react';
import { model } from './services/geminiService';
import FlowCanvas from './components/FlowCanvas';
import mammoth from 'mammoth'; // Essential for .docx support
import './index.css';
import { getLayoutedElements } from './utils/layout';
import { ReactFlow, Background, Controls, MiniMap,Panel, useNodesState, useEdgesState, ReactFlowProvider } from '@xyflow/react';

function App() {
  const [nodes, setNodes] = useState([]);
  const [edges, setEdges] = useState([]);
  const [loading, setLoading] = useState(false);

  // Unified function to handle different file formats
  const prepareDataForGemini = async (file) => {
    // 1. Process Word Documents (.docx)
    if (file.type === "application/vnd.openxmlformats-officedocument.wordprocessingml.document") {
      const arrayBuffer = await file.arrayBuffer();
      const result = await mammoth.extractRawText({ arrayBuffer });
      return result.value; // Returns plain text string
    }

    // 2. Process Plain Text (.txt)
    if (file.type === "text/plain") {
      return await file.text();
    }

    // 3. Process PDFs (Send as native file part)
    const base64Data = await new Promise((resolve) => {
      const reader = new FileReader();
      reader.onloadend = () => resolve(reader.result.split(',')[1]);
      reader.readAsDataURL(file);
    });
    return { inlineData: { data: base64Data, mimeType: file.type } };
  };

  const handleFileUpload = async (e) => {
    const file = e.target.files[0];
    if (!file) return;

    setLoading(true);
    try {
      const inputContent = await prepareDataForGemini(file);
      
      const prompt = `Analyze this SRS and generate a React Flow architecture diagram. 
      Return ONLY a JSON object with 'nodes' and 'edges'.`;

      // Call the API with the processed content
      const result = await model.generateContent([prompt, inputContent]);
      const rawResponse = result.response.text();

      // Remove markdown formatting to prevent JSON parse errors
      const cleanJson = rawResponse.replace(/```json|```/g, "").trim();
      const data = JSON.parse(cleanJson);
     const { nodes: layoutedNodes, edges: layoutedEdges } = getLayoutedElements( data.nodes,
     data.edges);
     setNodes(layoutedNodes);
     setEdges(layoutedEdges);
      // setNodes(data.nodes || []);
      // setEdges(data.edges || []);
    } catch (error) {
      console.error("Analysis Error:", error);
      alert(`Could not analyze file: ${error.message}`);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="app-container">
      <header className="app-header">
        <h1>AI Architect Pro</h1>
        <div className="upload-wrapper">
          <input type="file" accept=".pdf,.txt,.docx" onChange={handleFileUpload} id="srs-upload" hidden />
          <label htmlFor="srs-upload" className="upload-btn">
            {loading ? "Architecting..." : "Upload SRS (PDF/DOCX/TXT)"}
          </label>
        </div>
      </header>
      <main className="canvas-area">
        <FlowCanvas nodes={nodes} edges={edges} />
      </main>
    </div>
  );
  <ReactFlow 
  nodes={nodes} 
  edges={edges} 
  onNodesChange={onNodesChange} 
  onEdgesChange={onEdgesChange} 
  fitView
 >
  <Background variant="dots" gap={12} size={1} />
  <Controls />
  <MiniMap 
    nodeColor={n => {
      // Professional touch: color the minimap dots based on node type
      if (n.type === 'database') return '#10b981'; // Green
      if (n.type === 'frontend') return '#3b82f6'; // Blue
      return '#d1d5db'; // Default grey
    }}
    maskColor="rgba(243, 244, 246, 0.7)" // Styling the "view" area
    style={{ height: 120 }}
    zoomable
    pannable
  />
  <Panel position="top-right">
    {nodes.length > 0 && <button onClick={onDownload} className="download-btn">Download PNG</button>}
  </Panel>
 </ReactFlow>
}


export default App;