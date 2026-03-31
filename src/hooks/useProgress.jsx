import { useMemo } from 'react';
import { useStudyContext } from '../context/StudyContext';
import { format, subDays, isSameDay } from 'date-fns';

const useProgress = () => {
  const { tasks, subjects } = useStudyContext();

  return useMemo(() => {
    // 1. Basic Stats
    const totalTasks = tasks.length;
    const completedTasks = tasks.filter(t => t.status === 'Completed').length;
    const pendingTasks = tasks.filter(t => t.status === 'Pending').length;
    const revisionTasks = tasks.filter(t => t.status === 'Revision').length;

    // 2. Completion Rate
    const completionRate = totalTasks > 0 ? Math.round((completedTasks / totalTasks) * 100) : 0;

    // 3. Subject-wise Progress
    const subjectWiseProgress = subjects.map(subject => {
      const subjectTasks = tasks.filter(t => t.subjectId === subject.id);
      const subTotal = subjectTasks.length;
      const subCompleted = subjectTasks.filter(t => t.status === 'Completed').length;
      return {
        name: subject.name,
        total: subTotal,
        completed: subCompleted,
        percent: subTotal > 0 ? Math.round((subCompleted / subTotal) * 100) : 0,
        fill: subject.color || '#3b82f6' // we can use this in recharts later
      };
    });

    // 4. Weekly Productivity (Last 7 days, based on task deadlines)
    const weekDays = Array.from({ length: 7 }).map((_, i) => subDays(new Date(), 6 - i));
    
    const weeklyProductivity = weekDays.map(day => {
      const tasksForDay = tasks.filter(t => {
        if (!t.deadline) return false;
        const dDate = new Date(t.deadline);
        return isSameDay(dDate, day);
      });
      const dayTotal = tasksForDay.length;
      const dayCompleted = tasksForDay.filter(t => t.status === 'Completed').length;

      return {
        name: format(day, 'EEE'), // E.g., Mon, Tue
        completed: dayCompleted,
        pending: dayTotal - dayCompleted,
        total: dayTotal
      };
    });

    return {
      totalTasks,
      completedTasks,
      pendingTasks,
      revisionTasks,
      completionRate,
      subjectWiseProgress,
      weeklyProductivity
    };
  }, [tasks, subjects]);
};

export default useProgress;
