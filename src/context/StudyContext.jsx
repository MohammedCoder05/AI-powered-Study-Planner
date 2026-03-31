import { createContext, useContext, useState, useEffect } from 'react';

const StudyContext = createContext();

export const useStudyContext = () => {
  const context = useContext(StudyContext);
  if (!context) {
    throw new Error('useStudyContext must be used within a StudyProvider');
  }
  return context;
};

const loadFromStorage = (key, defaultValue) => {
  try {
    const stored = localStorage.getItem(key);
    return stored ? JSON.parse(stored) : defaultValue;
  } catch (error) {
    console.error(`Error loading ${key} from localStorage:`, error);
    return defaultValue;
  }
};

export const StudyProvider = ({ children }) => {
  // Initialize state from localStorage or default to empty arrays
  const [subjects, setSubjects] = useState(() => loadFromStorage('study_subjects', []));
  const [topics, setTopics] = useState(() => loadFromStorage('study_topics', []));
  const [tasks, setTasks] = useState(() => loadFromStorage('study_tasks', []));
  const [revisionSchedules, setRevisionSchedules] = useState(() => loadFromStorage('study_revisions', []));

  // Persist to localStorage whenever state changes
  useEffect(() => {
    localStorage.setItem('study_subjects', JSON.stringify(subjects));
  }, [subjects]);

  useEffect(() => {
    localStorage.setItem('study_topics', JSON.stringify(topics));
  }, [topics]);

  useEffect(() => {
    localStorage.setItem('study_tasks', JSON.stringify(tasks));
  }, [tasks]);

  useEffect(() => {
    localStorage.setItem('study_revisions', JSON.stringify(revisionSchedules));
  }, [revisionSchedules]);

  // --------------- Subject CRUD ---------------
  const addSubject = (subject) => {
    setSubjects((prev) => [...prev, subject]);
  };

  const deleteSubject = (id) => {
    setSubjects((prev) => prev.filter((s) => s.id !== id));
    // Optional: cascade delete related topics and tasks
    setTopics((prev) => prev.filter((t) => t.subjectId !== id));
    setTasks((prev) => prev.filter((t) => t.subjectId !== id));
  };

  // --------------- Topic CRUD ---------------
  const addTopic = (topic) => {
    setTopics((prev) => [...prev, topic]);
  };

  const updateTopic = (id, updatedData) => {
    setTopics((prev) => {
      let isCompletedNow = false;
      let topicName = '';
      const updated = prev.map((t) => {
        if (t.id === id) {
          const newTopic = { ...t, ...updatedData };
          if (t.status !== 'Completed' && newTopic.status === 'Completed') {
            isCompletedNow = true;
            topicName = newTopic.name;
          }
          return newTopic;
        }
        return t;
      });

      if (isCompletedNow) {
        const d = new Date();
        d.setDate(d.getDate() + 3);
        addRevision({
          id: crypto.randomUUID(),
          topicId: id,
          title: `Revise Topic: ${topicName}`,
          date: d.toISOString(),
          status: 'Pending'
        });
      }

      return updated;
    });
  };

  const deleteTopic = (id) => {
    setTopics((prev) => prev.filter((t) => t.id !== id));
  };

  // --------------- Task CRUD ---------------
  const addTask = (task) => {
    setTasks((prev) => [...prev, task]);
  };

  const updateTask = (id, updatedData) => {
    setTasks((prev) => {
      let isCompletedNow = false;
      let taskTitle = '';
      const updated = prev.map((t) => {
        if (t.id === id) {
          const newTask = { ...t, ...updatedData };
          if (t.status !== 'Completed' && newTask.status === 'Completed') {
            isCompletedNow = true;
            taskTitle = newTask.title;
          }
          return newTask;
        }
        return t;
      });

      if (isCompletedNow) {
        const d = new Date();
        d.setDate(d.getDate() + 3);
        addRevision({
          id: crypto.randomUUID(),
          taskId: id,
          title: `Revise Task: ${taskTitle}`,
          date: d.toISOString(),
          status: 'Pending'
        });
      }

      return updated;
    });
  };

  const deleteTask = (id) => {
    setTasks((prev) => prev.filter((t) => t.id !== id));
  };

  // --------------- Revision CRUD ---------------
  const addRevision = (revision) => {
    setRevisionSchedules((prev) => [...prev, revision]);
  };

  const updateRevision = (id, updatedData) => {
    setRevisionSchedules((prev) => prev.map((r) => (r.id === id ? { ...r, ...updatedData } : r)));
  };

  const deleteRevision = (id) => {
    setRevisionSchedules((prev) => prev.filter((r) => r.id !== id));
  };

  // Provide all state objects and functions to components
  const value = {
    subjects,
    topics,
    tasks,
    revisionSchedules,
    addSubject,
    deleteSubject,
    addTopic,
    updateTopic,
    deleteTopic,
    addTask,
    updateTask,
    deleteTask,
    addRevision,
    updateRevision,
    deleteRevision
  };

  return <StudyContext.Provider value={value}>{children}</StudyContext.Provider>;
};
