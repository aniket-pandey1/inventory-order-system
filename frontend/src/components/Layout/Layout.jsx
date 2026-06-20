import { useState } from 'react';
import Sidebar from './Sidebar';
import { IoMenuOutline } from 'react-icons/io5';

export default function Layout({ children }) {
  const [sidebarOpen, setSidebarOpen] = useState(false);

  return (
    <div className="app-layout">
      <button
        className="mobile-menu-btn"
        onClick={() => setSidebarOpen(true)}
      >
        <IoMenuOutline />
      </button>
      <Sidebar isOpen={sidebarOpen} onClose={() => setSidebarOpen(false)} />
      <main className="main-content fade-in">
        {children}
      </main>
    </div>
  );
}
