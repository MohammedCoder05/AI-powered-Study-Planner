import { useState, useMemo } from 'react';
import { motion } from 'framer-motion';
import { FiSearch, FiInbox } from 'react-icons/fi';
import { useStudyContext } from '../context/StudyContext';
import SearchBar from '../components/SearchBar';
import TaskCard from '../components/TaskCard';
import TopicItem from '../components/TopicItem';
import useDebounce from '../hooks/useDebounce';
import { isPast, endOfDay } from 'date-fns';

const Search = () => {
  const { tasks, topics, subjects } = useStudyContext();

  const [query, setQuery] = useState('');
  const debouncedQuery = useDebounce(query, 300);

  const [filters, setFilters] = useState({
    subjectId: '',
    priority: '',
    status: '',
    deadline: ''
  });

  const handleFilterChange = (key, value) => {
    setFilters(prev => ({ ...prev, [key]: value }));
  };

  const clearFilters = () => {
    setFilters({ subjectId: '', priority: '', status: '', deadline: '' });
  };

  const processedResults = useMemo(() => {
    const searchString = debouncedQuery.toLowerCase().trim();

    // Filters logic
    const passesFilters = (item, isTask) => {
      // 1. Subject filter
      if (filters.subjectId && item.subjectId !== filters.subjectId) return false;

      // 2. Priority filter (only applies to tasks)
      if (filters.priority) {
        if (!isTask) return false; 
        if (item.priority !== filters.priority) return false;
      }

      // 3. Status filter
      if (filters.status) {
        if (item.status !== filters.status) return false;
      }

      // 4. Deadline filter (only applies to tasks)
      if (filters.deadline) {
        if (!isTask) return false;
        const isOverdue = item.status !== 'Completed' && isPast(endOfDay(new Date(item.deadline)));
        if (filters.deadline === 'Overdue' && !isOverdue) return false;
        if (filters.deadline === 'Upcoming' && isOverdue) return false;
      }

      // 5. Query matching
      if (searchString) {
        if (isTask) {
          return item.title.toLowerCase().includes(searchString);
        } else {
          const nameMatch = item.name.toLowerCase().includes(searchString);
          const notesMatch = item.notes && item.notes.toLowerCase().includes(searchString);
          return nameMatch || notesMatch;
        }
      }

      return true;
    };

    const matchedTasks = tasks.filter(t => passesFilters(t, true));
    const matchedTopics = topics.filter(t => passesFilters(t, false));

    return { matchedTasks, matchedTopics };
  }, [tasks, topics, subjects, debouncedQuery, filters]);

  const hasActiveFilters = Object.values(filters).some(v => v !== '');



  return (
    <motion.div 
      className="flex flex-col gap-6"
      initial={{ opacity: 0, y: 10 }}
      animate={{ opacity: 1, y: 0 }}
      exit={{ opacity: 0, y: -10 }}
      transition={{ duration: 0.3 }}
    >
      <div>
        <h1 className="text-2xl font-semibold text-zinc-100 tracking-tight">Global Search</h1>
        <p className="text-sm text-zinc-400 mt-1">Search through your tasks, topics, and notes.</p>
      </div>

      <div className="flex flex-col lg:flex-row gap-4">
        <div className="flex-1">
          <SearchBar 
            value={query} 
            onChange={setQuery} 
            placeholder="Search by title, topic name, or notes..." 
          />
        </div>
      </div>

      <div className="bg-zinc-900 border border-zinc-800 rounded-xl p-4 shadow-sm flex flex-col md:flex-row gap-4 items-end flex-wrap">
        <div className="flex flex-col gap-1.5 flex-1 min-w-[150px]">
          <label className="text-xs font-semibold text-zinc-500 uppercase tracking-wider">Subject</label>
          <select 
            value={filters.subjectId}
            onChange={(e) => handleFilterChange('subjectId', e.target.value)}
            className="bg-zinc-950 border border-zinc-800 rounded-lg py-2 px-3 text-sm text-zinc-200 focus:outline-none focus:border-blue-500"
          >
            <option value="">All Subjects</option>
            {subjects.map(s => <option key={s.id} value={s.id}>{s.name}</option>)}
          </select>
        </div>

        <div className="flex flex-col gap-1.5 flex-1 min-w-[150px]">
          <label className="text-xs font-semibold text-zinc-500 uppercase tracking-wider">Status</label>
          <select 
            value={filters.status}
            onChange={(e) => handleFilterChange('status', e.target.value)}
            className="bg-zinc-950 border border-zinc-800 rounded-lg py-2 px-3 text-sm text-zinc-200 focus:outline-none focus:border-blue-500"
          >
            <option value="">Any Status</option>
            <optgroup label="Tasks">
              <option value="Pending">Pending</option>
              <option value="Completed">Completed</option>
            </optgroup>
            <optgroup label="Topics">
              <option value="Not Started">Not Started</option>
              <option value="In Progress">In Progress</option>
              <option value="Needs Revision">Needs Revision</option>
            </optgroup>
          </select>
        </div>

        <div className="flex flex-col gap-1.5 flex-1 min-w-[150px]">
          <label className="text-xs font-semibold text-zinc-500 uppercase tracking-wider">Priority (Tasks)</label>
          <select 
            value={filters.priority}
            onChange={(e) => handleFilterChange('priority', e.target.value)}
            className="bg-zinc-950 border border-zinc-800 rounded-lg py-2 px-3 text-sm text-zinc-200 focus:outline-none focus:border-blue-500"
          >
            <option value="">Any Priority</option>
            <option value="High">High</option>
            <option value="Medium">Medium</option>
            <option value="Low">Low</option>
          </select>
        </div>

        <div className="flex flex-col gap-1.5 flex-1 min-w-[150px]">
          <label className="text-xs font-semibold text-zinc-500 uppercase tracking-wider">Deadline (Tasks)</label>
          <select 
            value={filters.deadline}
            onChange={(e) => handleFilterChange('deadline', e.target.value)}
            className="bg-zinc-950 border border-zinc-800 rounded-lg py-2 px-3 text-sm text-zinc-200 focus:outline-none focus:border-blue-500"
          >
            <option value="">Any Deadline</option>
            <option value="Upcoming">Upcoming</option>
            <option value="Overdue">Overdue</option>
          </select>
        </div>

        {hasActiveFilters && (
          <button 
            onClick={clearFilters}
            className="bg-zinc-800 hover:bg-zinc-700 text-zinc-300 text-sm font-medium py-2 px-4 rounded-lg transition-colors border border-zinc-700 w-full md:w-auto mt-2 md:mt-0"
          >
            Clear
          </button>
        )}
      </div>

      {(!debouncedQuery && !hasActiveFilters) ? (
        <div className="border border-dashed border-zinc-800 rounded-xl p-16 flex flex-col items-center justify-center text-center mt-4">
          <FiSearch className="text-zinc-700 w-10 h-10 mb-4" />
          <p className="text-zinc-300 font-medium text-lg tracking-tight">Start searching</p>
          <p className="text-sm text-zinc-500 mt-1 max-w-[280px]">Type a query or select filters above to find tasks, topics, and notes.</p>
        </div>
      ) : (Object.keys(processedResults).length > 0 && 
           (processedResults.matchedTasks.length === 0 && processedResults.matchedTopics.length === 0)) ? (
        <div className="border border-dashed border-zinc-800 rounded-xl p-16 flex flex-col items-center justify-center text-center mt-4">
          <FiInbox className="text-zinc-700 w-10 h-10 mb-4" />
          <p className="text-zinc-300 font-medium text-lg tracking-tight">No results found</p>
          <p className="text-sm text-zinc-500 mt-1 max-w-[280px]">Try adjusting your search query or removing some filters.</p>
        </div>
      ) : (
        <div className="flex flex-col gap-8 mt-4">
          {processedResults.matchedTasks.length > 0 && (
            <div>
              <h2 className="text-sm font-bold text-zinc-400 uppercase tracking-wider mb-4 px-1 flex items-center justify-between">
                Tasks Results
                <span className="bg-zinc-800 text-zinc-300 py-0.5 px-2 rounded font-semibold text-[10px]">{processedResults.matchedTasks.length}</span>
              </h2>
              <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-5">
                {processedResults.matchedTasks.map(task => (
                  <TaskCard key={task.id} task={task} />
                ))}
              </div>
            </div>
          )}

          {processedResults.matchedTopics.length > 0 && (
            <div>
              <h2 className="text-sm font-bold text-zinc-400 uppercase tracking-wider mb-4 px-1 flex items-center justify-between mt-2">
                Topics & Notes Results
                <span className="bg-zinc-800 text-zinc-300 py-0.5 px-2 rounded font-semibold text-[10px]">{processedResults.matchedTopics.length}</span>
              </h2>
              <div className="flex flex-col gap-3">
                {processedResults.matchedTopics.map(topic => (
                  <TopicItem key={topic.id} topic={topic} />
                ))}
              </div>
            </div>
          )}
        </div>
      )}

    </motion.div>
  );
};

export default Search;
