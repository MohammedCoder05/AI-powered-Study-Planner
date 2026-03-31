import { useState } from 'react';
import { Outlet, useLocation } from 'react-router-dom';
import Sidebar from './Sidebar';
import Header from './Header';

const Layout = () => {
  const [sidebarOpen, setSidebarOpen] = useState(false);
  const location = useLocation();

  const toggleSidebar = () => setSidebarOpen(!sidebarOpen);

  const getPageTitle = () => {
    const path = location.pathname;
    if (path.includes('dashboard')) return 'Dashboard overview';
    if (path.includes('subjects')) return 'Your Subjects';
    if (path.includes('tasks')) return 'Study Tasks';
    if (path.includes('revision')) return 'Revision Planner';
    if (path.includes('ai-tools')) return 'AI Assistant';
    return 'Welcome';
  };

  return (
    <div className="flex h-screen w-screen overflow-hidden bg-zinc-950">

      <Sidebar isOpen={sidebarOpen} toggleSidebar={toggleSidebar} />

      {sidebarOpen && (
        <div
          className="fixed inset-0 bg-black/60 z-40 md:hidden backdrop-blur-sm transition-opacity"
          onClick={toggleSidebar}
        ></div>
      )}

      <div className="flex flex-col flex-1 relative overflow-hidden">
        <Header toggleSidebar={toggleSidebar} getPageTitle={getPageTitle} />
        <main className="flex-1 p-6 md:p-8 overflow-y-auto">
          <div className="max-w-5xl mx-auto">
            <Outlet />
          </div>
        </main>
      </div>
    </div>
  );
};

export default Layout;
