import { BrowserRouter as Router, Routes, Route, Navigate } from 'react-router-dom';
import { ToastContainer } from 'react-toastify';
import 'react-toastify/dist/ReactToastify.css';

// Context
import { StudyProvider } from './context/StudyContext';

// Layout
import Layout from './components/Layout';

// Pages
import Dashboard from './pages/Dashboard';
import Subjects from './pages/Subjects';
import Tasks from './pages/Tasks';
import Revision from './pages/Revision';
import AiTools from './pages/AiTools';
import Search from './pages/Search';

function App() {
  return (
    <StudyProvider>
      <Router>
        <Routes>
          <Route path="/" element={<Layout />}>
            <Route index element={<Navigate to="/dashboard" replace />} />
            <Route path="dashboard" element={<Dashboard />} />
            <Route path="search" element={<Search />} />
            <Route path="subjects" element={<Subjects />} />
            <Route path="tasks" element={<Tasks />} />
            <Route path="revision" element={<Revision />} />
            <Route path="ai-tools" element={<AiTools />} />
          </Route>
        </Routes>
        <ToastContainer position="bottom-right" theme="dark" />
      </Router>
    </StudyProvider>
  );
}

export default App;
