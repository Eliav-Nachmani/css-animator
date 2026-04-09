import React, { ReactNode } from 'react';

interface LayoutProps {
  children: ReactNode;
}

export const Layout: React.FC<LayoutProps> = ({ children }) => {
  return (
    <div className="min-h-screen flex flex-col font-sans">
      <header className="bg-white border-b border-slate-200 sticky top-0 z-50 shadow-sm">
        <div className="max-w-[1800px] mx-auto px-4 sm:px-6 lg:px-8 h-16 flex items-center justify-between">
          <div className="flex items-center gap-3">
            <img 
              src="https://clientslx.b-cdn.net/SalesLabX/SLX-logo.png" 
              alt="SalesLabX Logo" 
              className="h-8 w-auto object-contain"
            />
            <div className="h-6 w-px bg-slate-200 mx-1"></div>
            <div>
              <h1 className="text-lg font-bold text-brand-primary tracking-tight leading-none">CSS Animation Studio</h1>
            </div>
          </div>
        </div>
      </header>

      <main className="flex-1 p-4 lg:p-6 bg-[#f8fafc]">
        <div className="max-w-[1800px] mx-auto">
          {children}
        </div>
      </main>
    </div>
  );
};