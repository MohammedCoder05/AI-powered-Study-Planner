import { useState, useMemo } from 'react';
import { motion } from 'framer-motion';
import Calendar from 'react-calendar';
import 'react-calendar/dist/Calendar.css';
import { useStudyContext } from '../context/StudyContext';
import { isSameDay, isPast, endOfDay, format } from 'date-fns';
import { FiClock, FiCheckCircle, FiCalendar, FiTrash2, FiAlertCircle } from 'react-icons/fi';

const Revision = () => {
  const { revisionSchedules, updateRevision, deleteRevision } = useStudyContext();
  const [selectedDate, setSelectedDate] = useState(new Date());

  // Derive Revisions
  const { overdueRevisions, upcomingRevisions, selectedDateRevisions } = useMemo(() => {
    const today = endOfDay(new Date());
    let overdue = [];
    let upcoming = [];
    let selected = [];

    revisionSchedules.forEach(rev => {
      const revDate = new Date(rev.date);
      
      // Is same day as selected?
      if (isSameDay(revDate, selectedDate)) {
        selected.push(rev);
      }

      // If pending, categorize
      if (rev.status !== 'Completed') {
        if (isPast(endOfDay(revDate)) && !isSameDay(revDate, new Date())) {
          overdue.push(rev);
        } else {
          upcoming.push(rev);
        }
      }
    });

    // Sort by date
    overdue.sort((a, b) => new Date(a.date) - new Date(b.date));
    upcoming.sort((a, b) => new Date(a.date) - new Date(b.date));
    selected.sort((a, b) => new Date(a.date) - new Date(b.date));

    return { overdueRevisions: overdue, upcomingRevisions: upcoming, selectedDateRevisions: selected };
  }, [revisionSchedules, selectedDate]);

  const toggleStatus = (rev) => {
    updateRevision(rev.id, { status: rev.status === 'Completed' ? 'Pending' : 'Completed' });
  };

  const tileClassName = ({ date, view }) => {
    if (view === 'month') {
      const hasRev = revisionSchedules.some(r => isSameDay(new Date(r.date), date) && r.status !== 'Completed');
      return hasRev ? 'font-bold text-blue-400 relative after:content-[""] after:absolute after:bottom-1 after:left-1/2 after:-translate-x-1/2 after:w-1.5 after:h-1.5 after:bg-blue-500 after:rounded-full' : null;
    }
    return null;
  };

  return (
    <motion.div 
      className="flex flex-col gap-6"
      initial={{ opacity: 0, y: 10 }}
      animate={{ opacity: 1, y: 0 }}
      exit={{ opacity: 0, y: -10 }}
      transition={{ duration: 0.3 }}
    >
      <style>
        {`
          .react-calendar {
            width: 100%;
            background: #18181b;
            border: 1px solid #27272a;
            border-radius: 0.75rem;
            padding: 10px;
            font-family: inherit;
            color: #f4f4f5;
          }
          .react-calendar__navigation button:enabled:hover,
          .react-calendar__navigation button:enabled:focus {
            background-color: #27272a;
            border-radius: 6px;
          }
          .react-calendar__navigation button {
            color: #f4f4f5;
            font-weight: 600;
          }
          .react-calendar__month-view__days__day--weekend {
            color: #f87171;
          }
          .react-calendar__tile {
             color: #a1a1aa;
             padding: 14px 6px;
             position: relative;
          }
          .react-calendar__tile:enabled:hover,
          .react-calendar__tile:enabled:focus {
            background-color: #27272a;
            border-radius: 0.5rem;
          }
          .react-calendar__tile--now {
            background: #3b82f633 !important;
            border-radius: 0.5rem;
            color: #60a5fa !important;
          }
          .react-calendar__tile--active {
            background: #3b82f6 !important;
            border-radius: 0.5rem;
            color: white !important;
          }
          .react-calendar__month-view__weekdays__weekday abbr {
             text-decoration: none;
             text-transform: capitalize;
             font-size: 11px;
             color: #71717a;
          }
        `}
      </style>

      <div className="mb-2">
        <h1 className="text-2xl font-semibold text-zinc-100 tracking-tight">Revision Planner</h1>
        <p className="text-sm text-zinc-400 mt-1">Schedule and review topics using spaced repetition principles.</p>
      </div>

      <div className="grid grid-cols-1 xl:grid-cols-3 gap-8">
        
        {/* Calendar Sidebar */}
        <div className="xl:col-span-1 flex flex-col gap-6">
          <div className="bg-zinc-900 border border-zinc-800 rounded-xl p-4 shadow-sm">
            <Calendar 
              onChange={setSelectedDate} 
              value={selectedDate}
              tileClassName={tileClassName}
            />
          </div>

          <div className="bg-zinc-900 border border-zinc-800 rounded-xl p-5 shadow-sm">
            <h3 className="text-[13px] font-bold text-zinc-300 uppercase tracking-widest mb-4 flex items-center gap-2">
              <FiCalendar /> Selected Date
            </h3>
            <p className="text-blue-400 font-semibold mb-3">{format(selectedDate, 'MMMM d, yyyy')}</p>
            
            {selectedDateRevisions.length === 0 ? (
              <p className="text-sm text-zinc-500">No revisions scheduled for this date.</p>
            ) : (
              <div className="flex flex-col gap-3">
                {selectedDateRevisions.map(rev => (
                  <div key={rev.id} className="bg-zinc-950 border border-zinc-800 rounded-lg p-3 flex items-start justify-between gap-3">
                    <div className="flex-1">
                      <p className={`text-sm font-medium ${rev.status === 'Completed' ? 'text-zinc-500 line-through' : 'text-zinc-200'}`}>
                        {rev.title}
                      </p>
                      <span className={`text-[10px] uppercase font-bold tracking-widest px-1.5 py-0.5 rounded border mt-2 inline-block ${rev.status === 'Completed' ? 'bg-emerald-500/10 text-emerald-500 border-emerald-500/20' : 'bg-amber-500/10 text-amber-500 border-amber-500/20'}`}>
                        {rev.status}
                      </span>
                    </div>
                    <div className="flex items-center gap-2 shrink-0">
                      <button onClick={() => toggleStatus(rev)} className={`p-1.5 rounded-md transition-colors ${rev.status === 'Completed' ? 'text-zinc-500 hover:text-zinc-300' : 'text-emerald-500 hover:bg-emerald-500/10'}`}>
                        <FiCheckCircle title="Toggle Status" />
                      </button>
                      <button onClick={() => deleteRevision(rev.id)} className="p-1.5 rounded-md text-zinc-600 hover:text-red-400 hover:bg-red-400/10 transition-colors">
                        <FiTrash2 title="Delete" />
                      </button>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>
        </div>

        {/* Global List */}
        <div className="xl:col-span-2 flex flex-col gap-6">
          
          {/* Overdue */}
          {overdueRevisions.length > 0 && (
            <div className="bg-red-500/5 border border-red-500/20 rounded-xl p-5 shadow-sm">
              <h3 className="text-[13px] font-bold text-red-500 uppercase tracking-widest mb-4 flex items-center gap-2">
                <FiAlertCircle /> Overdue Revisions
              </h3>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                {overdueRevisions.map(rev => (
                  <div key={rev.id} className="bg-zinc-900/80 border border-red-500/10 rounded-lg p-4 flex items-start justify-between">
                    <div>
                      <p className="text-sm font-medium text-zinc-200">{rev.title}</p>
                      <p className="text-xs text-red-400/80 flex items-center gap-1 mt-1.5"><FiClock className="w-3 h-3"/> Due {format(new Date(rev.date), 'MMM d')}</p>
                    </div>
                    <button onClick={() => toggleStatus(rev)} className="ml-3 text-zinc-500 hover:text-emerald-400 transition-colors">
                      <FiCheckCircle className="w-5 h-5" />
                    </button>
                  </div>
                ))}
              </div>
            </div>
          )}

          {/* Upcoming */}
          <div className="bg-zinc-900 border border-zinc-800 rounded-xl p-6 shadow-sm flex-1">
            <h3 className="text-[13px] font-bold text-zinc-300 uppercase tracking-widest mb-5 flex items-center gap-2">
              <FiClock /> Upcoming Revisions
            </h3>
            
            {upcomingRevisions.length === 0 ? (
               <div className="border border-dashed border-zinc-800 rounded-xl p-12 flex flex-col items-center justify-center text-center h-[200px]">
                 <FiCalendar className="text-zinc-700 w-8 h-8 mb-3" />
                 <p className="text-zinc-300 font-medium">No upcoming revisions</p>
                 <p className="text-sm text-zinc-500 mt-1 max-w-[250px]">Revisions automatically schedule 3 days after task or topic completion.</p>
               </div>
            ) : (
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                {upcomingRevisions.map(rev => (
                  <div key={rev.id} className="bg-zinc-950 border border-zinc-800 rounded-lg p-4 flex items-start justify-between">
                    <div>
                      <p className="text-sm font-medium text-zinc-200">{rev.title}</p>
                      <p className="text-xs text-blue-400/80 flex items-center gap-1 mt-1.5"><FiCalendar className="w-3 h-3"/> {format(new Date(rev.date), 'MMMM d')}</p>
                    </div>
                    <button onClick={() => toggleStatus(rev)} className="ml-3 text-zinc-500 hover:text-emerald-400 transition-colors">
                      <FiCheckCircle className="w-5 h-5" />
                    </button>
                  </div>
                ))}
              </div>
            )}
          </div>

        </div>

      </div>
    </motion.div>
  );
};

export default Revision;
