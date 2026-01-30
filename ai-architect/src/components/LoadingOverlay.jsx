import React from 'react';

const LoadingOverlay = () => {
    return (
        <div className="absolute inset-0 bg-slate-900/60 backdrop-blur-md flex flex-col items-center justify-center z-50 text-slate-100">
            <div className="relative w-16 h-16">
                <div className="absolute inset-0 border-4 border-transparent border-t-blue-500 rounded-full animate-spin"></div>
                <div className="absolute inset-3 border-4 border-transparent border-t-violet-500 rounded-full animate-spin-reverse"></div>
            </div>

            <h3 className="mt-5 text-xl font-medium tracking-wide animate-pulse">
                Generating Architecture...
            </h3>
            <p className="text-slate-400 text-sm mt-1">
                Analyzing system requirements & designing flow
            </p>

            {/* Inline style for custom reverse animation not in standard Tailwind */}
            <style>{`
        .animate-spin-reverse {
          animation: spin 1.5s linear infinite reverse;
        }
        @keyframes spin {
          0% { transform: rotate(0deg); }
          100% { transform: rotate(360deg); }
        }
      `}</style>
        </div>
    );
};

export default LoadingOverlay;
