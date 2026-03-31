import { useState } from 'react';
import { useForm } from 'react-hook-form';
import { yupResolver } from '@hookform/resolvers/yup';
import * as yup from 'yup';
import { useStudyContext } from '../context/StudyContext';
import TopicItem from './TopicItem';
import { FiChevronDown, FiTrash2, FiPlus, FiBook, FiFolder } from 'react-icons/fi';

const topicSchema = yup.object().shape({
  name: yup.string().required('Topic is required'),
  difficulty: yup.string().required('Difficulty is required'),
  notes: yup.string(),
});

const SubjectCard = ({ subject }) => {
  const [isExpanded, setIsExpanded] = useState(false);
  const [showAddForm, setShowAddForm] = useState(false);
  
  const { topics, addTopic, deleteSubject } = useStudyContext();
  const subjectTopics = topics.filter(t => t.subjectId === subject.id);
  
  const { register, handleSubmit, reset, formState: { errors } } = useForm({
    resolver: yupResolver(topicSchema),
    defaultValues: { difficulty: 'Medium' }
  });

  const onSubmit = (data) => {
    addTopic({
      id: crypto.randomUUID(),
      subjectId: subject.id,
      name: data.name,
      difficulty: data.difficulty,
      status: 'Not Started',
      notes: data.notes || ''
    });
    reset();
    setShowAddForm(false);
  };

  return (
    <div className="group bg-zinc-900 border border-zinc-800 rounded-xl overflow-hidden transition-all hover:border-zinc-700">
      {/* Subject Header */}
      <div 
        className="p-5 flex items-start justify-between cursor-pointer transition-colors border-b border-transparent hover:bg-zinc-800/20"
        style={{ borderColor: isExpanded ? 'var(--color-zinc-800, #27272a)' : 'transparent' }}
        onClick={() => setIsExpanded(!isExpanded)}
      >
        <div className="flex gap-4 items-start">
          <div className="mt-1 flex items-center justify-center w-8 h-8 rounded-lg shrink-0 border border-zinc-700/50" style={{ backgroundColor: `${subject.color}20` }}>
            <div className="w-3 h-3 rounded-full shadow-sm" style={{ backgroundColor: subject.color }}></div>
          </div>
          <div>
            <h3 className="text-lg font-semibold text-zinc-100 flex items-center gap-2 tracking-wide">
              {subject.name}
            </h3>
            {subject.description && (
              <p className="text-sm text-zinc-400 mt-1.5 line-clamp-2 pr-4 leading-relaxed font-normal">{subject.description}</p>
            )}
            <div className="mt-3 flex items-center gap-3">
              <span className="flex items-center gap-1.5 text-xs font-medium text-zinc-400 bg-zinc-800/50 px-2 py-1 rounded border border-zinc-800">
                <FiFolder className="w-3 h-3" /> {subjectTopics.length} Topics
              </span>
            </div>
          </div>
        </div>
        
        <div className="flex items-center gap-2 shrink-0">
          <button 
            onClick={(e) => { e.stopPropagation(); deleteSubject(subject.id); }}
            className="p-2 text-zinc-500 hover:text-red-400 hover:bg-red-400/10 rounded-lg transition-colors opacity-0 group-hover:opacity-100 focus:opacity-100"
            title="Delete Subject"
          >
            <FiTrash2 className="w-4 h-4" />
          </button>
          <div className={`p-2 text-zinc-400 transition-transform duration-300 ${isExpanded ? 'rotate-180' : ''}`}>
            <FiChevronDown className="w-5 h-5" />
          </div>
        </div>
      </div>

      {/* Expanded Topics Section */}
      {isExpanded && (
        <div className="p-5 bg-zinc-900/40 flex flex-col gap-4 border-t border-zinc-800/50 select-text">
          <div className="flex items-center justify-between py-1">
            <h4 className="text-[11px] font-bold text-zinc-500 uppercase tracking-widest flex items-center gap-2">
              <FiBook className="w-3.5 h-3.5" /> Topic Outline
            </h4>
            <button 
              onClick={() => setShowAddForm(!showAddForm)}
              className="text-xs flex items-center gap-1 font-semibold text-zinc-300 bg-zinc-800 hover:bg-zinc-700 hover:text-white px-2.5 py-1.5 rounded-md transition-all border border-zinc-700"
            >
              {showAddForm ? 'Cancel' : <><FiPlus className="w-3 h-3"/> Add Topic</>}
            </button>
          </div>

          {/* Add Topic Form */}
          {showAddForm && (
            <form onSubmit={handleSubmit(onSubmit)} className="bg-zinc-950/80 border border-zinc-800 rounded-lg p-4 flex flex-col gap-3 shadow-inner">
              <div>
                <input 
                  {...register('name')} 
                  placeholder="E.g., Binary Search Trees..." 
                  className="w-full bg-zinc-900 border border-zinc-800 rounded-md py-2 px-3 text-sm text-zinc-100 focus:outline-none focus:border-blue-500 focus:ring-1 focus:ring-blue-500 transition-all placeholder:text-zinc-600"
                  autoFocus
                />
                {errors.name && <p className="text-red-400 text-xs mt-1.5 font-medium">{errors.name.message}</p>}
              </div>
              <div className="flex gap-3">
                <div className="relative w-1/3">
                  <select 
                    {...register('difficulty')}
                    className="w-full appearance-none bg-zinc-900 border border-zinc-800 rounded-md py-2 px-3 text-sm text-zinc-300 focus:outline-none focus:border-blue-500 focus:ring-1 focus:ring-blue-500 transition-all cursor-pointer"
                  >
                    <option value="Easy">Easy</option>
                    <option value="Medium">Medium</option>
                    <option value="Hard">Hard</option>
                  </select>
                  <div className="absolute right-3 top-1/2 -translate-y-1/2 pointer-events-none text-zinc-500">
                    <FiChevronDown className="w-4 h-4" />
                  </div>
                </div>
                <input 
                  {...register('notes')} 
                  placeholder="Add quick reference notes..." 
                  className="w-2/3 bg-zinc-900 border border-zinc-800 rounded-md py-2 px-3 text-sm text-zinc-100 focus:outline-none focus:border-blue-500 focus:ring-1 focus:ring-blue-500 transition-all placeholder:text-zinc-600"
                />
              </div>
              <button 
                type="submit" 
                className="mt-2 bg-zinc-100 hover:bg-white text-zinc-900 text-sm font-semibold py-2 rounded-md transition-all border border-zinc-200"
              >
                Save Topic
              </button>
            </form>
          )}

          {/* Topics List */}
          <div className="flex flex-col gap-2 mt-2">
            {subjectTopics.length === 0 && !showAddForm ? (
              <div className="text-center py-6 border border-dashed border-zinc-800 rounded-lg">
                <p className="text-sm text-zinc-500 font-medium">No topics yet.</p>
                <button onClick={() => setShowAddForm(true)} className="text-xs text-blue-500 mt-1 hover:underline">Add one now</button>
              </div>
            ) : (
              subjectTopics.map(topic => (
                <TopicItem key={topic.id} topic={topic} />
              ))
            )}
          </div>
        </div>
      )}
    </div>
  );
};

export default SubjectCard;
