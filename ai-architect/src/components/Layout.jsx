import React from 'react';

const Layout = ({ children }) => {
    return (
        <div className="flex flex-col h-screen w-screen bg-transparent relative overflow-hidden">
            {children}
        </div>
    );
};

export default Layout;
