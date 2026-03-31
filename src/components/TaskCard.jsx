import { useStudyContext } from '../context/StudyContext';
import { FiTrash2, FiClock, FiBook, FiFolder, FiCheckCircle, FiAlertCircle } from 'react-icons/fi';
import { format, isPast, endOfDay, formatDistanceToNow } from 'date-fns';

const priorityColors = {
  High: 'text-rose-400 bg-rose-500/10 border-rose-500/30',
  Medium: 'text-amber-400 bg-amber-500/10 border-amber-500/30',
  Low: 'text-emerald-400 bg-emerald-500/10 border-emerald-500/30'
};

const statusStyles = {
  'Pending': 'border-zinc-700 text-zinc-300',
  'Completed': 'border-emerald-500/50 text-emerald-400 bg-emerald-500/10',
  'Revision': 'border-blue-500/50 text-blue-400 bg-blue-500/10'
};

const TaskCard = ({ task }) => {
  const { subjects, topics, updateTask, deleteTask } = useStudyContext();
  
  const subject = subjects.find(s => s.id === task.subjectId);
  const topic = topics.find(t => t.id === task.topicId);
  
  const handleStatusChange = (e) => {
    updateTask(task.id, { status: e.target.value });
  };

  const deadlineDate = new Date(task.deadline);
  const isOverdue = task.status !== 'Completed' && isPast(endOfDay(deadlineDate));
  
  return (
    <div className={`group bg-zinc-900 border ${isOverdue ? 'border-red-500/30 shadow-[0_0_15px_rgba(239,68,68,0.05)]' : 'border-zinc-800'} rounded-xl p-5 hover:border-zinc-700 transition-all flex flex-col justify-between h-full`}>
      <div>
        <div className="flex justify-between items-start gap-3 mb-3">
          <h3 className="text-zinc-100 font-semibold text-lg leading-tight line-clamp-2">
            {task.title}
          </h3>
          <span className={`shrink-0 text-[10px] font-bold uppercase tracking-wider px-2 py-0.5 rounded border ${priorityColors[task.priority]}`}>
            {task.priority}
          </span>
        </div>

        <div className="flex flex-col gap-2 mt-4 text-xs font-medium text-zinc-400">
          {subject && (
            <div className="flex items-center gap-2">
              <span className="w-2 h-2 rounded-full" style={{ backgroundColor: subject.color }}></span>
              <span className="truncate">{subject.name}</span>
            </div>
          )}
          {topic && (
            <div className="flex items-center gap-2">
              <FiFolder className="w-3.5 h-3.5 text-zinc-500" />
              <span className="truncate">{topic.name}</span>
            </div>
          )}
          
          <div className={`flex items-center gap-2 mt-2 ${isOverdue ? 'text-red-400' : 'text-zinc-500'}`}>
            {isOverdue ? <FiAlertCircle className="w-3.5 h-3.5" /> : <FiClock className="w-3.5 h-3.5" />}
            <span className={task.status === 'Completed' ? 'line-through opacity-70' : ''}>
              {isOverdue ? 'Overdue' : 'Due'} {format(deadlineDate, 'MMM d, yyyy')}
            </span>
            {!isOverdue && task.status !== 'Completed' && (
              <span className="text-[10px] bg-zinc-800/80 px-1.5 py-0.5 rounded text-zinc-400 ml-1">
                {formatDistanceToNow(endOfDay(deadlineDate))} left
              </span>
            )}
          </div>
        </div>
      </div>

      <div className="flex items-center justify-between mt-5 pt-4 border-t border-zinc-800/50">
        <div className="relative">
          <select 
            value={task.status}
            onChange={handleStatusChange}
            className={`appearance-none text-xs font-semibold px-3 py-1.5 pr-7 rounded border outline-none cursor-pointer transition-colors ${statusStyles[task.status] || statusStyles['Pending']}`}
          >
            <option value="Pending" className="bg-zinc-900 text-zinc-300">Pending</option>
            <option value="Completed" className="bg-zinc-900 text-zinc-300">Completed</option>
            <option value="Revision" className="bg-zinc-900 text-zinc-300">Revision</option>
          </select>
          <div className="absolute right-2.5 top-1/2 -translate-y-1/2 pointer-events-none text-current opacity-60">
            <svg width="10" height="10" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round"><path d="m6 9 6 6 6-6"/></svg>
          </div>
        </div>

        <button 
          onClick={() => deleteTask(task.id)}
          className="text-zinc-600 hover:text-red-400 transition-colors p-2 rounded-md hover:bg-red-400/10 opacity-0 group-hover:opacity-100 focus:opacity-100"
          title="Delete Task"
        >
          <FiTrash2 className="w-4 h-4" />
        </button>
      </div>
    </div>
  );
};

export default TaskCard;
