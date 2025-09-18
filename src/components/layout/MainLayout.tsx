'use client';

import React from 'react';
import Sidebar from './Sidebar';

interface MainLayoutProps {
  children: React.ReactNode;
}

export default function MainLayout({ children }: MainLayoutProps) {
  return (
    <div className="flex h-screen bg-gray-100">
      {/* Sidebar */}
      <Sidebar />
      
      {/* Main content */}
      <div className="flex-1 overflow-hidden">
        {/* Page content */}
        <main className="h-full overflow-y-auto p-8 bg-gray-50">
          <div className="max-w-7xl mx-auto bg-white border-2 border-gray-300 shadow-lg p-8 min-h-full">
            {children}
          </div>
        </main>
      </div>
    </div>
  );
}