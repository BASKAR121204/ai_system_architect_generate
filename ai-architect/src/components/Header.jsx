import React from 'react';
import { useNavigate } from 'react-router-dom';

const Header = ({ onUpload, loading }) => {
    const navigate = useNavigate();
    
    return (
        <header className="flex justify-between items-center px-8 py-4 border-b border-white/10 bg-slate-900/70 backdrop-blur-md z-10 shadow-sm">
            <div className="flex items-center gap-3">
               
                <h1 
                  className="text-xl font-semibold bg-clip-text text-transparent bg-gradient-to-r from-white to-slate-400 cursor-pointer"
                  onClick={() => navigate('/')}
                >
                  AI  Architect Pro
                </h1>
            </div>

            <div className="flex items-center gap-4">
                <button
                    onClick={() => navigate('/designai')}
                    className="
                        px-5 py-2.5 rounded-lg border border-white/10 bg-slate-800/80 
                        text-white font-medium text-sm
                        hover:bg-slate-700 transition-colors shadow-lg
                        flex items-center gap-2
                    "
                >
                    <svg className="w-4 h-4 text-purple-400" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                       <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M19.428 15.428a2 2 0 00-1.022-.547l-2.387-.477a6 6 0 00-3.86.517l-.318.158a6 6 0 01-3.86.517L6.05 15.21a2 2 0 00-1.806.547M8 4h8l-1 1v5.172a2 2 0 00.586 1.414l5 5c1.26 1.26.367 3.414-1.415 3.414H4.828c-1.782 0-2.674-2.154-1.414-3.414l5-5A2 2 0 009 10.172V5L8 4z" />
                    </svg>
                    Design with AI
                </button>
                <div className="relative">
                    <input
                        type="file"
                        accept=".pdf,.txt,.docx"
                        onChange={onUpload}
                        id="srs-upload"
                        hidden
                    />
                    <label
                        htmlFor="srs-upload"
                        className={`
                cursor-pointer px-6 py-2.5 rounded-lg 
                bg-gradient-to-br from-blue-500 to-violet-500 
                text-white font-medium text-sm 
                shadow-lg shadow-blue-500/30 
                hover:shadow-blue-500/40 hover:scale-[1.02] active:scale-95
                transition-all duration-200
                flex items-center gap-2
                ${loading ? 'cursor-wait opacity-80 grayscale' : ''}
              `}
                    >
                        {loading ? (
                            <span className="flex items-center gap-2">
                                <svg className="animate-spin h-4 w-4 text-white" style={{ width: '16px', height: '16px' }} xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24">
                                    <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4"></circle>
                                    <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"></path>
                                </svg>
                                Processing...
                            </span>
                        ) : (
                            <>
                                <svg className="w-4 h-4" style={{ width: '16px', height: '16px' }} fill="none" viewBox="0 0 24 24" stroke="currentColor">
                                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 16v1a3 3 0 003 3h10a3 3 0 003-3v-1m-4-8l-4-4m0 0L8 8m4-4v12" />
                                </svg>
                                Upload SRS (PDF/DOCX)
                            </>
                        )}
                    </label>
                </div>
            </div>
        </header>
    );
};

export default Header;
