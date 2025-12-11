import React from 'react';
import { 
  BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, 
  PieChart, Pie, Cell 
} from 'recharts';
import { Task } from '../types';

interface StatsViewProps {
  tasks: Task[];
  completionRate: number;
}

export const StatsView: React.FC<StatsViewProps> = ({ tasks, completionRate }) => {
  // Prepare data for Weekly Activity
  const getLast7Days = () => {
    const days = [];
    for (let i = 6; i >= 0; i--) {
      const d = new Date();
      d.setDate(d.getDate() - i);
      days.push(d.toISOString().split('T')[0]);
    }
    return days;
  };

  const weeklyData = getLast7Days().map(date => {
    const dayTasks = tasks.filter(t => t.date === date);
    return {
      name: date.slice(5), // MM-DD
      completed: dayTasks.filter(t => t.completed).length,
      pending: dayTasks.filter(t => !t.completed).length
    };
  });

  // Prepare data for Category Distribution
  const categories = ['work', 'health', 'personal', 'study'];
  const pieData = categories.map(cat => ({
    name: cat.charAt(0).toUpperCase() + cat.slice(1),
    value: tasks.filter(t => t.category === cat).length
  })).filter(d => d.value > 0);

  const COLORS = ['#6366f1', '#10b981', '#a855f7', '#f59e0b'];

  return (
    <div className="space-y-6 animate-fade-in">
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        
        {/* Weekly Activity Chart */}
        <div className="bg-white p-6 rounded-2xl shadow-sm border border-slate-200">
          <h3 className="text-lg font-bold text-slate-800 mb-6">Actividad (Últimos 7 días)</h3>
          <div className="h-64 w-full">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={weeklyData} margin={{ top: 5, right: 20, bottom: 5, left: -20 }}>
                <CartesianGrid strokeDasharray="3 3" stroke="#f1f5f9" vertical={false} />
                <XAxis dataKey="name" axisLine={false} tickLine={false} tick={{fill: '#64748b', fontSize: 12}} dy={10} />
                <YAxis axisLine={false} tickLine={false} tick={{fill: '#64748b', fontSize: 12}} />
                <Tooltip 
                  cursor={{fill: '#f8fafc'}}
                  contentStyle={{borderRadius: '8px', border: 'none', boxShadow: '0 4px 6px -1px rgb(0 0 0 / 0.1)'}} 
                />
                <Bar dataKey="completed" stackId="a" fill="#4f46e5" radius={[0, 0, 4, 4]} name="Completadas" />
                <Bar dataKey="pending" stackId="a" fill="#e2e8f0" radius={[4, 4, 0, 0]} name="Pendientes" />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </div>

        {/* Category Distribution Chart */}
        <div className="bg-white p-6 rounded-2xl shadow-sm border border-slate-200">
          <h3 className="text-lg font-bold text-slate-800 mb-6">Distribución por Categoría</h3>
          <div className="h-64 w-full flex items-center justify-center">
            {pieData.length > 0 ? (
              <ResponsiveContainer width="100%" height="100%">
                <PieChart>
                  <Pie
                    data={pieData}
                    cx="50%"
                    cy="50%"
                    innerRadius={60}
                    outerRadius={80}
                    paddingAngle={5}
                    dataKey="value"
                  >
                    {pieData.map((entry, index) => (
                      <Cell key={`cell-${index}`} fill={COLORS[index % COLORS.length]} />
                    ))}
                  </Pie>
                  <Tooltip contentStyle={{borderRadius: '8px', border: 'none'}} />
                </PieChart>
              </ResponsiveContainer>
            ) : (
              <div className="text-slate-400 text-sm">No hay datos suficientes aún</div>
            )}
          </div>
          <div className="flex justify-center gap-4 mt-4 flex-wrap">
             {pieData.map((entry, index) => (
               <div key={entry.name} className="flex items-center gap-2 text-xs text-slate-600">
                 <span className="w-2 h-2 rounded-full" style={{backgroundColor: COLORS[index % COLORS.length]}}></span>
                 {entry.name}
               </div>
             ))}
          </div>
        </div>
      </div>
    </div>
  );
};