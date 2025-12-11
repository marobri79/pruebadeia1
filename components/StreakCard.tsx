import React from 'react';
import { Flame, Trophy, Target } from 'lucide-react';
import { UserStats } from '../types';

interface StreakCardProps {
  stats: UserStats;
}

export const StreakCard: React.FC<StreakCardProps> = ({ stats }) => {
  return (
    <div className="grid grid-cols-1 md:grid-cols-3 gap-4 mb-6">
      <div className="bg-white rounded-xl p-4 shadow-sm border border-slate-200 flex items-center space-x-4 transition-transform hover:scale-105">
        <div className={`p-3 rounded-full ${stats.currentStreak > 0 ? 'bg-orange-100 text-orange-600' : 'bg-slate-100 text-slate-400'}`}>
          <Flame size={24} fill={stats.currentStreak > 0 ? "currentColor" : "none"} />
        </div>
        <div>
          <p className="text-sm text-slate-500 font-medium">Racha Actual</p>
          <p className="text-2xl font-bold text-slate-800">{stats.currentStreak} <span className="text-xs font-normal text-slate-400">días</span></p>
        </div>
      </div>

      <div className="bg-white rounded-xl p-4 shadow-sm border border-slate-200 flex items-center space-x-4 transition-transform hover:scale-105">
        <div className="p-3 rounded-full bg-yellow-100 text-yellow-600">
          <Trophy size={24} />
        </div>
        <div>
          <p className="text-sm text-slate-500 font-medium">Mejor Racha</p>
          <p className="text-2xl font-bold text-slate-800">{stats.longestStreak} <span className="text-xs font-normal text-slate-400">días</span></p>
        </div>
      </div>

      <div className="bg-white rounded-xl p-4 shadow-sm border border-slate-200 flex items-center space-x-4 transition-transform hover:scale-105">
        <div className="p-3 rounded-full bg-indigo-100 text-indigo-600">
          <Target size={24} />
        </div>
        <div>
          <p className="text-sm text-slate-500 font-medium">Completadas</p>
          <p className="text-2xl font-bold text-slate-800">{stats.totalCompleted}</p>
        </div>
      </div>
    </div>
  );
};