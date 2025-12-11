import React from 'react';
import { Task, CATEGORY_COLORS } from '../types';
import { Circle, CheckCircle, CalendarPlus, Trash2, Archive } from 'lucide-react';

interface BacklogViewProps {
  tasks: Task[];
  onToggleTask: (taskId: string) => void;
  onMoveToToday: (taskId: string) => void;
  onDeleteTask: (taskId: string) => void;
}

export const BacklogView: React.FC<BacklogViewProps> = ({ 
  tasks, 
  onToggleTask,
  onMoveToToday,
  onDeleteTask
}) => {
  // Filter for tasks with empty date string
  const backlogTasks = tasks.filter(t => !t.date);

  if (backlogTasks.length === 0) {
    return (
      <div className="flex flex-col items-center justify-center py-16 bg-white rounded-2xl border border-slate-200 border-dashed animate-fade-in">
        <div className="bg-indigo-50 p-4 rounded-full mb-4">
          <Archive size={32} className="text-indigo-400" />
        </div>
        <h3 className="text-lg font-semibold text-slate-700">Tu lista está vacía</h3>
        <p className="text-slate-500 text-sm mt-1">No tienes tareas pendientes sin fecha.</p>
      </div>
    );
  }

  return (
    <div className="bg-white rounded-2xl shadow-sm border border-slate-200 overflow-hidden animate-fade-in">
      <div className="p-4 border-b border-slate-100 bg-slate-50 flex items-center gap-2">
        <Archive size={20} className="text-slate-500" />
        <h2 className="text-lg font-bold text-slate-800">Mochila de Pendientes</h2>
        <span className="bg-slate-200 text-slate-600 text-xs px-2 py-0.5 rounded-full font-bold">
          {backlogTasks.length}
        </span>
      </div>
      
      <div className="divide-y divide-slate-100">
        {backlogTasks.map(task => (
          <div key={task.id} className="p-4 hover:bg-slate-50 transition-colors flex items-center justify-between group">
            <div className="flex items-center gap-3 flex-1 min-w-0">
              <button 
                onClick={() => onToggleTask(task.id)}
                className={`flex-shrink-0 transition-colors ${task.completed ? 'text-green-500' : 'text-slate-300 hover:text-slate-400'}`}
              >
                {task.completed ? <CheckCircle size={22} /> : <Circle size={22} />}
              </button>
              
              <div className="flex flex-col min-w-0">
                <span className={`font-medium text-slate-800 truncate ${task.completed ? 'line-through text-slate-400' : ''}`}>
                  {task.title}
                </span>
                <div className="flex items-center gap-2 mt-1">
                   <span className={`text-[10px] px-2 py-0.5 rounded border uppercase tracking-wider font-semibold ${CATEGORY_COLORS[task.category]}`}>
                      {task.category}
                   </span>
                   {task.description && (
                     <span className="text-xs text-slate-400 truncate max-w-[200px]">{task.description}</span>
                   )}
                </div>
              </div>
            </div>

            <div className="flex items-center gap-1 opacity-0 group-hover:opacity-100 transition-opacity ml-2">
               <button 
                onClick={() => onMoveToToday(task.id)}
                title="Mover a hoy"
                className="p-2 text-indigo-500 hover:bg-indigo-50 rounded-lg transition-colors"
               >
                 <CalendarPlus size={18} />
               </button>
               <button 
                onClick={() => onDeleteTask(task.id)}
                title="Eliminar"
                className="p-2 text-red-400 hover:bg-red-50 rounded-lg transition-colors"
               >
                 <Trash2 size={18} />
               </button>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
};