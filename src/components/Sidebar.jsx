import { useState } from 'react';
import { NavLink } from 'react-router-dom';
import { FiHome, FiBook, FiCheckSquare, FiCalendar, FiCpu, FiSearch } from 'react-icons/fi';

const Sidebar = ({ isOpen, toggleSidebar }) => {
  const navItems = [
    { name: 'Dashboard', path: '/dashboard', icon: <FiHome /> },
    { name: 'Search', path: '/search', icon: <FiSearch /> },
    { name: 'Subjects', path: '/subjects', icon: <FiBook /> },
    { name: 'Tasks', path: '/tasks', icon: <FiCheckSquare /> },
    { name: 'Revision', path: '/revision', icon: <FiCalendar /> },
    { name: 'AI Tools', path: '/ai-tools', icon: <FiCpu /> },
  ];

  return (
    <aside className={`fixed md:relative flex flex-col w-64 h-full bg-zinc-900 border-r border-zinc-800 py-6 z-50 transition-transform duration-300 ease-in-out ${isOpen ? 'translate-x-0' : '-translate-x-full md:translate-x-0'}`}>
      <div className="flex items-center gap-3 px-6 pb-8 text-xl font-semibold text-zinc-100 tracking-tight">
        <FiCpu className="text-blue-500 text-2xl" />
        <span>StudyMind</span>
      </div>
      <nav className="flex flex-col gap-1 px-4">
        {navItems.map((item) => (
          <NavLink
            key={item.path}
            to={item.path}
            className={({ isActive }) => `flex items-center gap-3 px-4 py-2.5 rounded-md font-medium text-sm transition-colors duration-200 ${isActive ? 'bg-blue-500/10 text-blue-500' : 'text-zinc-400 hover:bg-zinc-800 hover:text-zinc-100'}`}
            onClick={() => {
              if (window.innerWidth <= 768) toggleSidebar();
            }}
          >
            <span className="text-lg">{item.icon}</span>
            <span>{item.name}</span>
          </NavLink>
        ))}
      </nav>
    </aside>
  );
};

export default Sidebar;
