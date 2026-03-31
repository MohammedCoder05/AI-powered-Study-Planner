import { FiMenu, FiBell, FiSearch } from 'react-icons/fi';
import { Link } from 'react-router-dom';

const Header = ({ toggleSidebar, getPageTitle }) => {
  return (
    <header className="h-[64px] bg-zinc-900 border-b border-zinc-800 flex items-center justify-between px-6 z-40 sticky top-0">
      <div className="flex items-center gap-4">
        <button className="md:hidden text-xl text-zinc-400 hover:text-zinc-100 transition-colors" onClick={toggleSidebar}>
          <FiMenu />
        </button>
        <div className="flex flex-col">
          <span className="text-xs font-bold text-blue-500 uppercase tracking-[0.2em] mb-0.5">StudyMind</span>
          <span className="text-lg font-semibold text-zinc-100 tracking-tight capitalize">{getPageTitle()}</span>
        </div>
      </div>
      
      <div className="flex items-center gap-5">
        <Link to="/search" className="text-zinc-400 hover:text-zinc-100 transition-colors">
          <FiSearch className="text-xl" />
        </Link>
        <div className="relative cursor-pointer text-zinc-400 hover:text-zinc-100 transition-colors">
          <FiBell className="text-xl" />
          <span className="absolute top-0 right-0 w-2 h-2 bg-blue-500 border border-zinc-900 rounded-full"></span>
        </div>
        <div className="w-8 h-8 rounded-full bg-zinc-800 text-zinc-300 border border-zinc-700 flex items-center justify-center font-medium text-sm cursor-pointer hover:bg-zinc-700 transition-colors ml-2">
          S
        </div>
      </div>
    </header>
  );
};

export default Header;
