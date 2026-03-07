import React, { useState, useRef, useEffect } from 'react';
import ReactMarkdown from 'react-markdown';
import remarkGfm from 'remark-gfm';

const TypewriterMessage = ({ text }) => {
    const [displayedText, setDisplayedText] = useState('');
    
    useEffect(() => {
        let i = 0;
        const timer = setInterval(() => {
            if (i < text.length) {
                setDisplayedText(prev => prev + text.charAt(i));
                i++;
            } else {
                clearInterval(timer);
            }
        }, 15);
        return () => clearInterval(timer);
    }, [text]);

    return (
        <div className="markdown-body">
            <ReactMarkdown remarkPlugins={[remarkGfm]}>
                {displayedText}
            </ReactMarkdown>
        </div>
    );
};

export default function Sidebar({ node, isOpen, onClose, onChat }) {
    const [input, setInput] = useState('');
    const [history, setHistory] = useState([]);
    const [loading, setLoading] = useState(false);
    const messagesEndRef = useRef(null);

    // Reset history when node changes
    useEffect(() => {
        setHistory([]);
        setInput('');
    }, [node?.id]);

    const scrollToBottom = () => {
        messagesEndRef.current?.scrollIntoView({ behavior: "smooth" });
    };

    useEffect(() => {
        scrollToBottom();
    }, [history, isOpen]);

    const handleSend = async (e) => {
        e.preventDefault();
        if (!input.trim() || loading) return;

        const userMsg = { role: 'user', text: input };
        setHistory(prev => [...prev, userMsg]);
        setLoading(true);
        setInput('');

        try {
            const response = await onChat(node, history, input);
            setHistory(prev => [...prev, { role: 'model', text: response }]);
        } catch (err) {
            setHistory(prev => [...prev, { role: 'error', text: "Failed to get response. Please try again." }]);
        } finally {
            setLoading(false);
        }
    };

    if (!isOpen) return null;

    return (
        <div className="fixed right-0 top-[73px] bottom-0 w-[450px] bg-slate-900/95 backdrop-blur-xl border-l border-white/10 shadow-2xl z-40 flex flex-col transition-transform duration-300 transform translate-x-0">
            {/* Header */}
            <div className="p-4 border-b border-white/10 flex justify-between items-center bg-slate-900/50">
                <div>
                    <h2 className="text-lg font-semibold text-white">{node?.data?.label || 'Step Details'}</h2>
                    <span className="text-xs text-blue-400 font-medium uppercase tracking-wider">{node?.type || 'Component'}</span>
                </div>
                <button onClick={onClose} className="p-2 hover:bg-white/10 rounded-full text-slate-400 hover:text-white transition-colors">
                    <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" /></svg>
                </button>
            </div>

            {/* Content Scroll Area */}
            <div className="flex-1 overflow-y-auto custom-scrollbar">

                {/* Node Details Section */}
                <div className="p-6 border-b border-white/10">
                    <h3 className="text-sm font-medium text-slate-400 mb-2">Description</h3>
                    <p className="text-slate-200 text-sm leading-relaxed whitespace-pre-wrap">
                        {node?.data?.details || "No detailed description available for this step."}
                    </p>

                    {node?.data?.technologies && (
                        <div className="mt-4">
                            <h3 className="text-sm font-medium text-slate-400 mb-2">Recommended Tech Stack</h3>
                            <div className="flex flex-wrap gap-2">
                                {node.data.technologies.split(',').map((tech, i) => (
                                    <span key={i} className="px-2 py-1 text-xs font-medium bg-indigo-500/20 text-indigo-300 border border-indigo-500/30 rounded-md">
                                        {tech.trim()}
                                    </span>
                                ))}
                            </div>
                        </div>
                    )}
                </div>

                {/* Chat Section */}
                <div className="flex flex-col h-[500px]"> {/* Fixed height for chat area or flex-grow? Let's treat Details as static and Chat as growing, but for now simple stacking */}
                    <div className="p-4 bg-slate-800/50 border-y border-white/5 mx-4 mt-6 rounded-t-lg">
                        <h3 className="text-sm font-semibold text-emerald-400 flex items-center gap-2">
                            <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M8 10h.01M12 10h.01M16 10h.01M9 16H5a2 2 0 01-2-2V6a2 2 0 012-2h14a2 2 0 012 2v8a2 2 0 01-2 2h-5l-5 5v-5z" /></svg>
                            AI Assistant
                        </h3>
                    </div>

                    <div className="flex-1 p-4 overflow-y-auto space-y-4 bg-slate-900/30 mx-4 border-x border-white/5">
                        {history.length === 0 && (
                            <div className="text-center py-8 text-slate-500 text-sm">
                                Ask me anything about implementing the <b>{node?.data?.label}</b> step!
                            </div>
                        )}
                        {history.map((msg, idx) => (
                            <div key={idx} className={`flex ${msg.role === 'user' ? 'justify-end' : 'justify-start'}`}>
                                <div className={`max-w-[85%] overflow-x-auto rounded-2xl px-4 py-2.5 text-sm ${msg.role === 'user'
                                        ? 'bg-blue-600 text-white rounded-br-none'
                                        : msg.role === 'error'
                                            ? 'bg-red-900/50 text-red-200 border border-red-500/30'
                                            : 'bg-slate-700 text-slate-200 rounded-bl-none'
                                    }`}>
                                    {msg.role === 'model' ? (
                                        idx === history.length - 1 ? (
                                            <TypewriterMessage text={msg.text} />
                                        ) : (
                                            <div className="markdown-body">
                                                <ReactMarkdown remarkPlugins={[remarkGfm]}>
                                                    {msg.text}
                                                </ReactMarkdown>
                                            </div>
                                        )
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

                    {/* Input Area */}
                    <form onSubmit={handleSend} className="p-4 mx-4 bg-slate-800/50 rounded-b-lg border border-t-0 border-white/5 mb-6">
                        <div className="relative">
                            <input
                                type="text"
                                value={input}
                                onChange={(e) => setInput(e.target.value)}
                                placeholder="Ask a question..."
                                className="w-full bg-slate-900/80 border border-white/10 rounded-lg pl-4 pr-12 py-3 text-sm text-white placeholder-slate-500 focus:outline-none focus:ring-1 focus:ring-blue-500 focus:border-blue-500 transition-all"
                            />
                            <button
                                type="submit"
                                disabled={!input.trim() || loading}
                                className="absolute right-2 top-2 p-1.5 bg-blue-600 hover:bg-blue-500 text-white rounded-md disabled:opacity-50 disabled:cursor-not-allowed transition-colors"
                            >
                                <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 19l9 2-9-18-9 18 9-2zm0 0v-8" /></svg>
                            </button>
                        </div>
                    </form>
                </div>
            </div>
        </div>
    );
}
