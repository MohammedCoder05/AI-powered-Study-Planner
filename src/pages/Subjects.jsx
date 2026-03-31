import { useForm } from 'react-hook-form';
import { yupResolver } from '@hookform/resolvers/yup';
import * as yup from 'yup';
import { motion } from 'framer-motion';
import { useStudyContext } from '../context/StudyContext';
import SubjectCard from '../components/SubjectCard';
import { FiBookOpen } from 'react-icons/fi';

const subjectSchema = yup.object().shape({
  name: yup.string().required('Name is required').max(50, 'Max 50 chars'),
  description: yup.string().max(200, 'Max 200 chars'),
  color: yup.string().default('#3b82f6')
});

const Subjects = () => {
  const { subjects, addSubject } = useStudyContext();
  
  const { register, handleSubmit, reset, formState: { errors } } = useForm({
    resolver: yupResolver(subjectSchema),
    defaultValues: { color: '#3b82f6' }
  });

  const onSubmit = (data) => {
    addSubject({
      id: crypto.randomUUID(),
      name: data.name,
      description: data.description || '',
      color: data.color
    });
    reset();
  };

  return (
    <motion.div 
      className="flex flex-col gap-8"
      initial={{ opacity: 0, y: 10 }}
      animate={{ opacity: 1, y: 0 }}
      exit={{ opacity: 0, y: -10 }}
      transition={{ duration: 0.3 }}
    >
      <div className="mb-2">
        <h1 className="text-2xl font-semibold text-zinc-100 tracking-tight">Subjects & Topics</h1>
        <p className="text-sm text-zinc-400 mt-1">Manage all your courses and breakdown topics.</p>
      </div>

      <div className="grid grid-cols-1 xl:grid-cols-3 gap-8 items-start">
        
        {/* Add Subject Form - Always visible sideways pane */}
        <div className="xl:col-span-1 sticky top-6">
          <div className="bg-zinc-900 border border-zinc-800 rounded-xl p-6 shadow-sm">
            <h3 className="text-[13px] font-bold text-zinc-300 uppercase tracking-widest mb-5 flex items-center gap-2">
              <FiBookOpen /> Create Subject
            </h3>
            
            <form onSubmit={handleSubmit(onSubmit)} className="flex flex-col gap-5">
              <div>
                <label className="block text-xs font-semibold text-zinc-500 mb-1.5">Subject Name</label>
                <input 
                  {...register('name')} 
                  className="w-full bg-zinc-950 border border-zinc-800 rounded-lg py-2.5 px-3 text-sm text-zinc-100 focus:outline-none focus:border-blue-500 focus:ring-1 focus:ring-blue-500 transition-all placeholder:text-zinc-600"
                  placeholder="e.g. Data Structures"
                />
                {errors.name && <p className="text-red-400 text-xs mt-1.5 font-medium">{errors.name.message}</p>}
              </div>

              <div>
                <label className="block text-xs font-semibold text-zinc-500 mb-1.5">Description</label>
                <textarea 
                  {...register('description')} 
                  className="w-full bg-zinc-950 border border-zinc-800 rounded-lg py-2.5 px-3 text-sm text-zinc-100 focus:outline-none focus:border-blue-500 focus:ring-1 focus:ring-blue-500 transition-all placeholder:text-zinc-600 min-h-[100px] resize-y"
                  placeholder="What is this course about?"
                />
                {errors.description && <p className="text-red-400 text-xs mt-1.5 font-medium">{errors.description.message}</p>}
              </div>

              <div>
                <label className="block text-xs font-semibold text-zinc-500 mb-1.5">Label Color</label>
                <div className="flex items-center gap-4 bg-zinc-950 border border-zinc-800 p-2 rounded-lg">
                  <input 
                    type="color" 
                    {...register('color')} 
                    className="w-8 h-8 rounded shrink-0 cursor-pointer bg-transparent border-0 p-0"
                  />
                  <span className="text-xs text-zinc-500">Subject identifier color</span>
                </div>
              </div>

              <div className="pt-2">
                <button 
                  type="submit" 
                  className="w-full bg-blue-600 hover:bg-blue-500 text-white text-sm font-semibold py-3 rounded-lg transition-all shadow-lg shadow-blue-500/20 border border-blue-500"
                >
                  Add Subject
                </button>
              </div>
            </form>
          </div>
        </div>

        {/* Subjects List */}
        <div className="xl:col-span-2 flex flex-col gap-4">
          <div className="flex items-center justify-between mb-1 px-1">
            <h3 className="text-[13px] font-bold text-zinc-300 uppercase tracking-widest">Your Roster</h3>
            <span className="text-[11px] font-bold text-zinc-400 uppercase tracking-wider bg-zinc-800/50 border border-zinc-800 px-2 py-1 rounded">
              {subjects.length} Total
            </span>
          </div>
          
          {subjects.length === 0 ? (
            <div className="bg-zinc-900 border border-zinc-800 border-dashed rounded-xl p-16 flex flex-col items-center justify-center text-center">
              <div className="w-16 h-16 bg-zinc-950 rounded-2xl flex items-center justify-center mb-5 border border-zinc-800 shadow-inner">
                <FiBookOpen className="text-zinc-600 w-6 h-6" />
              </div>
              <p className="text-zinc-200 font-semibold text-lg tracking-tight">No subjects found</p>
              <p className="text-sm text-zinc-500 mt-2 max-w-[280px] leading-relaxed">
                Your study roster is empty. Use the panel on the left to create your first learning subject.
              </p>
            </div>
          ) : (
            <div className="flex flex-col gap-4">
              {subjects.map(subject => (
                <SubjectCard key={subject.id} subject={subject} />
              ))}
            </div>
          )}
        </div>

      </div>
    </motion.div>
  );
};

export default Subjects;
