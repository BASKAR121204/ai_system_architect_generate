import React, { useState } from 'react';
import Header from '../components/Header';
import Layout from '../components/Layout';
import DesignChat from '../components/DesignChat';
import AnimatedCanvas from '../components/AnimatedCanvas';
import { ReactFlowProvider } from '@xyflow/react';

export default function DesignAIPage() {
    const [hasSRSPlan, setHasSRSPlan] = useState(false);
    const [canvasData, setCanvasData] = useState(null);

    const handleGeneratePlan = (data) => {
        setCanvasData(data);
        setHasSRSPlan(true);
    };

    return (
        <Layout>
            <Header onUpload={() => {}} loading={false} />
            
            <main className="flex-grow flex bg-[#0f172a] relative overflow-hidden text-slate-200">
                {!hasSRSPlan ? (
                    <DesignChat isSidebarMode={false} onGeneratePlan={handleGeneratePlan} currentPlan={canvasData} />
                ) : (
                    // Split Pane Mode
                    <div className="flex-1 flex w-full h-full">
                        <DesignChat isSidebarMode={true} onGeneratePlan={handleGeneratePlan} currentPlan={canvasData} />
                        
                        {/* Right canvas */}
                        <div className="flex-1 bg-slate-950 flex relative">
                            <ReactFlowProvider>
                                <AnimatedCanvas data={canvasData} />
                            </ReactFlowProvider>
                        </div>
                    </div>
                )}
            </main>
        </Layout>
    );
}
