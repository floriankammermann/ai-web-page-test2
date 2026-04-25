/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { 
  Plus, 
  Trash2, 
  Clock, 
  User, 
  MapPin, 
  Calendar,
  ChevronLeft,
  ChevronRight,
  Download,
  Settings,
  X
} from 'lucide-react';

// --- Types ---

type Day = 'Montag' | 'Dienstag' | 'Mittwoch' | 'Donnerstag' | 'Freitag';

interface Lesson {
  id: string;
  subject: string;
  teacher: string;
  room: string;
  day: Day;
  startTime: string;
  duration: number; // in minutes
  color: string;
}

const DAYS: Day[] = ['Montag', 'Dienstag', 'Mittwoch', 'Donnerstag', 'Freitag'];
const TIMES = Array.from({ length: 11 }, (_, i) => `${i + 7}:45`);

const COLORS = [
  'bg-blue-100 text-blue-800 border-blue-200',
  'bg-green-100 text-green-800 border-green-200',
  'bg-purple-100 text-purple-800 border-purple-200',
  'bg-orange-100 text-orange-800 border-orange-200',
  'bg-pink-100 text-pink-800 border-pink-200',
  'bg-yellow-100 text-yellow-800 border-yellow-200',
  'bg-indigo-100 text-indigo-800 border-indigo-200',
];

// --- Mock Data ---
const initialLessons: Lesson[] = [
  {
    id: '1',
    subject: 'Mathematik',
    teacher: 'Hr. Müller',
    room: 'R102',
    day: 'Montag',
    startTime: '07:45',
    duration: 45,
    color: COLORS[0],
  },
  {
    id: '2',
    subject: 'Deutsch',
    teacher: 'Fr. Schmidt',
    room: 'R205',
    day: 'Dienstag',
    startTime: '08:30',
    duration: 90,
    color: COLORS[1],
  },
  {
    id: '3',
    subject: 'Englisch',
    teacher: 'Ms. Taylor',
    room: 'S03',
    day: 'Mittwoch',
    startTime: '10:15',
    duration: 45,
    color: COLORS[2],
  },
];

