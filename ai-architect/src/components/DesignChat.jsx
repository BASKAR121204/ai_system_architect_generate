import React, { useState, useRef, useEffect } from 'react';
import ReactMarkdown from 'react-markdown';
import remarkGfm from 'remark-gfm';
import { generateDesignMapFromPrompt, modifyDesignMap } from '../services/geminiService';

export default function DesignChat({ isSidebarMode, onGeneratePlan, currentPlan }) {
    const [input, setInput] = useState('');
    const [messages, setMessages] = useState([]);
    const [loading, setLoading] = useState(false);
    const messagesEndRef = useRef(null);

    const scrollToBottom = () => {
        messagesEndRef.current?.scrollIntoView({ behavior: "smooth" });
    };

    useEffect(() => {
        if (isSidebarMode) scrollToBottom();
    }, [messages, isSidebarMode]);

    const handleSend = async (e) => {
        e?.preventDefault();
        if (!input.trim() || loading) return;

        const userMsg = { role: 'user', text: input };
        setMessages(prev => [...prev, userMsg]);
        setLoading(true);
        const currentInput = input;
        setInput('');

        try {
            let data;
            if (!isSidebarMode && onGeneratePlan) {
                data = await generateDesignMapFromPrompt(currentInput);
                setMessages(prev => [...prev, { role: 'model', text: 'I have generated an architectural roadmap based on your request. Let me know if you want to modify anything!' }]);
                onGeneratePlan(data);
            } else {
                data = await modifyDesignMap(currentPlan, currentInput);
                setMessages(prev => [...prev, { role: 'model', text: 'I have updated the roadmap as you requested. Take a look!' }]);
                if (onGeneratePlan) onGeneratePlan(data);
            }
        } catch (error) {
            console.error("Gemini Error:", error);
            setMessages(prev => [...prev, { role: 'model', text: 'Sorry, I encountered an error generating the architecture. Please try again or rephrase. Ensure your request is clear.' }]);
        } finally {
            setLoading(false);
        }
    };

    if (!isSidebarMode) {
        return (
            <div className="flex-1 flex flex-col items-center justify-center -mt-20 w-full animate-in fade-in duration-500">
                <div className="text-center mb-8">
                    <h2 className="text-4xl font-serif text-slate-200 flex items-center justify-center gap-3">
                        <svg className="w-8 h-8 text-orange-400 animate-pulse drop-shadow-[0_0_15px_rgba(251,146,60,0.5)]" fill="currentColor" viewBox="0 0 24 24">
                            <path d="M12 2L15.09 8.26L22 9.27L17 14.14L18.18 21.02L12 17.77L5.82 21.02L7 14.14L2 9.27L8.91 8.26L12 2Z"></path>
                        </svg>
                        Design your Architecture
                    </h2>
                </div>
                
                <div className="w-full max-w-2xl bg-[#2a2a2a]/80 backdrop-blur-md rounded-2xl p-4 shadow-2xl border border-white/10 transition-all focus-within:ring-2 focus-within:ring-blue-500/50 focus-within:border-blue-500/50">
                    <form onSubmit={handleSend} className="flex flex-col gap-4">
                        <input 
                            value={input}
                            onChange={(e) => setInput(e.target.value)}
                            disabled={loading}
                            className="w-full bg-transparent border-none text-white text-lg placeholder-slate-500 focus:outline-none focus:ring-0 ml-2"
                            placeholder="Describe your project idea, features, or stack..."
                        />
                        <div className="flex justify-between items-center mt-4 text-slate-400">
                            <button 
                                type="button"
                                className="p-2 hover:bg-white/10 rounded-lg transition-colors"
                            >
                                <svg className="w-5 h-5" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 4v16m8-8H4" /></svg>
                            </button>
                            <div className="flex items-center gap-2">
                                <span className="text-sm bg-white/5 px-3 py-1.5 rounded-lg cursor-pointer hover:bg-white/10 transition flex items-center gap-2">
                                    Gemini 2.5 Flash <svg className="w-3 h-3" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 9l-7 7-7-7" /></svg>
                                </span>
                                <button type="submit" disabled={!input.trim() || loading} className="p-2 bg-blue-600 hover:bg-blue-500 disabled:opacity-50 text-white rounded-lg transition-colors shadow-lg shadow-blue-500/20">
                                   <svg className="w-5 h-5" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M14 5l7 7m0 0l-7 7m7-7H3" /></svg>
                                </button>
                            </div>
                        </div>
                    </form>
                </div>
                
                <div className="flex gap-3 mt-6 opacity-80">
                    <button onClick={() => setInput("Build a Fullstack E-Commerce App with Next.js and Stripe")} className="px-4 py-2 rounded-full border border-white/10 bg-white/5 hover:bg-white/10 hover:opacity-100 text-sm flex items-center gap-2 transition-all">
                        <svg className="w-4 h-4 text-blue-400" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M13 10V3L4 14h7v7l9-11h-7z" /></svg>
                        E-Commerce App
                    </button>
                    <button onClick={() => setInput("Design a scalable real-time chat architecture")} className="px-4 py-2 rounded-full border border-white/10 bg-white/5 hover:bg-white/10 hover:opacity-100 text-sm flex items-center gap-2 transition-all">
                        <svg className="w-4 h-4 text-purple-400" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M8 12h.01M12 12h.01M16 12h.01M21 12c0 4.418-4.03 8-9 8a9.863 9.863 0 01-4.255-.949L3 20l1.395-3.72C3.512 15.042 3 13.574 3 12c0-4.418 4.03-8 9-8s9 3.582 9 8z" /></svg>
                        Real-time Chat
                    </button>
                    <button onClick={() => setInput("Plan a microservices backend for a ride-sharing clone")} className="px-4 py-2 rounded-full border border-white/10 bg-white/5 hover:bg-white/10 hover:opacity-100 text-sm flex items-center gap-2 transition-all">
                        <svg className="w-4 h-4 text-emerald-400" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 11H5m14 0a2 2 0 012 2v6a2 2 0 01-2 2H5a2 2 0 01-2-2v-6a2 2 0 012-2m14 0V9a2 2 0 00-2-2M5 11V9a2 2 0 012-2m0 0V5a2 2 0 012-2h6a2 2 0 012 2v2M7 7h10" /></svg>
                        Microservices
                    </button>
                </div>
            </div>
        );
    }

    // Sidebar Mode
    return (
        <div className="w-[450px] border-r border-white/10 bg-slate-900/95 backdrop-blur-xl flex flex-col h-full shadow-2xl z-10 animate-in slide-in-from-left duration-500">
            <div className="p-4 border-b border-white/10 font-medium flex items-center gap-2 bg-slate-800/50">
                <svg className="w-5 h-5 text-orange-400" fill="currentColor" viewBox="0 0 24 24">
                    <path d="M12 2L15.09 8.26L22 9.27L17 14.14L18.18 21.02L12 17.77L5.82 21.02L7 14.14L2 9.27L8.91 8.26L12 2Z"></path>
                </svg>
                AI Architect Chat
            </div>
            
            <div className="flex-1 p-4 overflow-y-auto space-y-4 custom-scrollbar">
                {messages.length === 0 && (
                     <div className="text-center py-8 text-slate-500 text-sm">
                         Describe how you want to adjust the roadmap.
                     </div>
                )}
                
                {messages.map((msg, idx) => (
                    <div key={idx} className={`flex ${msg.role === 'user' ? 'justify-end' : 'justify-start'}`}>
                        <div className={`max-w-[85%] rounded-2xl px-4 py-2.5 text-sm ${msg.role === 'user'
                                ? 'bg-blue-600 text-white rounded-br-none'
                                : 'bg-slate-700 text-slate-200 rounded-bl-none'
                            }`}>
                             {msg.role === 'model' ? (
                                <div className="markdown-body">
                                    <ReactMarkdown remarkPlugins={[remarkGfm]}>
                                        {msg.text}
                                    </ReactMarkdown>
                                </div>
                            ) : (
                                msg.text
                            )}
                        </div>
                    </div>
                ))}
                
                {loading && (
                    <div className="flex justify-start">
                        <div className="bg-slate-800 rounded-2xl rounded-bl-none px-4 py-3 flex gap-1">
                            <div className="w-2 h-2 bg-slate-500 rounded-full animate-bounce"></div>
                            <div className="w-2 h-2 bg-slate-500 rounded-full animate-bounce [animation-delay:0.2s]"></div>
                            <div className="w-2 h-2 bg-slate-500 rounded-full animate-bounce [animation-delay:0.4s]"></div>
                        </div>
                    </div>
                )}
                <div ref={messagesEndRef} />
            </div>
            
            <div className="p-4 border-t border-white/10 bg-slate-800/80">
                <form onSubmit={handleSend} className="relative">
                    <input 
                        value={input}
                        onChange={e => setInput(e.target.value)}
                        disabled={loading}
                        className="w-full bg-slate-900/80 border border-white/10 rounded-lg pl-4 pr-12 py-3 text-sm text-white placeholder-slate-500 focus:outline-none focus:ring-1 focus:ring-blue-500 transition-all" 
                        placeholder="Modify the plan (e.g., 'Add a Redis cache')" 
                    />
                    <button
                        type="submit"
                        disabled={!input.trim() || loading}
                        className="absolute right-2 top-2 p-1.5 bg-blue-600 hover:bg-blue-500 text-white rounded-md disabled:opacity-50 transition-colors"
                    >
                        <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 19l9 2-9-18-9 18 9-2zm0 0v-8" /></svg>
                    </button>
                </form>
            </div>
        </div>
    );
}
