import React from 'react';
import { Handle, Position } from '@xyflow/react';

export default function CustomNode({ data }) {
    // If we have an injected style from data, use it, else default to slate
    const bg = data?.bg || '#1e293b';
    const border = data?.border || '#334155';

    return (
        <div 
            className="flex flex-col text-left relative text-white rounded-xl shadow-lg transition-transform hover:scale-[1.02]"
            style={{ 
                background: bg, 
                border: `1px solid ${border}`, 
                width: '280px', 
                minHeight: '150px',
                padding: '16px'
            }}
        >
            <Handle type="target" position={Position.Left} className="w-2.5 h-2.5 !bg-blue-400 !border-slate-800" />
            
            <div className="font-bold text-base uppercase tracking-wide border-b border-white/20 pb-2 mb-2">
                {data.label}
            </div>
            
            <div className="text-xs leading-relaxed whitespace-pre-wrap opacity-90 flex-grow">
                {data.details}
            </div>
            
            {data.technologies && (
                <div className="mt-3 flex flex-wrap gap-1.5">
                    {data.technologies.split(',').map((tech, i) => (
                        <span key={i} className="px-2 py-1 text-[10px] font-medium bg-white/20 rounded-md whitespace-nowrap shadow-sm border border-white/5">
                            {tech.trim()}
                        </span>
                    ))}
                </div>
            )}

            <Handle type="source" position={Position.Right} className="w-2.5 h-2.5 !bg-emerald-400 !border-slate-800" />
        </div>
    );
}
