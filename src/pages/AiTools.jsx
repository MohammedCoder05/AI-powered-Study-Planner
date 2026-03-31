import { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { FiCpu, FiFileText, FiHelpCircle, FiLayers, FiAlertTriangle, FiCheck } from 'react-icons/fi';
import { generateAIContent } from '../services/aiService';

const AiTools = () => {
  const [topic, setTopic] = useState('');
  const [loading, setLoading] = useState(false);
  const [activeType, setActiveType] = useState(null);
  const [result, setResult] = useState('');
  const [error, setError] = useState('');

  const handleGenerate = async (type) => {
    if (!topic.trim()) {
      setError("Please enter a study topic first.");
      return;
    }
    
    setLoading(true);
    setActiveType(type);
    setError('');
    setResult('');
    
    try {
      const content = await generateAIContent(topic.trim(), type);
      setResult(content);
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
      setActiveType(null);
    }
  };

  const copyToClipboard = () => {
    if (result) navigator.clipboard.writeText(result);
  };

  return (
    <motion.div 
      className="flex flex-col gap-6"
      initial={{ opacity: 0, y: 10 }}
      animate={{ opacity: 1, y: 0 }}
      exit={{ opacity: 0, y: -10 }}
      transition={{ duration: 0.3 }}
    >
      <div className="mb-2">
        <h1 className="text-2xl font-semibold text-zinc-100 tracking-tight flex items-center gap-2">
          <FiCpu className="text-blue-500" /> AI Study Assistant
        </h1>
        <p className="text-sm text-zinc-400 mt-1">Generate summaries, practice questions, and flashcards instantly.</p>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        
        {/* Input & Controls Pane */}
        <div className="lg:col-span-4 flex flex-col gap-5">
          <div className="bg-zinc-900 border border-zinc-800 rounded-xl p-6 shadow-sm">
            <h3 className="text-[13px] font-bold text-zinc-300 uppercase tracking-widest mb-4">Topic Generation</h3>
            
            <label className="block text-xs font-semibold text-zinc-500 mb-1.5 uppercase tracking-wider">Target Topic</label>
            <textarea 
              value={topic}
              onChange={(e) => setTopic(e.target.value)}
              className="w-full bg-zinc-950 border border-zinc-800 rounded-lg py-3 px-4 text-sm text-zinc-100 focus:outline-none focus:border-blue-500 focus:ring-1 focus:ring-blue-500 min-h-[120px] resize-none placeholder:text-zinc-600 transition-all"
              placeholder="e.g., Photosynthesis vs Cellular Respiration, React Hooks lifecycle..."
              disabled={loading}
            />

            <div className="flex flex-col gap-3 mt-6">
              <button 
                onClick={() => handleGenerate('summary')}
                disabled={loading}
                className={`flex items-center justify-between w-full p-3 rounded-lg border transition-all ${loading && activeType !== 'summary' ? 'opacity-50 cursor-not-allowed' : ''} ${activeType === 'summary' ? 'bg-blue-500/10 border-blue-500/50 text-blue-400' : 'bg-zinc-950 border-zinc-800 text-zinc-300 hover:border-zinc-700'}`}
              >
                <div className="flex items-center gap-3">
                  <FiFileText className={activeType === 'summary' ? 'text-blue-500' : 'text-zinc-500'} />
                  <span className="text-sm font-semibold">Generate Summary</span>
                </div>
                {activeType === 'summary' && <span className="flex h-3 w-3 relative"><span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-blue-400 opacity-75"></span><span className="relative inline-flex rounded-full h-3 w-3 bg-blue-500"></span></span>}
              </button>

              <button 
                onClick={() => handleGenerate('questions')}
                disabled={loading}
                className={`flex items-center justify-between w-full p-3 rounded-lg border transition-all ${loading && activeType !== 'questions' ? 'opacity-50 cursor-not-allowed' : ''} ${activeType === 'questions' ? 'bg-emerald-500/10 border-emerald-500/50 text-emerald-400' : 'bg-zinc-950 border-zinc-800 text-zinc-300 hover:border-zinc-700'}`}
              >
                <div className="flex items-center gap-3">
                  <FiHelpCircle className={activeType === 'questions' ? 'text-emerald-500' : 'text-zinc-500'} />
                  <span className="text-sm font-semibold">Practice Questions</span>
                </div>
                {activeType === 'questions' && <span className="flex h-3 w-3 relative"><span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-emerald-400 opacity-75"></span><span className="relative inline-flex rounded-full h-3 w-3 bg-emerald-500"></span></span>}
              </button>

              <button 
                onClick={() => handleGenerate('flashcards')}
                disabled={loading}
                className={`flex items-center justify-between w-full p-3 rounded-lg border transition-all ${loading && activeType !== 'flashcards' ? 'opacity-50 cursor-not-allowed' : ''} ${activeType === 'flashcards' ? 'bg-purple-500/10 border-purple-500/50 text-purple-400' : 'bg-zinc-950 border-zinc-800 text-zinc-300 hover:border-zinc-700'}`}
              >
                <div className="flex items-center gap-3">
                  <FiLayers className={activeType === 'flashcards' ? 'text-purple-500' : 'text-zinc-500'} />
                  <span className="text-sm font-semibold">Create Flashcards</span>
                </div>
                {activeType === 'flashcards' && <span className="flex h-3 w-3 relative"><span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-purple-400 opacity-75"></span><span className="relative inline-flex rounded-full h-3 w-3 bg-purple-500"></span></span>}
              </button>
            </div>
          </div>
        </div>

        {/* Output Pane */}
        <div className="lg:col-span-8 flex flex-col">
          <div className="bg-zinc-900 border border-zinc-800 rounded-xl p-6 shadow-sm flex-1 flex flex-col min-h-[400px]">
            <div className="flex items-center justify-between mb-6">
              <h3 className="text-[13px] font-bold text-zinc-300 uppercase tracking-widest flex items-center gap-2">
                Ai Output Console
              </h3>
              {result && (
                 <button onClick={copyToClipboard} className="text-xs font-semibold text-zinc-400 hover:text-white bg-zinc-800 hover:bg-zinc-700 py-1.5 px-3 rounded flex items-center gap-2 transition-colors border border-zinc-700">
                   <FiCheck /> Copy Output
                 </button>
              )}
            </div>

            <AnimatePresence mode="wait">
              {loading ? (
                <motion.div 
                  key="loading"
                  initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}
                  className="flex-1 flex flex-col items-center justify-center text-center text-zinc-500"
                >
                  <div className="w-12 h-12 border-4 border-zinc-800 border-t-blue-500 rounded-full animate-spin mb-4"></div>
                  <p className="font-medium text-blue-400 animate-pulse">Consulting Gemini...</p>
                  <p className="text-xs mt-2 max-w-[200px]">Gathering information and generating your personalized study material.</p>
                </motion.div>
              ) : error ? (
                <motion.div 
                  key="error"
                  initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}
                  className="flex-1 flex flex-col items-center justify-center text-center text-red-400"
                >
                  <FiAlertTriangle className="w-10 h-10 mb-3 opacity-80" />
                  <p className="font-semibold">{error}</p>
                  {error.includes('API key') && (
                     <p className="text-xs mt-2 text-zinc-500 max-w-[300px]">
                       You need to add a valid <code className="bg-zinc-950 px-1 py-0.5 rounded border border-zinc-800">VITE_GEMINI_API_KEY</code> variable to your local <code className="bg-zinc-950 px-1 py-0.5 rounded border border-zinc-800">.env</code> file.
                     </p>
                  )}
                </motion.div>
              ) : result ? (
                <motion.div 
                  key="result"
                  initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}
                  className="flex-1 bg-zinc-950/50 rounded-xl border border-zinc-800/80 p-5 overflow-auto custom-scrollbar"
                >
                  <pre className="text-sm text-zinc-300 font-sans whitespace-pre-wrap leading-relaxed">
                    {result}
                  </pre>
                </motion.div>
              ) : (
                <motion.div 
                  key="empty"
                  initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}
                  className="flex-1 flex flex-col items-center justify-center text-center text-zinc-500"
                >
                  <div className="w-16 h-16 bg-zinc-950 rounded-2xl flex items-center justify-center mb-5 border border-zinc-800 shadow-inner">
                    <FiCpu className="text-zinc-700 w-8 h-8" />
                  </div>
                  <p className="font-medium text-lg text-zinc-300">Ready to Assist</p>
                  <p className="text-sm mt-2 max-w-[280px]">Input a difficult study topic and let StudyMind break it down for you.</p>
                </motion.div>
              )}
            </AnimatePresence>
            
          </div>
        </div>
        
      </div>
    </motion.div>
  );
};

export default AiTools;
