import { useStudyContext } from '../context/StudyContext';
import { FiTrash2 } from 'react-icons/fi';

const TopicItem = ({ topic }) => {
  const { updateTopic, deleteTopic } = useStudyContext();

  const statusStyles = {
    'Not Started': 'border-zinc-700 text-zinc-400 hover:border-zinc-600',
    'In Progress': 'border-blue-500/50 text-blue-400 bg-blue-500/10 hover:border-blue-400',
    'Completed': 'border-emerald-500/50 text-emerald-400 bg-emerald-500/10 hover:border-emerald-400',
    'Needs Revision': 'border-amber-500/50 text-amber-400 bg-amber-500/10 hover:border-amber-400'
  };

  const handleStatusChange = (e) => {
    updateTopic(topic.id, { status: e.target.value });
  };

  return (
    <div className="group flex flex-col sm:flex-row sm:items-center justify-between py-3 px-4 bg-zinc-900/40 border border-zinc-800/80 rounded-lg transition-all hover:bg-zinc-800/60 hover:border-zinc-700">
      <div className="flex flex-col gap-1.5">
        <div className="flex items-center gap-3">
          <span className="font-medium text-zinc-200 text-sm tracking-wide">{topic.name}</span>
          <span className="text-[10px] uppercase font-bold tracking-widest px-2 py-0.5 rounded border border-zinc-700/50 text-zinc-500 opacity-80">
            {topic.difficulty}
          </span>
        </div>
        {topic.notes && <p className="text-xs text-zinc-500 line-clamp-1">{topic.notes}</p>}
      </div>
      
      <div className="flex items-center gap-3 mt-3 sm:mt-0">
        <div className="relative">
          <select 
            value={topic.status}
            onChange={handleStatusChange}
            className={`appearance-none text-xs font-semibold px-3 py-1.5 pr-7 rounded border outline-none cursor-pointer transition-colors ${statusStyles[topic.status] || statusStyles['Not Started']}`}
          >
            <option value="Not Started" className="bg-zinc-900 text-zinc-300">Not Started</option>
            <option value="In Progress" className="bg-zinc-900 text-zinc-300">In Progress</option>
            <option value="Completed" className="bg-zinc-900 text-zinc-300">Completed</option>
            <option value="Needs Revision" className="bg-zinc-900 text-zinc-300">Needs Revision</option>
          </select>
          <div className="absolute right-2.5 top-1/2 -translate-y-1/2 pointer-events-none text-current opacity-60">
            <svg width="10" height="10" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round"><path d="m6 9 6 6 6-6"/></svg>
          </div>
        </div>
        
        <div className="w-[1px] h-4 bg-zinc-800 mx-1"></div>
        
        <button 
          onClick={() => deleteTopic(topic.id)}
          className="text-zinc-500 hover:text-red-400 transition-colors p-1.5 rounded-md hover:bg-red-400/10 opacity-0 group-hover:opacity-100 focus:opacity-100"
          title="Delete Topic"
        >
          <FiTrash2 className="w-4 h-4" />
        </button>
      </div>
    </div>
  );
};

export default TopicItem;
