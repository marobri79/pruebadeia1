import React, { useState, useEffect, useCallback } from 'react';
import { Plus, LayoutGrid, BarChart2, MessageSquarePlus, Sparkles, X, BrainCircuit, Mic, Archive, Calendar as CalendarIcon } from 'lucide-react';
import { Task, ViewMode, UserStats } from './types';
import { CalendarView } from './components/CalendarView';
import { StatsView } from './components/StatsView';
import { BacklogView } from './components/BacklogView';
import { StreakCard } from './components/StreakCard';
import { parseTaskWithAI, getAiCoachAdvice } from './services/geminiService';

export default function App() {
  // State
  const [tasks, setTasks] = useState<Task[]>(() => {
    const saved = localStorage.getItem('habitflow_tasks');
    return saved ? JSON.parse(saved) : [];
  });
  
  const [currentDate, setCurrentDate] = useState(new Date());
  const [viewMode, setViewMode] = useState<ViewMode>(ViewMode.CALENDAR);
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [aiInputOpen, setAiInputOpen] = useState(false);
  const [aiInputValue, setAiInputValue] = useState("");
  const [isProcessing, setIsProcessing] = useState(false);
  const [coachAdvice, setCoachAdvice] = useState<string>("");
  const [loadingAdvice, setLoadingAdvice] = useState(false);

  // New Task Form State
  const [newTaskTitle, setNewTaskTitle] = useState("");
  const [newTaskCategory, setNewTaskCategory] = useState<Task['category']>('personal');
  const [newTaskDate, setNewTaskDate] = useState("");
  const [isBacklogTask, setIsBacklogTask] = useState(false);

  // Persistence
  useEffect(() => {
    localStorage.setItem('habitflow_tasks', JSON.stringify(tasks));
  }, [tasks]);

  // Streak Calculation Logic
  const calculateStats = useCallback((): UserStats => {
    const sortedCompleted = tasks
      .filter(t => t.completed && t.date) // Only count tasks with dates for streaks
      .map(t => t.date)
      .sort()
      .filter((date, i, arr) => arr.indexOf(date) === i); // Unique dates

    let currentStreak = 0;
    let longestStreak = 0;
    
    // Calculate Current Streak
    const today = new Date().toISOString().split('T')[0];
    const yesterday = new Date(Date.now() - 86400000).toISOString().split('T')[0];
    
    if (sortedCompleted.includes(today) || sortedCompleted.includes(yesterday)) {
        let streak = 0;
        let checkDate = new Date();
        // If not done today yet, start checking from yesterday
        if (!sortedCompleted.includes(today)) {
            checkDate.setDate(checkDate.getDate() - 1);
        }
        
        while (true) {
            const dateStr = checkDate.toISOString().split('T')[0];
            if (sortedCompleted.includes(dateStr)) {
                streak++;
                checkDate.setDate(checkDate.getDate() - 1);
            } else {
                break;
            }
        }
        currentStreak = streak;
    }

    // Calculate Longest Streak (Simplified algorithm for demo)
    let tempStreak = 0;
    let prevDate: Date | null = null;
    
    sortedCompleted.forEach(dateStr => {
        const d = new Date(dateStr);
        if (isNaN(d.getTime())) return; // Skip invalid dates

        if (prevDate) {
            const diffTime = Math.abs(d.getTime() - prevDate.getTime());
            const diffDays = Math.ceil(diffTime / (1000 * 60 * 60 * 24));
            if (diffDays === 1) {
                tempStreak++;
            } else {
                tempStreak = 1;
            }
        } else {
            tempStreak = 1;
        }
        longestStreak = Math.max(longestStreak, tempStreak);
        prevDate = d;
    });

    const totalCompleted = tasks.filter(t => t.completed).length;
    const completionRate = tasks.length > 0 ? Math.round((totalCompleted / tasks.length) * 100) : 0;

    return { currentStreak, longestStreak, totalCompleted, completionRate };
  }, [tasks]);

  const stats = calculateStats();

  // Handlers
  const toggleTask = (id: string) => {
    setTasks(prev => prev.map(t => t.id === id ? { ...t, completed: !t.completed } : t));
  };

  const moveToToday = (id: string) => {
    const today = new Date().toISOString().split('T')[0];
    setTasks(prev => prev.map(t => t.id === id ? { ...t, date: today } : t));
  };
  
  const deleteTask = (id: string) => {
    if (window.confirm("¿Estás seguro de que quieres eliminar esta tarea?")) {
      setTasks(prev => prev.filter(t => t.id !== id));
    }
  };

  const handleAddTask = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newTaskTitle) return;

    // Use selected date, or empty string if "Sin fecha" checkbox is checked.
    // Fallback to today only if not backlog and date is empty (shouldn't happen with UI logic)
    let finalDate = newTaskDate;
    if (isBacklogTask) {
        finalDate = ""; 
    } else if (!finalDate) {
        finalDate = new Date().toISOString().split('T')[0];
    }

    const task: Task = {
      id: crypto.randomUUID(),
      title: newTaskTitle,
      date: finalDate,
      category: newTaskCategory,
      completed: false
    };

    setTasks(prev => [...prev, task]);
    setIsModalOpen(false);
    setNewTaskTitle("");
    setNewTaskDate("");
    setIsBacklogTask(false);
  };

  const handleAiSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!aiInputValue.trim()) return;

    setIsProcessing(true);
    const result = await parseTaskWithAI(aiInputValue);
    
    if (result) {
        const task: Task = {
            id: crypto.randomUUID(),
            title: result.title || "Nueva Tarea",
            date: result.date || "", // Use empty string if AI returns null/empty for backlog
            category: (result.category as Task['category']) || 'personal',
            description: result.description,
            completed: false
        };
        setTasks(prev => [...prev, task]);
        setAiInputValue("");
        setAiInputOpen(false);
    }
    setIsProcessing(false);
  };

  const fetchCoachAdvice = async () => {
    setLoadingAdvice(true);
    const advice = await getAiCoachAdvice(stats, tasks.slice(-5));
    setCoachAdvice(advice);
    setLoadingAdvice(false);
  };

  const openAddModal = (dateStr?: string) => {
    setIsBacklogTask(false);
    if (dateStr) {
        setNewTaskDate(dateStr);
    } else {
        setNewTaskDate(new Date().toISOString().split('T')[0]);
    }
    setIsModalOpen(true);
  };

  return (
    <div className="min-h-screen pb-20 md:pb-0">
      
      {/* Sidebar / Topbar Navigation */}
      <nav className="fixed top-0 w-full z-40 bg-white border-b border-slate-200 px-4 py-3 flex justify-between items-center shadow-sm">
        <div className="flex items-center gap-2 text-indigo-600">
          <BrainCircuit size={28} />
          <h1 className="text-xl font-bold tracking-tight text-slate-900">HabitFlow AI</h1>
        </div>
        <div className="flex items-center gap-2">
            <button 
                onClick={() => setAiInputOpen(true)}
                className="hidden md:flex items-center gap-2 bg-gradient-to-r from-indigo-500 to-purple-600 text-white px-4 py-2 rounded-lg hover:shadow-lg transition-all text-sm font-medium"
            >
                <Sparkles size={16} />
                IA Mágica
            </button>
        </div>
      </nav>

      {/* Main Content */}
      <main className="pt-20 px-4 max-w-6xl mx-auto">
        
        {/* Stats Summary */}
        <StreakCard stats={stats} />

        {/* AI Coach Section */}
        <div className="mb-6 bg-gradient-to-r from-indigo-50 to-purple-50 p-4 rounded-xl border border-indigo-100 flex items-start gap-3">
            <div className="bg-white p-2 rounded-full shadow-sm text-indigo-500">
                <Sparkles size={20} />
            </div>
            <div className="flex-1">
                <h3 className="text-sm font-bold text-indigo-900 mb-1">Tu Coach IA</h3>
                <p className="text-slate-600 text-sm leading-relaxed">
                    {coachAdvice || "Haz clic en el botón para analizar tu rendimiento y recibir consejos personalizados."}
                </p>
                {!coachAdvice && (
                    <button 
                        onClick={fetchCoachAdvice}
                        disabled={loadingAdvice}
                        className="mt-2 text-xs font-semibold text-indigo-600 hover:text-indigo-800 underline disabled:opacity-50"
                    >
                        {loadingAdvice ? "Analizando..." : "Analizar mi progreso"}
                    </button>
                )}
            </div>
        </div>

        {/* View Toggle */}
        <div className="flex items-center gap-4 mb-6 overflow-x-auto pb-2 scrollbar-hide">
          <div className="bg-slate-100 p-1 rounded-lg flex space-x-1 shrink-0">
            <button 
              onClick={() => setViewMode(ViewMode.CALENDAR)}
              className={`px-4 py-2 rounded-md text-sm font-medium transition-all flex items-center gap-2 ${viewMode === ViewMode.CALENDAR ? 'bg-white text-slate-800 shadow-sm' : 'text-slate-500 hover:text-slate-700'}`}
            >
              <LayoutGrid size={16} />
              Calendario
            </button>
            <button 
              onClick={() => setViewMode(ViewMode.BACKLOG)}
              className={`px-4 py-2 rounded-md text-sm font-medium transition-all flex items-center gap-2 ${viewMode === ViewMode.BACKLOG ? 'bg-white text-slate-800 shadow-sm' : 'text-slate-500 hover:text-slate-700'}`}
            >
              <Archive size={16} />
              Pendientes
            </button>
            <button 
              onClick={() => setViewMode(ViewMode.STATS)}
              className={`px-4 py-2 rounded-md text-sm font-medium transition-all flex items-center gap-2 ${viewMode === ViewMode.STATS ? 'bg-white text-slate-800 shadow-sm' : 'text-slate-500 hover:text-slate-700'}`}
            >
              <BarChart2 size={16} />
              Estadísticas
            </button>
          </div>
        </div>

        {/* Content Views */}
        {viewMode === ViewMode.CALENDAR && (
          <CalendarView 
            tasks={tasks} 
            currentDate={currentDate} 
            onDateChange={setCurrentDate} 
            onToggleTask={toggleTask}
            onAddTask={openAddModal}
          />
        )}
        
        {viewMode === ViewMode.BACKLOG && (
          <BacklogView 
            tasks={tasks}
            onToggleTask={toggleTask}
            onMoveToToday={moveToToday}
            onDeleteTask={deleteTask}
          />
        )}

        {viewMode === ViewMode.STATS && (
          <StatsView tasks={tasks} completionRate={stats.completionRate} />
        )}
      </main>

      {/* Floating Action Button (Mobile) */}
      <button 
        onClick={() => setIsModalOpen(true)}
        className="md:hidden fixed bottom-6 right-6 w-14 h-14 bg-indigo-600 text-white rounded-full shadow-xl flex items-center justify-center hover:bg-indigo-700 transition-colors z-30"
      >
        <Plus size={28} />
      </button>

      {/* Desktop Add Button (Fixed to prevent layout shift) */}
      <div className="fixed bottom-8 right-8 hidden md:block z-30 space-y-3">
        <button 
            onClick={() => setAiInputOpen(true)}
            className="w-12 h-12 bg-white text-purple-600 border border-purple-200 rounded-full shadow-lg flex items-center justify-center hover:bg-purple-50 transition-colors"
            title="Crear con IA"
        >
            <Sparkles size={20} />
        </button>
        <button 
            onClick={() => openAddModal()}
            className="w-14 h-14 bg-indigo-600 text-white rounded-full shadow-xl flex items-center justify-center hover:scale-105 transition-transform"
        >
            <Plus size={28} />
        </button>
      </div>

      {/* Manual Task Modal */}
      {isModalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/50 backdrop-blur-sm p-4">
          <div className="bg-white rounded-2xl w-full max-w-md shadow-2xl p-6 animate-fade-in-up">
            <div className="flex justify-between items-center mb-4">
              <h3 className="text-xl font-bold text-slate-800">Nueva Tarea</h3>
              <button onClick={() => setIsModalOpen(false)} className="text-slate-400 hover:text-slate-600">
                <X size={24} />
              </button>
            </div>
            <form onSubmit={handleAddTask} className="space-y-4">
              <div>
                <label className="block text-sm font-medium text-slate-700 mb-1">Título</label>
                <input 
                  type="text" 
                  value={newTaskTitle}
                  onChange={(e) => setNewTaskTitle(e.target.value)}
                  placeholder="Ej: Leer 30 minutos"
                  className="w-full px-4 py-2 rounded-lg border border-slate-300 focus:ring-2 focus:ring-indigo-500 focus:border-indigo-500 outline-none transition-all"
                  autoFocus
                />
              </div>
              <div className="grid grid-cols-1 gap-4">
                 <div>
                    <label className="block text-sm font-medium text-slate-700 mb-1">Fecha</label>
                    <div className="flex items-center gap-3">
                        <div className="relative flex-1">
                            <input 
                                type="date" 
                                value={newTaskDate}
                                onChange={(e) => {
                                    setNewTaskDate(e.target.value);
                                    setIsBacklogTask(false);
                                }}
                                disabled={isBacklogTask}
                                className={`w-full px-4 py-2 rounded-lg border border-slate-300 focus:ring-2 focus:ring-indigo-500 outline-none ${isBacklogTask ? 'bg-slate-100 text-slate-400' : ''}`}
                            />
                        </div>
                        <label className="flex items-center gap-2 cursor-pointer text-sm text-slate-600 whitespace-nowrap bg-slate-50 px-3 py-2 rounded-lg border border-slate-200 hover:bg-slate-100 transition-colors">
                            <input 
                                type="checkbox" 
                                checked={isBacklogTask}
                                onChange={(e) => {
                                    setIsBacklogTask(e.target.checked);
                                    if (e.target.checked) setNewTaskDate("");
                                }}
                                className="w-4 h-4 text-indigo-600 rounded focus:ring-indigo-500 border-gray-300"
                            />
                            Sin fecha
                        </label>
                    </div>
                </div>

                <div>
                  <label className="block text-sm font-medium text-slate-700 mb-1">Categoría</label>
                  <select 
                    value={newTaskCategory}
                    onChange={(e) => setNewTaskCategory(e.target.value as Task['category'])}
                    className="w-full px-4 py-2 rounded-lg border border-slate-300 focus:ring-2 focus:ring-indigo-500 outline-none"
                  >
                    <option value="personal">Personal</option>
                    <option value="work">Trabajo</option>
                    <option value="study">Estudio</option>
                    <option value="health">Salud</option>
                  </select>
                </div>
              </div>
              <button 
                type="submit" 
                className="w-full bg-indigo-600 text-white py-3 rounded-lg font-medium hover:bg-indigo-700 transition-colors mt-2"
              >
                Guardar Tarea
              </button>
            </form>
          </div>
        </div>
      )}

      {/* AI Input Modal */}
      {aiInputOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/50 backdrop-blur-sm p-4">
          <div className="bg-white rounded-2xl w-full max-w-lg shadow-2xl overflow-hidden animate-fade-in-up">
            <div className="bg-gradient-to-r from-indigo-600 to-purple-600 p-6 text-white">
                <div className="flex justify-between items-start">
                    <div>
                        <h3 className="text-xl font-bold flex items-center gap-2">
                            <Sparkles size={20} className="text-yellow-300" />
                            Crear con IA
                        </h3>
                        <p className="text-indigo-100 text-sm mt-1">
                            Describe tu tarea. Ej: "Comprar pan" o "Leer un libro algún día"
                        </p>
                    </div>
                    <button onClick={() => setAiInputOpen(false)} className="text-white/80 hover:text-white">
                        <X size={24} />
                    </button>
                </div>
            </div>
            <div className="p-6">
                <form onSubmit={handleAiSubmit}>
                    <div className="relative">
                        <textarea 
                            value={aiInputValue}
                            onChange={(e) => setAiInputValue(e.target.value)}
                            placeholder="Escribe aquí..."
                            className="w-full h-32 p-4 rounded-xl bg-slate-50 border border-slate-200 focus:ring-2 focus:ring-indigo-500 focus:border-indigo-500 outline-none resize-none text-slate-700"
                            autoFocus
                        />
                        <div className="absolute bottom-3 right-3 text-slate-400">
                             <Mic size={20} />
                        </div>
                    </div>
                    <button 
                        type="submit" 
                        disabled={isProcessing || !aiInputValue.trim()}
                        className="w-full mt-4 bg-slate-900 text-white py-3 rounded-xl font-medium hover:bg-slate-800 transition-colors disabled:opacity-50 flex items-center justify-center gap-2"
                    >
                        {isProcessing ? (
                            <>
                                <div className="w-5 h-5 border-2 border-white/30 border-t-white rounded-full animate-spin" />
                                Procesando...
                            </>
                        ) : (
                            <>
                                <Sparkles size={18} />
                                Generar Tarea
                            </>
                        )}
                    </button>
                </form>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}