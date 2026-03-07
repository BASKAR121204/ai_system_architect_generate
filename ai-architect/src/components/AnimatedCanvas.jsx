import React, { useEffect, useState, useMemo } from 'react';
import { ReactFlow, Background, Controls, MiniMap, Panel, useNodesState, useEdgesState, MarkerType } from '@xyflow/react';
import { getLayoutedElements } from '../utils/layout';
import CustomNode from './CustomNode';

export default function AnimatedCanvas({ data }) {
    const [nodes, setNodes, onNodesChange] = useNodesState([]);
    const [edges, setEdges, onEdgesChange] = useEdgesState([]);
    const nodeTypes = useMemo(() => ({ custom: CustomNode }), []);

    useEffect(() => {
        if (!data) return;

        // Process data to add styles and layout
        const validNodes = (data.nodes || []).map(n => {
            let bg = '#1e293b'; 
            let border = '#334155'; 

            switch (n.type?.toLowerCase()) {
                case 'planning': bg = '#4c1d95'; border = '#8b5cf6'; break;
                case 'setup': bg = '#1e293b'; border = '#94a3b8'; break;
                case 'database': bg = '#064e3b'; border = '#10b981'; break;
                case 'backend': bg = '#312e81'; border = '#6366f1'; break;
                case 'frontend': bg = '#1e3a8a'; border = '#3b82f6'; break;
                case 'testing': bg = '#881337'; border = '#f43f5e'; break;
                case 'deployment': bg = '#451a03'; border = '#f59e0b'; break;
                default: break;
            }

            return {
                ...n,
                type: 'custom',
                data: {
                    ...n.data,
                    label: n.label || n.data?.label,
                    details: n.data?.details || "No details provided.",
                    technologies: n.data?.technologies || "",
                    bg: bg,
                    border: border
                },
                style: {
                    padding: 0
                }
            };
        });

        const validEdges = (data.edges || []).map(e => ({
            ...e,
            type: 'default',
            markerEnd: { type: MarkerType.ArrowClosed, color: '#ffffff' },
            style: { stroke: '#ffffff', strokeWidth: 2 },
            labelStyle: { fill: '#f1f5f9', fontWeight: 500 },
            labelBgStyle: { fill: '#1e293b', stroke: '#334155', strokeWidth: 1 },
            labelBgBorderRadius: 4,
            animated: true,
        }));

        try {
            const { nodes: layoutedNodes, edges: layoutedEdges } = getLayoutedElements(validNodes, validEdges, 'LR');
            setNodes(layoutedNodes);
            setEdges(layoutedEdges);
        } catch (err) {
            console.error("Layout error", err);
        }

    }, [data, setNodes, setEdges]);

    return (
        <ReactFlow
            nodes={nodes}
            edges={edges}
            onNodesChange={onNodesChange}
            onEdgesChange={onEdgesChange}
            nodeTypes={nodeTypes}
            fitView
            attributionPosition="bottom-right"
            className="w-full h-full"
        >
            <Background gap={20} size={1} color="rgba(255,255,255, 0.05)" />
            <Controls className="!bg-slate-800 !border-white/10 !fill-white" />
            <MiniMap
                className="!bg-slate-800 !border-white/10"
                nodeColor={(n) => n.style?.background || '#334155'}
                maskColor="rgba(0, 0, 0, 0.6)"
            />
        </ReactFlow>
    );
}
