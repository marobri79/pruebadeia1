import React from 'react';
import { Task, CATEGORY_COLORS } from '../types';
import { ChevronLeft, ChevronRight, CheckCircle, Circle } from 'lucide-react';

interface CalendarViewProps {
  tasks: Task[];
  currentDate: Date;
  onDateChange: (date: Date) => void;
  onToggleTask: (taskId: string) => void;
  onAddTask: (dateStr: string) => void;
}

export const CalendarView: React.FC<CalendarViewProps> = ({ 
  tasks, 
  currentDate, 
  onDateChange,
  onToggleTask,
  onAddTask
}) => {
  const getDaysInMonth = (year: number, month: number) => new Date(year, month + 1, 0).getDate();
  const getFirstDayOfMonth = (year: number, month: number) => new Date(year, month, 1).getDay();

  const year = currentDate.getFullYear();
  const month = currentDate.getMonth();
  
  const daysInMonth = getDaysInMonth(year, month);
  const firstDay = getFirstDayOfMonth(year, month); // 0 = Sunday
  
  // Adjust for Monday start (Spanish standard)
  const startingSlot = firstDay === 0 ? 6 : firstDay - 1;

  const daysArray = Array.from({ length: daysInMonth }, (_, i) => i + 1);
  const blanksArray = Array.from({ length: startingSlot }, (_, i) => i);

  const monthNames = [
    "Enero", "Febrero", "Marzo", "Abril", "Mayo", "Junio",
    "Julio", "Agosto", "Septiembre", "Octubre", "Noviembre", "Diciembre"
  ];

  const handlePrevMonth = () => {
    onDateChange(new Date(year, month - 1, 1));
  };

  const handleNextMonth = () => {
    onDateChange(new Date(year, month + 1, 1));
  };

  const getTasksForDay = (day: number) => {
    const dateStr = `${year}-${String(month + 1).padStart(2, '0')}-${String(day).padStart(2, '0')}`;
    return tasks.filter(t => t.date === dateStr);
  };

  return (
    <div className="bg-white rounded-2xl shadow-sm border border-slate-200 overflow-hidden">
      {/* Header */}
      <div className="flex items-center justify-between p-4 bg-white border-b border-slate-100">
        <h2 className="text-xl font-bold text-slate-800 capitalize">
          {monthNames[month]} {year}
        </h2>
        <div className="flex space-x-2">
          <button onClick={handlePrevMonth} className="p-2 hover:bg-slate-100 rounded-full transition-colors">
            <ChevronLeft size={20} />
          </button>
          <button onClick={handleNextMonth} className="p-2 hover:bg-slate-100 rounded-full transition-colors">
            <ChevronRight size={20} />
          </button>
        </div>
      </div>

      {/* Weekday Headers */}
      <div className="grid grid-cols-7 border-b border-slate-100 bg-slate-50">
        {['Lun', 'Mar', 'Mié', 'Jue', 'Vie', 'Sáb', 'Dom'].map(day => (
          <div key={day} className="py-2 text-center text-xs font-semibold text-slate-500 uppercase tracking-wide">
            {day}
          </div>
        ))}
      </div>

      {/* Days Grid */}
      <div className="grid grid-cols-7 auto-rows-fr">
        {blanksArray.map(i => (
          <div key={`blank-${i}`} className="min-h-[120px] bg-slate-50/50 border-r border-b border-slate-100" />
        ))}
        
        {daysArray.map(day => {
          const dayTasks = getTasksForDay(day);
          const dateStr = `${year}-${String(month + 1).padStart(2, '0')}-${String(day).padStart(2, '0')}`;
          const isToday = new Date().toISOString().split('T')[0] === dateStr;

          return (
            <div 
              key={day} 
              className={`min-h-[120px] p-2 border-r border-b border-slate-100 transition-colors hover:bg-slate-50 relative group flex flex-col`}
            >
              <div className="flex justify-between items-start mb-1">
                <span className={`text-sm font-medium w-7 h-7 flex items-center justify-center rounded-full ${isToday ? 'bg-indigo-600 text-white' : 'text-slate-700'}`}>
                  {day}
                </span>
                <button 
                  onClick={() => onAddTask(dateStr)}
                  className="opacity-0 group-hover:opacity-100 text-xs bg-indigo-50 text-indigo-600 px-2 py-1 rounded hover:bg-indigo-100 transition-all"
                >
                  +
                </button>
              </div>

              <div className="flex-1 overflow-y-auto space-y-1 custom-scrollbar">
                {dayTasks.map(task => (
                  <div 
                    key={task.id}
                    onClick={() => onToggleTask(task.id)}
                    className={`text-xs p-1.5 rounded border cursor-pointer flex items-center gap-1.5 transition-all
                      ${task.completed ? 'bg-slate-100 border-slate-200 text-slate-400' : CATEGORY_COLORS[task.category]}
                    `}
                  >
                    {task.completed ? <CheckCircle size={10} /> : <Circle size={10} />}
                    <span className={`truncate ${task.completed ? 'line-through' : ''}`}>
                      {task.title}
                    </span>
                  </div>
                ))}
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
};