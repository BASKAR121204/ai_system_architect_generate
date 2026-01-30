import React, { useState, useCallback } from 'react';
import { model } from './services/geminiService';
import mammoth from 'mammoth';
import './index.css';
import { getLayoutedElements } from './utils/layout';
import { ReactFlow, Background, Controls, MiniMap, Panel, useNodesState, useEdgesState, ReactFlowProvider, MarkerType } from '@xyflow/react';
import '@xyflow/react/dist/style.css';

import Layout from './components/Layout';
import Header from './components/Header';
import LoadingOverlay from './components/LoadingOverlay';

import Sidebar from './components/Sidebar';
import { chatWithNodeContext } from './services/geminiService';

function AppContent() {
  const [nodes, setNodes, onNodesChange] = useNodesState([]);
  const [edges, setEdges, onEdgesChange] = useEdgesState([]);
  const [loading, setLoading] = useState(false);
  const [selectedNode, setSelectedNode] = useState(null);
  const [isSidebarOpen, setIsSidebarOpen] = useState(false);

  // Unified function to handle different file formats
  const prepareDataForGemini = async (file) => {
    if (file.type === "application/vnd.openxmlformats-officedocument.wordprocessingml.document") {
      const arrayBuffer = await file.arrayBuffer();
      const result = await mammoth.extractRawText({ arrayBuffer });
      return result.value;
    }
    if (file.type === "text/plain") {
      return await file.text();
    }
    // PDF or generic binary handling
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

      const prompt = `
        You are an expert Senior Technical Project Manager and Architect. 
        Analyze this System Requirement Specification (SRS) and generate a **Project Implementation Roadmap**.
        
        The goal is to visualize the **start-to-finish lifecycle** of building this project.
        
        Return STRICT JSON format ONLY. 
        Structure: { "nodes": [], "edges": [] }
        
        Rules for NODES:
        - "id": unique string.
        - "label": Name of the Step (e.g., "Setup Repo", "Auth API", "Dashboard UI").
        - "type": categorize into: "planning", "setup", "frontend", "backend", "database", "deployment", "testing".
        - "data": { 
              "label": "Same as label",
              "details": "A detailed explanation of what needs to be done in this step. Be prescriptive.",
              "technologies": "Comma separated list of recommended libs/tools (e.g., React, Tailwind, Firebase)."
          }
        
        Rules for EDGES:
        - Connect the steps linearly from Start to Finish to show the dependency flow.
        - "label": (optional) transition action.
        - "animated": true.
        
        Focus on value-add steps. Group logical units. The roadmap should look like a guide for a developer.
      `;

      const result = await model.generateContent([prompt, inputContent]);
      const rawResponse = result.response.text();
      const cleanJson = rawResponse.replace(/```json|```/g, "").trim();

      let data;
      try {
        data = JSON.parse(cleanJson);
      } catch (parseError) {
        console.error("JSON Parse failed", parseError, rawResponse);
        throw new Error("Failed to parse AI response.");
      }

      // Map types to styles/colors for the dark theme (Tailwind Palette)
      const validNodes = (data.nodes || []).map(n => {
        let bg = '#1e293b'; // slate-800
        let border = '#334155'; // slate-700

        // Colors derived from Tailwind standard palette for Roadmap Steps
        switch (n.type?.toLowerCase()) {
          case 'planning': bg = '#4c1d95'; border = '#8b5cf6'; break; // violet
          case 'setup': bg = '#1e293b'; border = '#94a3b8'; break; // slate
          case 'database': bg = '#064e3b'; border = '#10b981'; break; // emerald
          case 'backend': bg = '#312e81'; border = '#6366f1'; break; // indigo
          case 'frontend': bg = '#1e3a8a'; border = '#3b82f6'; break; // blue
          case 'testing': bg = '#881337'; border = '#f43f5e'; break; // rose
          case 'deployment': bg = '#451a03'; border = '#f59e0b'; break; // amber
          default: break;
        }

        return {
          ...n,
          type: 'default',
          data: {
            ...n.data,
            label: n.label || n.data?.label,
            details: n.data?.details || "No details provided.",
            technologies: n.data?.technologies || ""
          },
          style: {
            background: bg,
            color: '#f8fafc', // slate-50
            border: `1px solid ${border}`,
            width: 220,
            fontSize: '14px',
            borderRadius: '8px',
            boxShadow: '0 4px 6px -1px rgba(0, 0, 0, 0.3)',
          }
        };
      });

      const validEdges = (data.edges || []).map(e => ({
        ...e,
        type: 'default', // Fallback to default (Bezier) for guaranteed rendering
        markerEnd: { type: MarkerType.ArrowClosed, color: '#ffffff' },
        style: { stroke: '#ffffff', strokeWidth: 2 },
        labelStyle: { fill: '#f1f5f9', fontWeight: 500 },
        labelBgStyle: { fill: '#1e293b', stroke: '#334155', strokeWidth: 1 },
        labelBgBorderRadius: 4,
        animated: true, // Force animation to see if path exists
      }));

      // Use LR (Left-Right) implicitly from the updated layout util default or pass it explicitly if needed
      const { nodes: layoutedNodes, edges: layoutedEdges } = getLayoutedElements(validNodes, validEdges, 'LR');

      setNodes(layoutedNodes);
      setEdges(layoutedEdges);

    } catch (error) {
      console.error("Analysis Error:", error);
      alert(`Could not analyze file: ${error.message}`);
    } finally {
      setLoading(false);
    }
  };

  const onNodeClick = useCallback((event, node) => {
    setSelectedNode(node);
    setIsSidebarOpen(true);
  }, []);

  const handleDownload = useCallback(() => {
    const defaultViewport = { x: 0, y: 0, zoom: 1 };

    // Select the flow element
    const flowElement = document.querySelector('.react-flow');
    if (!flowElement) return;

    import('html-to-image').then((htmlToImage) => {
      htmlToImage.toPng(flowElement, {
        backgroundColor: '#0f172a', // Match background color matches Tailwind slate-900
        quality: 1,
        pixelRatio: 2, // Retain high quality
      })
        .then((dataUrl) => {
          const link = document.createElement('a');
          link.download = 'project-roadmap.png';
          link.href = dataUrl;
          link.click();
        })
        .catch((err) => {
          console.error('Failed to export image', err);
          alert('Could not export image. Please try again.');
        });
    });
  }, []);

  return (
    <Layout>
      {loading && <LoadingOverlay />}

      <Header onUpload={handleFileUpload} loading={loading} />

      <main className="flex-grow relative flex bg-[#0f172a]">
        <div className={`flex-grow transition-all duration-300 ${isSidebarOpen ? 'mr-[450px]' : ''}`}>
          <ReactFlow
            nodes={nodes}
            edges={edges}
            onNodesChange={onNodesChange}
            onEdgesChange={onEdgesChange}
            onNodeClick={onNodeClick}
            fitView
            attributionPosition="bottom-right"
          >
            <Background gap={20} size={1} color="rgba(255,255,255, 0.1)" />
            <Controls className="!bg-slate-800 !border-white/10 !fill-white" />

            <MiniMap
              className="!bg-slate-800 !border-white/10"
              nodeColor={(n) => {
                if (n.style?.background) return n.style.background;
                return '#334155';
              }}
              maskColor="rgba(0, 0, 0, 0.6)"
            />

            <Panel position="top-right">
              {nodes.length > 0 && (
                <button
                  onClick={handleDownload}
                  className="
                            flex items-center gap-2 px-4 py-2 
                            bg-slate-800/80 backdrop-blur-md border border-white/10 
                            rounded-lg text-slate-200 text-sm font-medium
                            hover:bg-slate-700 transition-colors shadow-lg
                        "
                >
                  <svg className="w-4 h-4" style={{ width: '16px', height: '16px' }} fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 16v1a3 3 0 003 3h10a3 3 0 003-3v-1m-4-4l-4-4m0 0l-4 4m4-4v12" /></svg>
                  Export Roadmap
                </button>
              )}
            </Panel>
          </ReactFlow>
        </div>

        <Sidebar
          node={selectedNode}
          isOpen={isSidebarOpen}
          onClose={() => setIsSidebarOpen(false)}
          onChat={chatWithNodeContext}
        />
      </main>
    </Layout>
  );
}

export default function App() {
  return (
    <ReactFlowProvider>
      <AppContent />
    </ReactFlowProvider>
  );
}