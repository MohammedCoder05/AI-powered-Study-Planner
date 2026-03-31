import { useState, useMemo } from 'react';
import { useForm, useWatch } from 'react-hook-form';
import { yupResolver } from '@hookform/resolvers/yup';
import * as yup from 'yup';
import { motion } from 'framer-motion';
import { useStudyContext } from '../context/StudyContext';
import TaskCard from '../components/TaskCard';
import { isPast, endOfDay } from 'date-fns';
import { FiCheckSquare, FiFilter } from 'react-icons/fi';

const taskSchema = yup.object().shape({
  title: yup.string().required('Title is required').max(100, 'Max 100 chars'),
  subjectId: yup.string().required('Subject selection is required'),
  topicId: yup.string().required('Topic selection is required'),
  deadline: yup.string().required('Deadline is required'),
  priority: yup.string().required('Priority is required'),
});

const TABS = ['All', 'Pending', 'Completed', 'Overdue', 'Revision'];
const SORTS = [
  { value: 'date', label: 'Due Date' },
  { value: 'priority', label: 'Priority' },
  { value: 'subject', label: 'Subject Name' }
];

const priorityValues = { High: 3, Medium: 2, Low: 1 };

const Tasks = () => {
  const { tasks, subjects, topics, addTask } = useStudyContext();
  
  const [activeTab, setActiveTab] = useState('All');
  const [sortBy, setSortBy] = useState('date');
  const [showForm, setShowForm] = useState(false);

  // Form logic
  const { register, handleSubmit, reset, control, formState: { errors } } = useForm({
    resolver: yupResolver(taskSchema),
    defaultValues: { priority: 'Medium' }
  });

  const selectedSubjectId = useWatch({ control, name: 'subjectId' });
  const availableTopics = topics.filter(t => t.subjectId === selectedSubjectId);

  const onSubmit = (data) => {
    addTask({
      id: crypto.randomUUID(),
      title: data.title,
      subjectId: data.subjectId,
      topicId: data.topicId,
      deadline: data.deadline,
      priority: data.priority,
      status: 'Pending'
    });
    reset();
    setShowForm(false);
  };

  // Filter & Sort logic
  const processedTasks = useMemo(() => {
    // 1. Filter
    let filtered = tasks;
    if (activeTab === 'Pending') filtered = tasks.filter(t => t.status === 'Pending');
    if (activeTab === 'Completed') filtered = tasks.filter(t => t.status === 'Completed');
    if (activeTab === 'Revision') filtered = tasks.filter(t => t.status === 'Revision');
    if (activeTab === 'Overdue') {
      filtered = tasks.filter(t => t.status !== 'Completed' && isPast(endOfDay(new Date(t.deadline))));
    }

    // 2. Sort
    return [...filtered].sort((a, b) => {
      if (sortBy === 'date') return new Date(a.deadline) - new Date(b.deadline);
      if (sortBy === 'priority') return priorityValues[b.priority] - priorityValues[a.priority];
      if (sortBy === 'subject') {
        const subA = subjects.find(s => s.id === a.subjectId)?.name || '';
        const subB = subjects.find(s => s.id === b.subjectId)?.name || '';
        return subA.localeCompare(subB);
      }
      return 0;
    });
  }, [tasks, activeTab, sortBy, subjects]);

  return (
    <motion.div 
      className="flex flex-col gap-6"
      initial={{ opacity: 0, y: 10 }}
      animate={{ opacity: 1, y: 0 }}
      exit={{ opacity: 0, y: -10 }}
      transition={{ duration: 0.3 }}
    >
      {/* Header and Add Task toggle */}
      <div className="flex flex-col md:flex-row md:items-end justify-between gap-4">
        <div>
          <h1 className="text-2xl font-semibold text-zinc-100 tracking-tight">Study Tasks</h1>
          <p className="text-sm text-zinc-400 mt-1">Organize and track your daily study assignments.</p>
        </div>
        <button 
          onClick={() => setShowForm(!showForm)}
          className="bg-blue-600 hover:bg-blue-500 text-white text-sm font-semibold py-2.5 px-5 rounded-lg transition-all shadow-lg shadow-blue-500/20 flex items-center gap-2 self-start md:self-auto"
        >
          <FiCheckSquare /> {showForm ? 'Close Form' : 'New Task'}
        </button>
      </div>

      {/* Conditional Create Task Form */}
      {showForm && (
        <motion.div 
          initial={{ opacity: 0, height: 0 }}
          animate={{ opacity: 1, height: 'auto' }}
          className="bg-zinc-900 border border-zinc-800 rounded-xl p-6 shadow-sm overflow-hidden"
        >
          <h3 className="text-[13px] font-bold text-zinc-300 uppercase tracking-widest mb-5">Create Assignment</h3>
          
          <form onSubmit={handleSubmit(onSubmit)} className="grid grid-cols-1 md:grid-cols-2 gap-5">
            <div className="md:col-span-2">
              <label className="block text-xs font-semibold text-zinc-500 mb-1.5 uppercase tracking-wider">Task Title</label>
              <input 
                {...register('title')} 
                className="w-full bg-zinc-950 border border-zinc-800 rounded-lg py-2.5 px-3 text-sm text-zinc-100 focus:outline-none focus:border-blue-500 focus:ring-1 focus:ring-blue-500"
                placeholder="E.g. Solve 10 Binary Tree LeetCode problems..."
              />
              {errors.title && <p className="text-red-400 text-xs mt-1">{errors.title.message}</p>}
            </div>

            <div>
              <label className="block text-xs font-semibold text-zinc-500 mb-1.5 uppercase tracking-wider">Subject</label>
              <select 
                {...register('subjectId')}
                className="w-full bg-zinc-950 border border-zinc-800 rounded-lg py-2.5 px-3 text-sm text-zinc-100 focus:outline-none focus:border-blue-500 focus:ring-1 focus:ring-blue-500"
              >
                <option value="">-- Select Subject --</option>
                {subjects.map(s => (
                  <option key={s.id} value={s.id}>{s.name}</option>
                ))}
              </select>
              {errors.subjectId && <p className="text-red-400 text-xs mt-1">{errors.subjectId.message}</p>}
            </div>

            <div>
              <label className="block text-xs font-semibold text-zinc-500 mb-1.5 uppercase tracking-wider">Topic</label>
              <select 
                {...register('topicId')}
                disabled={!selectedSubjectId || availableTopics.length === 0}
                className="w-full bg-zinc-950 border border-zinc-800 rounded-lg py-2.5 px-3 text-sm text-zinc-100 focus:outline-none focus:border-blue-500 focus:ring-1 focus:ring-blue-500 disabled:opacity-50 disabled:cursor-not-allowed"
              >
                <option value="">-- Select Topic --</option>
                {availableTopics.map(t => (
                  <option key={t.id} value={t.id}>{t.name}</option>
                ))}
              </select>
              {errors.topicId && <p className="text-red-400 text-xs mt-1">{errors.topicId.message}</p>}
              {selectedSubjectId && availableTopics.length === 0 && (
                <p className="text-amber-500 text-xs mt-1">No topics exist for this subject.</p>
              )}
            </div>

            <div>
              <label className="block text-xs font-semibold text-zinc-500 mb-1.5 uppercase tracking-wider">Deadline Date</label>
              <input 
                type="date"
                {...register('deadline')}
                className="w-full bg-zinc-950 border border-zinc-800 rounded-lg py-2.5 px-3 text-sm text-zinc-100 focus:outline-none focus:border-blue-500 focus:ring-1 focus:ring-blue-500 [color-scheme:dark]"
              />
              {errors.deadline && <p className="text-red-400 text-xs mt-1">{errors.deadline.message}</p>}
            </div>

            <div>
              <label className="block text-xs font-semibold text-zinc-500 mb-1.5 uppercase tracking-wider">Priority Level</label>
              <select 
                {...register('priority')}
                className="w-full bg-zinc-950 border border-zinc-800 rounded-lg py-2.5 px-3 text-sm text-zinc-100 focus:outline-none focus:border-blue-500 focus:ring-1 focus:ring-blue-500"
              >
                <option value="Low">Low</option>
                <option value="Medium">Medium</option>
                <option value="High">High</option>
              </select>
              {errors.priority && <p className="text-red-400 text-xs mt-1">{errors.priority.message}</p>}
            </div>

            <div className="md:col-span-2 pt-2 border-t border-zinc-800 mt-2 flex justify-end">
              <button type="submit" className="bg-zinc-100 hover:bg-white text-zinc-900 text-sm font-semibold py-2 px-6 rounded-lg transition-all border border-zinc-200">
                Save Task
              </button>
            </div>
          </form>
        </motion.div>
      )}

      {/* Tabs and Controls */}
      <div className="flex flex-col xl:flex-row xl:items-center justify-between gap-4 mt-2">
        
        {/* Tabs */}
        <div className="flex items-center overflow-x-auto pb-1 gap-1 custom-scrollbar shrink-0">
          {TABS.map(tab => (
            <button
              key={tab}
              onClick={() => setActiveTab(tab)}
              className={`px-4 py-2 text-sm font-medium rounded-lg whitespace-nowrap transition-colors ${
                activeTab === tab 
                  ? 'bg-blue-500/10 text-blue-400 border border-blue-500/20' 
                  : 'text-zinc-400 hover:text-zinc-200 hover:bg-zinc-800/50 border border-transparent'
              }`}
            >
              {tab}
            </button>
          ))}
        </div>

        {/* Sort Dropdown */}
        <div className="flex items-center gap-3 shrink-0">
          <label className="text-xs font-semibold text-zinc-500 uppercase flex items-center gap-1.5"><FiFilter /> Sort By</label>
          <select 
            value={sortBy}
            onChange={(e) => setSortBy(e.target.value)}
            className="bg-zinc-900 border border-zinc-800 rounded-lg py-1.5 px-3 text-sm text-zinc-200 focus:outline-none focus:border-zinc-600 outline-none"
          >
            {SORTS.map(s => <option key={s.value} value={s.value}>{s.label}</option>)}
          </select>
        </div>
      </div>

      {/* Task Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-5">
        {processedTasks.length === 0 ? (
           <div className="col-span-full border border-dashed border-zinc-800 rounded-xl p-16 flex flex-col items-center justify-center text-center">
             <FiCheckSquare className="text-zinc-700 w-10 h-10 mb-4" />
             <p className="text-zinc-300 font-medium text-lg tracking-tight">No tasks found</p>
             <p className="text-sm text-zinc-500 mt-1 max-w-[280px]">You don't have any tasks in this category.</p>
           </div>
        ) : (
          processedTasks.map(task => (
            <TaskCard key={task.id} task={task} />
          ))
        )}
      </div>

    </motion.div>
  );
};

export default Tasks;
