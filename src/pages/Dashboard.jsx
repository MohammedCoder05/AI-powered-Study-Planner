import { motion } from 'framer-motion';
import { 
  BarChart, Bar, XAxis, YAxis, Tooltip, ResponsiveContainer, 
  LineChart, Line, CartesianGrid, PieChart, Pie, Cell, Legend
} from 'recharts';
import useProgress from '../hooks/useProgress';
import { useStudyContext } from '../context/StudyContext';
import { isPast, endOfDay, isSameDay, format } from 'date-fns';
import { FiCheckCircle, FiClock, FiList, FiRefreshCw, FiAlertCircle, FiBell } from 'react-icons/fi';

const StatCard = ({ title, value, icon, colorClass, borderClass }) => (
  <div className={`bg-zinc-900 border ${borderClass} rounded-xl p-5 shadow-sm flex items-center justify-between`}>
    <div>
      <p className="text-zinc-500 text-xs font-semibold uppercase tracking-wider mb-1">{title}</p>
      <h3 className="text-3xl font-bold text-zinc-100">{value}</h3>
    </div>
    <div className={`w-12 h-12 rounded-full ${colorClass} flex items-center justify-center text-xl`}>
      {icon}
    </div>
  </div>
);

const Dashboard = () => {
  const { 
    totalTasks, completedTasks, pendingTasks, revisionTasks, 
    completionRate, subjectWiseProgress, weeklyProductivity 
  } = useProgress();

  const { revisionSchedules } = useStudyContext();

  const overdueRevisions = revisionSchedules.filter(r => r.status !== 'Completed' && isPast(endOfDay(new Date(r.date))) && !isSameDay(new Date(r.date), new Date()));
  const todayRevisions = revisionSchedules.filter(r => r.status !== 'Completed' && isSameDay(new Date(r.date), new Date()));

  const PIE_COLORS = ['#3b82f6', '#27272a'];

  const completionData = [
    { name: 'Completed', value: completedTasks },
    { name: 'Remaining', value: totalTasks - completedTasks }
  ];

  return (
    <motion.div 
      className="flex flex-col gap-6"
      initial={{ opacity: 0, y: 10 }}
      animate={{ opacity: 1, y: 0 }}
      exit={{ opacity: 0, y: -10 }}
      transition={{ duration: 0.3 }}
    >
      <div className="mb-2 flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-semibold text-zinc-100 tracking-tight">Dashboard</h1>
          <p className="text-sm text-zinc-400 mt-1">Track your study progress and upcoming tasks.</p>
        </div>
      </div>

      {/* Reminders Banner */}
      {(overdueRevisions.length > 0 || todayRevisions.length > 0) && (
        <div className="bg-zinc-900 border border-zinc-800 rounded-xl p-4 shadow-sm flex flex-col sm:flex-row sm:items-center gap-4">
          <div className="bg-blue-500/20 text-blue-400 p-3 rounded-lg self-start sm:self-auto">
            <FiBell className="w-6 h-6" />
          </div>
          <div className="flex-1">
            <h4 className="text-sm font-bold text-zinc-200 mb-1">Active Reminders</h4>
            <div className="flex flex-col gap-1">
              {overdueRevisions.length > 0 && (
                <p className="text-xs text-red-400 font-medium flex items-center gap-1.5"><FiAlertCircle /> You have {overdueRevisions.length} overdue revision{overdueRevisions.length > 1 ? 's' : ''}.</p>
              )}
              {todayRevisions.length > 0 && (
                <p className="text-xs text-blue-400 font-medium flex items-center gap-1.5"><FiClock /> You have {todayRevisions.length} revision{todayRevisions.length > 1 ? 's' : ''} scheduled for today.</p>
              )}
            </div>
          </div>
        </div>
      )}

      {/* Stats Row */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5">
        <StatCard 
          title="Total Tasks" 
          value={totalTasks} 
          icon={<FiList />} 
          colorClass="bg-blue-500/10 text-blue-500" 
          borderClass="border-zinc-800" 
        />
        <StatCard 
          title="Completed" 
          value={completedTasks} 
          icon={<FiCheckCircle />} 
          colorClass="bg-emerald-500/10 text-emerald-500" 
          borderClass="border-emerald-500/20" 
        />
        <StatCard 
          title="Pending" 
          value={pendingTasks} 
          icon={<FiClock />} 
          colorClass="bg-amber-500/10 text-amber-500" 
          borderClass="border-amber-500/20" 
        />
        <StatCard 
          title="Revision" 
          value={revisionTasks} 
          icon={<FiRefreshCw />} 
          colorClass="bg-purple-500/10 text-purple-500" 
          borderClass="border-purple-500/20" 
        />
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6 mt-2">
        
        {/* Weekly Productivity Graph */}
        <div className="bg-zinc-900 border border-zinc-800 rounded-xl p-6 lg:col-span-2 shadow-sm min-h-[350px]">
          <h3 className="text-[13px] font-bold text-zinc-300 uppercase tracking-widest mb-6">Weekly Productivity</h3>
          <div className="h-[280px]">
            <ResponsiveContainer width="100%" height="100%">
              <LineChart data={weeklyProductivity}>
                <CartesianGrid strokeDasharray="3 3" stroke="#27272a" vertical={false} />
                <XAxis dataKey="name" stroke="#52525b" axisLine={false} tickLine={false} tick={{ fontSize: 12 }} dy={10} />
                <YAxis stroke="#52525b" axisLine={false} tickLine={false} tick={{ fontSize: 12 }} dx={-10} />
                <Tooltip 
                  contentStyle={{ backgroundColor: '#18181b', borderColor: '#27272a', borderRadius: '8px', color: '#f4f4f5' }}
                  itemStyle={{ color: '#f4f4f5' }}
                  cursor={{ stroke: '#27272a' }}
                />
                <Legend iconType="circle" wrapperStyle={{ fontSize: '12px', paddingTop: '10px' }} />
                <Line type="monotone" dataKey="completed" name="Completed" stroke="#10b981" strokeWidth={3} dot={{ r: 4, strokeWidth: 2 }} activeDot={{ r: 6 }} />
                <Line type="monotone" dataKey="total" name="Due" stroke="#3b82f6" strokeWidth={2} strokeDasharray="5 5" dot={false} />
              </LineChart>
            </ResponsiveContainer>
          </div>
        </div>

        {/* Overall Completion Percentage */}
        <div className="bg-zinc-900 border border-zinc-800 rounded-xl p-6 shadow-sm min-h-[350px] flex flex-col">
          <h3 className="text-[13px] font-bold text-zinc-300 uppercase tracking-widest mb-2">Completion Rate</h3>
          <div className="flex-1 flex flex-col items-center justify-center relative -mt-4">
            <div className="h-[220px] w-full">
              <ResponsiveContainer width="100%" height="100%">
                <PieChart>
                  <Pie
                    data={totalTasks > 0 ? completionData : [{ name: 'Empty', value: 1 }]}
                    cx="50%"
                    cy="50%"
                    innerRadius={70}
                    outerRadius={90}
                    paddingAngle={5}
                    dataKey="value"
                    stroke="none"
                    cornerRadius={5}
                  >
                    {totalTasks > 0 
                      ? completionData.map((entry, index) => <Cell key={`cell-${index}`} fill={PIE_COLORS[index]} />)
                      : <Cell fill="#27272a" />
                    }
                  </Pie>
                  <Tooltip 
                    contentStyle={{ backgroundColor: '#18181b', borderColor: '#27272a', borderRadius: '8px' }}
                    itemStyle={{ color: '#f4f4f5' }}
                    formatter={(val) => totalTasks > 0 ? val : 0}
                  />
                </PieChart>
              </ResponsiveContainer>
            </div>
            <div className="absolute inset-0 flex flex-col items-center justify-center pointer-events-none pb-4">
              <span className="text-4xl font-bold text-zinc-100">{completionRate}%</span>
              <span className="text-xs font-semibold text-zinc-500 uppercase tracking-widest mt-1">Done</span>
            </div>
          </div>
        </div>

        {/* Subject wise Progress */}
        <div className="bg-zinc-900 border border-zinc-800 rounded-xl p-6 lg:col-span-3 shadow-sm min-h-[350px]">
          <h3 className="text-[13px] font-bold text-zinc-300 uppercase tracking-widest mb-6">Subject Progress</h3>
          {subjectWiseProgress.length === 0 ? (
            <div className="flex flex-col items-center justify-center h-[200px] text-zinc-500">
              <p>No subjects added yet.</p>
            </div>
          ) : (
            <div className="h-[280px]">
              <ResponsiveContainer width="100%" height="100%">
                <BarChart data={subjectWiseProgress} layout="vertical" margin={{ left: 40, right: 20 }}>
                  <CartesianGrid strokeDasharray="3 3" stroke="#27272a" horizontal={true} vertical={false} />
                  <XAxis type="number" stroke="#52525b" axisLine={false} tickLine={false} tick={{ fontSize: 12 }} />
                  <YAxis dataKey="name" type="category" stroke="#a1a1aa" axisLine={false} tickLine={false} tick={{ fontSize: 13, fill: '#e4e4e7' }} width={120} />
                  <Tooltip 
                    cursor={{ fill: '#27272a', opacity: 0.4 }}
                    contentStyle={{ backgroundColor: '#18181b', borderColor: '#27272a', borderRadius: '8px' }}
                  />
                  <Legend wrapperStyle={{ fontSize: '12px', paddingTop: '10px' }} />
                  <Bar dataKey="completed" name="Completed Tasks" radius={[0, 4, 4, 0]} maxBarSize={40}>
                    {subjectWiseProgress.map((entry, index) => (
                      <Cell key={`cell-${index}`} fill={entry.fill || '#3b82f6'} />
                    ))}
                  </Bar>
                </BarChart>
              </ResponsiveContainer>
            </div>
          )}
        </div>

      </div>
    </motion.div>
  );
};

export default Dashboard;