export default function App() {
  const [lessons, setLessons] = useState<Lesson[]>(() => {
    const saved = localStorage.getItem('schulplaner_lessons');
    return saved ? JSON.parse(saved) : initialLessons;
  });
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [editingLesson, setEditingLesson] = useState<Lesson | null>(null);

  useEffect(() => {
    localStorage.setItem('schulplaner_lessons', JSON.stringify(lessons));
  }, [lessons]);

  const handleSaveLesson = (lesson: Lesson) => {
    if (editingLesson) {
      setLessons(lessons.map(l => l.id === lesson.id ? lesson : l));
    } else {
      setLessons([...lessons, { ...lesson, id: Math.random().toString(36).substr(2, 9) }]);
    }
    setIsModalOpen(false);
    setEditingLesson(null);
  };

  const handleDeleteLesson = (id: string) => {
    setLessons(lessons.filter(l => l.id !== id));
    setIsModalOpen(false);
    setEditingLesson(null);
  };

  const openAddModal = (day?: Day, startTime?: string) => {
    setEditingLesson(day && startTime ? {
      id: '',
      subject: '',
      teacher: '',
      room: '',
      day,
      startTime,
      duration: 45,
      color: COLORS[Math.floor(Math.random() * COLORS.length)],
    } : null);
    setIsModalOpen(true);
  };

  // Helper to get lessons for a specific cell
  const getLessonAt = (day: Day, time: string) => {
    return lessons.find(l => l.day === day && l.startTime === time);
  };

  return (
    <div className="min-h-screen bg-[#FDFCFB] text-slate-900 font-sans selection:bg-blue-100">
      {/* Header */}
      <header className="sticky top-0 z-10 bg-white/80 backdrop-blur-md border-b border-slate-200 px-6 py-4 flex items-center justify-between">
        <div className="flex items-center gap-3">
          <div className="w-10 h-10 bg-blue-600 rounded-xl flex items-center justify-center text-white shadow-lg shadow-blue-200">
            <Calendar size={24} />
          </div>
          <div>
            <h1 className="text-xl font-bold tracking-tight">Schulplaner Pro</h1>
            <p className="text-xs text-slate-500 font-medium">Klassenverwaltung v1.0</p>
          </div>
        </div>
        
        <div className="flex items-center gap-2">
          <button 
            onClick={() => openAddModal()}
            className="flex items-center gap-2 bg-blue-600 hover:bg-blue-700 text-white px-4 py-2 rounded-lg text-sm font-semibold transition-all shadow-md shadow-blue-100"
          >
            <Plus size={18} />
            <span>Neues Fach</span>
          </button>
          <button className="p-2 text-slate-400 hover:text-slate-600 hover:bg-slate-100 rounded-lg transition-colors">
            <Download size={20} />
          </button>
          <button className="p-2 text-slate-400 hover:text-slate-600 hover:bg-slate-100 rounded-lg transition-colors">
            <Settings size={20} />
          </button>
        </div>
      </header>

      <main className="p-6 overflow-auto">
        {/* Schedule Grid */}
        <div className="bg-white rounded-2xl border border-slate-200 shadow-sm overflow-hidden min-w-[1000px]">
          {/* Days Header */}
          <div className="grid grid-cols-[100px_1fr_1fr_1fr_1fr_1fr] border-b border-slate-100 bg-slate-50/50">
            <div className="p-4 border-r border-slate-100"></div>
            {DAYS.map(day => (
              <div key={day} className="p-4 text-center border-r border-slate-100 last:border-r-0">
                <span className="text-sm font-bold text-slate-500 uppercase tracking-wider">{day}</span>
              </div>
            ))}
          </div>

          {/* Time Slots */}
          {TIMES.map((time, idx) => (
            <div key={time} className="grid grid-cols-[100px_1fr_1fr_1fr_1fr_1fr] border-b border-slate-100 last:border-b-0 min-h-[100px]">
              {/* Time Label */}
              <div className="p-4 border-r border-slate-100 flex flex-col items-center justify-center bg-slate-50/30">
                <span className="text-sm font-bold text-slate-700">{time}</span>
                <span className="text-[10px] text-slate-400 mt-1 font-mono">{idx + 1}. Stunde</span>
              </div>

              {/* Day Cells */}
              {DAYS.map(day => {
                const lesson = getLessonAt(day, time);
                return (
                  <div 
                    key={`${day}-${time}`} 
                    onClick={() => lesson ? (setEditingLesson(lesson), setIsModalOpen(true)) : openAddModal(day, time)}
                    className="p-2 border-r border-slate-100 last:border-r-0 relative group cursor-pointer hover:bg-blue-50/30 transition-colors"
                  >
                    {lesson ? (
                      <motion.div
                        layoutId={lesson.id}
                        className={`absolute inset-1.5 p-3 rounded-xl border flex flex-col justify-between shadow-sm ${lesson.color} group-hover:scale-[1.02] transition-transform`}
                      >
                        <div>
                          <h3 className="text-sm font-bold leading-tight line-clamp-2">{lesson.subject}</h3>
                          <div className="flex items-center gap-1 mt-1.5 opacity-80">
                            <User size={12} />
                            <span className="text-[10px] font-medium">{lesson.teacher}</span>
                          </div>
                        </div>
                        <div className="flex items-center justify-between mt-auto">
                          <div className="flex items-center gap-1 opacity-80">
                            <MapPin size={12} />
                            <span className="text-[10px] font-medium">{lesson.room}</span>
                          </div>
                          <div className="flex items-center gap-1 opacity-60">
                            <Clock size={10} />
                            <span className="text-[10px] font-mono">{lesson.duration}m</span>
                          </div>
                        </div>
                      </motion.div>
                    ) : (
                      <div className="opacity-0 group-hover:opacity-100 flex items-center justify-center h-full">
                        <Plus size={20} className="text-blue-300" />
                      </div>
                    )}
                  </div>
                );
              })}
            </div>
          ))}
        </div>

        {/* Footer Info */}
        <div className="mt-8 flex items-center justify-between text-slate-400 px-2">
          <div className="flex items-center gap-6">
            <div className="flex items-center gap-2">
              <div className="w-2 h-2 rounded-full bg-blue-400"></div>
              <span className="text-xs font-medium">Automatisch gespeichert</span>
            </div>
            <div className="flex items-center gap-2">
              <div className="w-2 h-2 rounded-full bg-green-400"></div>
              <span className="text-xs font-medium">{lessons.length} Fächer geplant</span>
            </div>
          </div>
          <div className="text-[10px] font-mono uppercase tracking-widest">
            Erstellt mit Schulplaner Pro • 2026
          </div>
        </div>
      </main>

      {/* Edit Modal */}
      <AnimatePresence>
        {isModalOpen && (
          <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
            <motion.div 
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              onClick={() => setIsModalOpen(false)}
              className="absolute inset-0 bg-slate-900/60 backdrop-blur-sm"
            />
            
            <motion.div
              layoutId={editingLesson?.id || 'new'}
              initial={{ scale: 0.9, opacity: 0, y: 20 }}
              animate={{ scale: 1, opacity: 1, y: 0 }}
              exit={{ scale: 0.9, opacity: 0, y: 20 }}
              className="relative w-full max-w-md bg-white rounded-2xl shadow-2xl overflow-hidden border border-slate-200"
            >
              <div className="px-6 py-4 border-b border-slate-100 flex items-center justify-between bg-slate-50/50">
                <h2 className="font-bold text-slate-800">
                  {editingLesson?.id ? 'Eintrag bearbeiten' : 'Neuer Unterrichtseintrag'}
                </h2>
                <button 
                  onClick={() => setIsModalOpen(false)}
                  className="p-1 text-slate-400 hover:text-slate-600 transition-colors"
                >
                  <X size={20} />
                </button>
              </div>
              
              <div className="p-6 space-y-4">
                <div>
                  <label className="block text-[10px] font-bold text-slate-400 uppercase tracking-widest mb-1.5 px-0.5">Fach</label>
                  <input 
                    type="text" 
                    placeholder="z.B. Mathematik"
                    value={editingLesson?.subject || ''}
                    onChange={e => setEditingLesson(prev => ({ ...prev!, subject: e.target.value }))}
                    className="w-full px-4 py-2.5 bg-slate-50 border border-slate-200 rounded-xl focus:ring-2 focus:ring-blue-500/20 focus:border-blue-500 outline-none transition-all font-medium"
                  />
                </div>

                <div className="grid grid-cols-2 gap-4">
                  <div>
                    <label className="block text-[10px] font-bold text-slate-400 uppercase tracking-widest mb-1.5 px-0.5">Lehrperson</label>
                    <input 
                      type="text" 
                      placeholder="Name"
                      value={editingLesson?.teacher || ''}
                      onChange={e => setEditingLesson(prev => ({ ...prev!, teacher: e.target.value }))}
                      className="w-full px-4 py-2.5 bg-slate-50 border border-slate-200 rounded-xl focus:ring-2 focus:ring-blue-500/20 focus:border-blue-500 outline-none transition-all font-medium text-sm"
                    />
                  </div>
                  <div>
                    <label className="block text-[10px] font-bold text-slate-400 uppercase tracking-widest mb-1.5 px-0.5">Raum</label>
                    <input 
                      type="text" 
                      placeholder="Raumnummer"
                      value={editingLesson?.room || ''}
                      onChange={e => setEditingLesson(prev => ({ ...prev!, room: e.target.value }))}
                      className="w-full px-4 py-2.5 bg-slate-50 border border-slate-200 rounded-xl focus:ring-2 focus:ring-blue-500/20 focus:border-blue-500 outline-none transition-all font-medium text-sm"
                    />
                  </div>
                </div>

                <div className="grid grid-cols-2 gap-4">
                  <div>
                    <label className="block text-[10px] font-bold text-slate-400 uppercase tracking-widest mb-1.5 px-0.5">Tag</label>
                    <select 
                      value={editingLesson?.day || 'Montag'}
                      onChange={e => setEditingLesson(prev => ({ ...prev!, day: e.target.value as Day }))}
                      className="w-full px-4 py-2.5 bg-slate-50 border border-slate-200 rounded-xl focus:ring-2 focus:ring-blue-500/20 focus:border-blue-500 outline-none transition-all font-medium text-sm"
                    >
                      {DAYS.map(day => <option key={day} value={day}>{day}</option>)}
                    </select>
                  </div>
                  <div>
                    <label className="block text-[10px] font-bold text-slate-400 uppercase tracking-widest mb-1.5 px-0.5">Startzeit</label>
                    <select 
                      value={editingLesson?.startTime || '07:45'}
                      onChange={e => setEditingLesson(prev => ({ ...prev!, startTime: e.target.value }))}
                      className="w-full px-4 py-2.5 bg-slate-50 border border-slate-200 rounded-xl focus:ring-2 focus:ring-blue-500/20 focus:border-blue-500 outline-none transition-all font-medium text-sm font-mono"
                    >
                      {TIMES.map(time => <option key={time} value={time}>{time}</option>)}
                    </select>
                  </div>
                </div>

                <div>
                  <label className="block text-[10px] font-bold text-slate-400 uppercase tracking-widest mb-1.5 px-0.5">Dauer (Minuten)</label>
                  <input 
                    type="number" 
                    value={editingLesson?.duration || 45}
                    onChange={e => setEditingLesson(prev => ({ ...prev!, duration: parseInt(e.target.value) }))}
                    className="w-full px-4 py-2.5 bg-slate-50 border border-slate-200 rounded-xl focus:ring-2 focus:ring-blue-500/20 focus:border-blue-500 outline-none transition-all font-medium text-sm font-mono"
                  />
                </div>

                <div>
                  <label className="block text-[10px] font-bold text-slate-400 uppercase tracking-widest mb-2 px-0.5">Farbe</label>
                  <div className="flex flex-wrap gap-2">
                    {COLORS.map((color, idx) => (
                      <button
                        key={idx}
                        onClick={() => setEditingLesson(prev => ({ ...prev!, color }))}
                        className={`w-8 h-8 rounded-full border-2 transition-all ${color.split(' ')[0]} ${editingLesson?.color === color ? 'border-slate-400 scale-110 shadow-lg' : 'border-transparent hover:scale-105'}`}
                      />
                    ))}
                  </div>
                </div>
              </div>

              <div className="px-6 py-4 bg-slate-50/80 border-t border-slate-100 flex items-center justify-between">
                {editingLesson?.id && (
                  <button 
                    onClick={() => handleDeleteLesson(editingLesson.id)}
                    className="flex items-center gap-2 text-red-500 hover:text-red-600 text-sm font-bold transition-colors"
                  >
                    <Trash2 size={16} />
                    Löschen
                  </button>
                )}
                <div className="flex gap-2 ml-auto">
                  <button 
                    onClick={() => setIsModalOpen(false)}
                    className="px-4 py-2 text-sm font-bold text-slate-500 hover:text-slate-700 transition-colors"
                  >
                    Abbrechen
                  </button>
                  <button 
                    onClick={() => editingLesson && handleSaveLesson(editingLesson)}
                    className="bg-blue-600 hover:bg-blue-700 text-white px-6 py-2 rounded-xl text-sm font-bold shadow-lg shadow-blue-100 transition-all active:scale-95"
                  >
                    Speichern
                  </button>
                </div>
              </div>
            </motion.div>
          </div>
        )}
      </AnimatePresence>
    </div>
  );
}
