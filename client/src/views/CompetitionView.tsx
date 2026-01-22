
import React, { useState, useMemo } from 'react';
import { 
  Trophy, 
  Star, 
  Plus, 
  Minus, 
  Users, 
  Trash2, 
  Sparkles, 
  ChevronLeft, 
  PlusCircle, 
  LayoutGrid, 
  BarChart3, 
  Award,
  Settings2,
  X,
  UserPlus,
  Pencil,
  TrendingUp,
  Percent
} from 'lucide-react';
import { AppData, Team, Student } from '../types';

interface CompetitionViewProps {
  data: AppData;
  updateData: (newData: Partial<AppData>) => void;
}

const TEAM_COLORS = [
  { name: 'الزمردي', value: '#10b981' },
  { name: 'الياقوتي', value: '#ef4444' },
  { name: 'اللازوردي', value: '#3b82f6' },
  { name: 'العنبري', value: '#f59e0b' },
  { name: 'الأرجواني', value: '#8b5cf6' },
  { name: 'الوردي', value: '#ec4899' },
  { name: 'الفضي', value: '#94a3b8' },
  { name: 'الذهبي', value: '#fbbf24' },
];

const CompetitionView: React.FC<CompetitionViewProps> = ({ data, updateData }) => {
  const [selectedTeamId, setSelectedTeamId] = useState<string | null>(null);
  const [isAddingTeam, setIsAddingTeam] = useState(false);
  const [editingTeam, setEditingTeam] = useState<Team | null>(null);
  const [isAssigningStudents, setIsAssigningStudents] = useState(false);
  const [newTeam, setNewTeam] = useState({ name: '', color: TEAM_COLORS[0].value });

  const selectedTeam = useMemo(() => 
    data.teams.find(t => t.id === selectedTeamId),
    [data.teams, selectedTeamId]
  );

  const teamStudents = useMemo(() => {
    if (!selectedTeam) return [];
    return data.students.filter(s => selectedTeam.studentIds.includes(s.id));
  }, [data.students, selectedTeam]);

  const teamStats = useMemo(() => {
    if (!selectedTeam || teamStudents.length === 0) return { total: 0, avg: 0, top: null };
    const total = selectedTeam.stars;
    const avg = (total / teamStudents.length).toFixed(1);
    const top = [...teamStudents].sort((a, b) => b.stars - a.stars)[0];
    return { total, avg, top };
  }, [selectedTeam, teamStudents]);

  const handleAddTeam = () => {
    if (!newTeam.name) return;
    const team: Team = {
      id: Date.now().toString(),
      name: newTeam.name,
      stars: 0,
      studentIds: [],
      color: newTeam.color
    };
    updateData({ teams: [...data.teams, team] });
    setIsAddingTeam(false);
    setNewTeam({ name: '', color: TEAM_COLORS[0].value });
  };

  const handleUpdateTeam = () => {
    if (!editingTeam) return;
    const updatedTeams = data.teams.map(t => 
      t.id === editingTeam.id ? editingTeam : t
    );
    updateData({ teams: updatedTeams });
    setEditingTeam(null);
  };

  const handleDeleteTeam = (id: string) => {
    if (confirm('هل أنت متأكد من حذف هذا الفريق؟ سيتم فك ارتباط الطلاب بهذا الفريق.')) {
      updateData({ teams: data.teams.filter(t => t.id !== id) });
      if (selectedTeamId === id) setSelectedTeamId(null);
    }
  };

  const updateStudentStars = (studentId: string, amount: number) => {
    // Update student's individual stars
    const updatedStudents = data.students.map(s => 
      s.id === studentId ? { ...s, stars: Math.max(0, s.stars + amount) } : s
    );
    
    // Also update the team's total stars if the student belongs to one
    const updatedTeams = data.teams.map(t => 
      t.studentIds.includes(studentId) ? { ...t, stars: Math.max(0, t.stars + amount) } : t
    );

    updateData({ students: updatedStudents, teams: updatedTeams });
  };

  const assignStudentToTeam = (studentId: string) => {
    if (!selectedTeamId) return;
    const updatedTeams = data.teams.map(t => {
      if (t.id === selectedTeamId) {
        return { ...t, studentIds: Array.from(new Set([...t.studentIds, studentId])) };
      }
      return { ...t, studentIds: t.studentIds.filter(id => id !== studentId) };
    });
    updateData({ teams: updatedTeams });
  };

  const removeStudentFromTeam = (studentId: string) => {
    if (!selectedTeamId) return;
    const updatedTeams = data.teams.map(t => 
      t.id === selectedTeamId ? { ...t, studentIds: t.studentIds.filter(id => id !== studentId) } : t
    );
    updateData({ teams: updatedTeams });
  };

  const availableStudents = data.students.filter(s => 
    !data.teams.some(t => t.studentIds.includes(s.id))
  );

  if (selectedTeamId && selectedTeam) {
    return (
      <div className="space-y-8 animate-in slide-in-from-right-8 duration-500 pb-20">
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-6 bg-emerald-900/40 p-8 rounded-[3rem] border border-gold/20 shadow-xl relative overflow-hidden">
          <div className="islamic-pattern absolute inset-0 opacity-[0.05] pointer-events-none"></div>
          <div className="flex items-center gap-6 relative z-10">
            <button 
              onClick={() => setSelectedTeamId(null)}
              className="p-4 bg-emerald-950/60 rounded-[2rem] text-gold hover:bg-gold hover:text-emerald-950 transition-all shadow-lg border border-gold/10"
            >
              <ChevronLeft size={28} />
            </button>
            <div className="flex items-center gap-4">
              <div 
                className="w-16 h-16 rounded-[1.5rem] border-2 border-white/20 shadow-2xl flex items-center justify-center text-white text-2xl font-black"
                style={{ backgroundColor: selectedTeam.color }}
              >
                {selectedTeam.name.charAt(0)}
              </div>
              <div>
                <h2 className="text-4xl font-amiri font-bold text-white leading-tight">{selectedTeam.name}</h2>
                <div className="flex gap-4 mt-2">
                  <p className="text-emerald-400 text-xs font-bold flex items-center gap-2">
                    <Users size={14} className="text-gold" /> {teamStudents.length} طلاب
                  </p>
                  <p className="text-gold text-xs font-bold flex items-center gap-2">
                    <Star size={14} fill="currentColor" /> {selectedTeam.stars} نجمة
                  </p>
                </div>
              </div>
            </div>
          </div>
          <div className="flex flex-wrap gap-3 relative z-10">
             <button 
               onClick={() => setEditingTeam(selectedTeam)}
               className="bg-emerald-800/40 text-emerald-100 px-6 py-3 rounded-2xl text-xs font-black border border-emerald-700 hover:border-gold transition-all flex items-center gap-2 shadow-lg"
             >
               <Pencil size={18} /> تعديل
             </button>
             <button 
               onClick={() => setIsAssigningStudents(true)}
               className="bg-gold text-emerald-950 px-6 py-3 rounded-2xl text-xs font-black hover:bg-gold-light transition-all flex items-center gap-2 shadow-lg"
             >
               <UserPlus size={18} /> إضافة طلاب
             </button>
          </div>
        </div>

        {/* Dynamic Analytics Dashboard for Team */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
           <TeamStatCard icon={<TrendingUp />} label="مجموع نقاط الفريق" value={teamStats.total} sub="نجمة ذهبية" color={selectedTeam.color} />
           <TeamStatCard icon={<Percent />} label="متوسط النقاط لكل طالب" value={teamStats.avg} sub="نجمة / طالب" color={selectedTeam.color} />
           <TeamStatCard 
             icon={<Award />} 
             label="أكثر طالب تميزاً" 
             value={teamStats.top?.name || '---'} 
             sub={teamStats.top ? `« ${teamStats.top.title} »` : 'بانتظار الإنجاز'} 
             color={selectedTeam.color} 
             highlight
           />
        </div>

        {/* Student Cards Grid */}
        <div className="space-y-6">
           <div className="flex justify-between items-center">
             <h3 className="text-2xl font-amiri font-bold text-gold flex items-center gap-3">
               <Users size={26} /> قائمة فرسان الفريق
             </h3>
             <div className="h-px flex-1 mx-6 bg-gradient-to-r from-gold/30 to-transparent"></div>
           </div>
           
           <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
              {teamStudents.length > 0 ? teamStudents.map(student => (
                <div key={student.id} className="bg-emerald-900/30 backdrop-blur-sm p-6 rounded-[2.5rem] border border-emerald-800/60 flex flex-col justify-between h-56 relative group hover:border-gold/50 transition-all duration-500 hover:shadow-[0_20px_40px_rgba(0,0,0,0.3)] overflow-hidden">
                   <div className="islamic-pattern absolute inset-0 opacity-[0.02]"></div>
                   
                   <div className="flex justify-between items-start relative z-10">
                      <div className="flex items-center gap-4">
                        <div className="relative">
                          <div className="w-14 h-14 rounded-2xl bg-emerald-950 border border-emerald-800 flex items-center justify-center font-bold text-gold text-xl shadow-inner group-hover:rotate-6 transition-transform">
                            {student.name.charAt(0)}
                          </div>
                          {student.id === teamStats.top?.id && (
                            <div className="absolute -top-2 -right-2 bg-gold text-emerald-950 p-1 rounded-full shadow-lg border border-white/20">
                              <Award size={14} />
                            </div>
                          )}
                        </div>
                        <div>
                          <p className="font-black text-lg text-white group-hover:text-gold transition-colors">{student.name}</p>
                          <p className="text-[10px] text-emerald-500 font-bold tracking-[0.2em] uppercase">« {student.title} »</p>
                        </div>
                      </div>
                      <div className="bg-emerald-950/80 px-4 py-2 rounded-2xl border border-emerald-800 flex flex-col items-center shadow-lg">
                         <Star size={18} className="text-gold fill-gold animate-pulse drop-shadow-[0_0_8px_gold]" />
                         <span className="text-sm font-black text-white mt-1">{student.stars}</span>
                      </div>
                   </div>

                   <div className="relative z-10 flex gap-3 mt-4 pt-4 border-t border-emerald-800/30">
                      <button 
                        onClick={() => updateStudentStars(student.id, 1)}
                        className="flex-1 bg-gold/10 text-gold py-3 rounded-2xl hover:bg-gold hover:text-emerald-950 transition-all font-black flex items-center justify-center gap-2 border border-gold/20 shadow-md active:scale-90"
                      >
                        <Plus size={16} /> منح نجمة
                      </button>
                      <button 
                        onClick={() => updateStudentStars(student.id, -1)}
                        className="p-3 bg-red-500/10 text-red-400 rounded-2xl hover:bg-red-500 hover:text-white transition-all border border-red-500/20 active:scale-90"
                      >
                        <Minus size={16} />
                      </button>
                   </div>
                   
                   <button 
                     onClick={() => removeStudentFromTeam(student.id)}
                     className="absolute top-2 right-2 p-2 text-red-400 opacity-0 group-hover:opacity-100 transition-opacity hover:scale-110"
                   >
                     <Trash2 size={16} />
                   </button>
                </div>
              )) : (
                <div className="col-span-full py-24 text-center bg-emerald-900/10 rounded-[4rem] border-2 border-dashed border-emerald-800">
                   <Users size={64} className="mx-auto mb-4 text-emerald-700 opacity-20" />
                   <p className="text-emerald-500 font-amiri text-xl">لا يوجد أعضاء في هذا الفريق بعد</p>
                   <button 
                     onClick={() => setIsAssigningStudents(true)}
                     className="mt-6 text-gold font-bold hover:underline"
                   >
                     أضف طلابك الأولين هنا
                   </button>
                </div>
              )}
           </div>
        </div>

        {/* Assign Students Modal */}
        {isAssigningStudents && (
          <div className="fixed inset-0 z-[150] flex items-center justify-center p-4 bg-black/90 backdrop-blur-md">
            <div className="bg-[#0F3D2E] border-2 border-gold rounded-[3rem] p-10 w-full max-w-lg shadow-2xl animate-in zoom-in-95 duration-300 relative">
               <div className="islamic-pattern absolute inset-0 opacity-10 pointer-events-none"></div>
               <div className="relative z-10 space-y-6">
                  <div className="flex justify-between items-center">
                     <h3 className="text-3xl font-amiri font-bold text-gold">إضافة طلاب للفريق</h3>
                     <button onClick={() => setIsAssigningStudents(false)} className="p-2 text-emerald-500 hover:text-white transition-all"><X size={32}/></button>
                  </div>
                  
                  <div className="space-y-3 max-h-[400px] overflow-y-auto pr-2 custom-scrollbar">
                     {availableStudents.length > 0 ? availableStudents.map(s => (
                       <button 
                         key={s.id}
                         onClick={() => assignStudentToTeam(s.id)}
                         className="w-full flex items-center justify-between p-5 bg-emerald-950/40 rounded-3xl border border-emerald-800 hover:border-gold transition-all group shadow-md"
                       >
                          <div className="flex items-center gap-4">
                             <div className="w-10 h-10 rounded-xl bg-emerald-900 border border-emerald-800 flex items-center justify-center font-bold text-emerald-500">
                                {s.name.charAt(0)}
                             </div>
                             <div className="text-right">
                                <p className="font-black text-sm text-white group-hover:text-gold transition-colors">{s.name}</p>
                                <p className="text-[10px] text-emerald-600 font-bold">« {s.title} »</p>
                             </div>
                          </div>
                          <PlusCircle size={22} className="text-emerald-700 group-hover:text-gold group-hover:scale-110 transition-all" />
                       </button>
                     )) : (
                       <div className="text-center py-16 opacity-40">
                          <Users size={48} className="mx-auto mb-4" />
                          <p className="text-sm">لا يوجد طلاب متاحون للإضافة حالياً</p>
                       </div>
                     )}
                  </div>
                  
                  <button 
                    onClick={() => setIsAssigningStudents(false)}
                    className="w-full bg-emerald-800/40 text-white font-black py-4 rounded-[2rem] hover:bg-emerald-800 transition-all border border-emerald-700 shadow-xl mt-4"
                  >
                    تم
                  </button>
               </div>
            </div>
          </div>
        )}
      </div>
    );
  }

  return (
    <div className="space-y-12 animate-in fade-in duration-700 pb-20">
      <header className="flex flex-col md:flex-row md:items-center justify-between gap-8">
        <div>
          <h2 className="text-5xl lg:text-6xl font-amiri font-bold text-gold flex items-center gap-5">
            <Trophy className="text-gold drop-shadow-[0_0_10px_rgba(212,175,55,0.4)]" size={56} />
            لوحة التحدي والمسابقات
          </h2>
          <p className="text-emerald-400 mt-2 font-bold text-lg">تحفيز الأرواح، غرس التنافس، والارتقاء بالأداء</p>
        </div>
        
        <button 
          onClick={() => setIsAddingTeam(true)}
          className="bg-gold text-emerald-950 px-8 py-4 rounded-[2rem] font-black flex items-center gap-3 hover:bg-gold-light hover:scale-[1.05] active:scale-95 transition-all shadow-[0_15px_30px_rgba(212,175,55,0.2)] border border-white/20"
        >
          <PlusCircle size={24} />
          تأسيس فريق جديد
        </button>
      </header>

      {/* Teams Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-10">
        {data.teams.length > 0 ? data.teams.map((team) => (
          <div 
            key={team.id}
            onClick={() => setSelectedTeamId(team.id)}
            className="group bg-emerald-900/30 backdrop-blur-md rounded-[3.5rem] border-2 p-10 transition-all duration-500 overflow-hidden cursor-pointer hover:scale-[1.05] hover:shadow-[0_30px_60px_rgba(0,0,0,0.4)] flex flex-col justify-between h-80 border-emerald-800/50 hover:border-gold relative"
          >
            <div className="islamic-pattern absolute inset-0 opacity-[0.03] pointer-events-none"></div>
            
            {/* Dynamic Background Glow */}
            <div 
              className="absolute -top-10 -right-10 w-48 h-48 opacity-[0.08] rounded-full blur-[80px]"
              style={{ backgroundColor: team.color }}
            ></div>

            <div className="relative z-10">
              <div className="flex justify-between items-start mb-6">
                 <div className="flex items-center gap-5">
                    <div 
                      className="w-16 h-16 rounded-[1.8rem] flex items-center justify-center text-white font-black text-3xl shadow-2xl border-2 border-white/20 transform group-hover:rotate-12 transition-transform duration-500"
                      style={{ backgroundColor: team.color }}
                    >
                       {team.name.charAt(0)}
                    </div>
                    <div>
                      <h3 className="text-3xl font-bold text-white group-hover:text-gold transition-colors leading-tight">{team.name}</h3>
                      <p className="text-[10px] text-emerald-500 font-black uppercase tracking-[0.3em] mt-1">{team.studentIds.length} فرسان</p>
                    </div>
                 </div>
                 <div className="bg-gold/10 p-3 rounded-[1.5rem] text-gold border border-gold/20 flex flex-col items-center shadow-inner">
                    <Star size={20} fill="currentColor" className="animate-pulse" />
                    <span className="text-sm font-black mt-1">{team.stars}</span>
                 </div>
              </div>

              <div className="flex -space-x-3 rtl:space-x-reverse mt-4 h-12">
                 {data.students.filter(s => team.studentIds.includes(s.id)).slice(0, 5).map(s => (
                    <div key={s.id} className="w-12 h-12 rounded-2xl bg-emerald-950 border-2 border-emerald-900 flex items-center justify-center text-xs font-black text-emerald-500 shadow-xl" title={s.name}>
                       {s.name.charAt(0)}
                    </div>
                 ))}
                 {team.studentIds.length > 5 && (
                   <div className="w-12 h-12 rounded-2xl bg-gold/20 border-2 border-gold/20 flex items-center justify-center text-[10px] font-black text-gold shadow-xl backdrop-blur-sm">
                      +{team.studentIds.length - 5}
                   </div>
                 )}
              </div>
            </div>

            <div className="relative z-10 flex justify-between items-center mt-auto pt-8 border-t border-white/5">
               <div className="flex items-center gap-2 text-emerald-500 text-xs font-black tracking-widest uppercase">
                  <LayoutGrid size={18} /> التفاصيل
               </div>
               <div className="flex items-center gap-3">
                  <button 
                    onClick={(e) => { e.stopPropagation(); setEditingTeam(team); }}
                    className="p-3 bg-emerald-800/30 rounded-xl text-emerald-400 hover:text-gold transition-all"
                  >
                    <Pencil size={18} />
                  </button>
                  <button className="text-gold text-sm font-black group-hover:underline">عرض الفريق ←</button>
               </div>
            </div>
          </div>
        )) : (
          <div className="col-span-full py-48 text-center bg-emerald-900/10 rounded-[5rem] border-2 border-dashed border-emerald-800/50">
            <Trophy className="mx-auto text-emerald-800 mb-8 opacity-[0.05]" size={120} />
            <h3 className="text-3xl font-amiri text-emerald-600 font-bold mb-4">لا توجد فرق نشطة حالياً</h3>
            <p className="text-emerald-700 max-w-sm mx-auto mb-8 font-bold">ابدأ بتوزيع طلابك على فرق متميزة لإشعال روح الحماس في الحلقة</p>
            <button 
              onClick={() => setIsAddingTeam(true)}
              className="bg-gold text-emerald-950 px-10 py-4 rounded-[2rem] font-black shadow-2xl hover:scale-110 transition-all"
            >
              أنشئ الفريق الأول الآن
            </button>
          </div>
        )}
      </div>

      {/* Modals for Add/Edit */}
      {(isAddingTeam || editingTeam) && (
        <div className="fixed inset-0 z-[200] flex items-center justify-center p-4 bg-black/95 backdrop-blur-xl">
          <div className="bg-[#0F3D2E] border-2 border-gold rounded-[4rem] p-12 w-full max-w-lg shadow-[0_0_100px_rgba(212,175,55,0.15)] animate-in zoom-in-95 duration-500 relative overflow-hidden">
             <div className="islamic-pattern absolute inset-0 opacity-[0.15] pointer-events-none"></div>
             <div className="relative z-10 space-y-10">
                <div className="flex justify-between items-center">
                  <h3 className="text-4xl font-amiri font-bold text-gold">{editingTeam ? 'تعديل الفريق' : 'تأسيس فريق جديد'}</h3>
                  <button onClick={() => { setIsAddingTeam(false); setEditingTeam(null); }} className="p-3 text-emerald-500 hover:text-white transition-all bg-emerald-950/60 rounded-2xl">
                    <X size={32} />
                  </button>
                </div>

                <div className="space-y-8">
                  <div>
                    <label className="block text-xs font-black text-emerald-400 mb-4 uppercase tracking-[0.3em] text-center">اسم الفريق</label>
                    <input 
                      type="text" 
                      autoFocus
                      placeholder="مثل: فرسان القرآن، شبل السنة..."
                      className="w-full bg-emerald-950/80 border-2 border-emerald-800/50 rounded-[2rem] p-6 focus:outline-none focus:border-gold transition-all text-white text-2xl font-black text-center shadow-inner"
                      value={editingTeam ? editingTeam.name : newTeam.name}
                      onChange={(e) => editingTeam ? setEditingTeam({...editingTeam, name: e.target.value}) : setNewTeam({...newTeam, name: e.target.value})}
                    />
                  </div>

                  <div>
                    <label className="block text-xs font-black text-emerald-400 mb-6 uppercase tracking-[0.3em] text-center">هوية الفريق (اللون والسمة)</label>
                    <div className="grid grid-cols-4 gap-4">
                       {TEAM_COLORS.map(color => (
                         <button 
                           key={color.value}
                           onClick={() => editingTeam ? setEditingTeam({...editingTeam, color: color.value}) : setNewTeam({...newTeam, color: color.value})}
                           className={`h-20 rounded-[1.8rem] transition-all relative overflow-hidden flex flex-col items-center justify-center gap-1 border-4 ${
                             (editingTeam ? editingTeam.color === color.value : newTeam.color === color.value) ? 'border-white scale-110 shadow-[0_0_25px_rgba(255,255,255,0.3)] z-10' : 'border-transparent opacity-40 hover:opacity-80'
                           }`}
                           style={{ backgroundColor: color.value }}
                         >
                            <span className="text-[8px] font-black text-white bg-black/40 px-2 py-0.5 rounded-full uppercase tracking-tighter">{color.name}</span>
                            {(editingTeam ? editingTeam.color === color.value : newTeam.color === color.value) && <Sparkles size={16} className="text-white animate-bounce mt-1" />}
                         </button>
                       ))}
                    </div>
                  </div>

                  <div className="flex gap-4 pt-6">
                    <button 
                      onClick={editingTeam ? handleUpdateTeam : handleAddTeam}
                      disabled={editingTeam ? !editingTeam.name : !newTeam.name}
                      className="flex-1 bg-gold text-emerald-950 font-black py-5 rounded-[2.5rem] hover:bg-gold-light hover:scale-[1.03] active:scale-95 transition-all shadow-[0_20px_40px_rgba(212,175,55,0.25)] disabled:opacity-20 text-lg"
                    >
                      {editingTeam ? 'حفظ التعديلات' : 'اعتماد التأسيس'}
                    </button>
                    {editingTeam && (
                      <button 
                        onClick={() => handleDeleteTeam(editingTeam.id)}
                        className="p-5 bg-red-500/10 text-red-400 rounded-[2.5rem] hover:bg-red-500 hover:text-white transition-all border border-red-500/20"
                      >
                        <Trash2 size={24} />
                      </button>
                    )}
                  </div>
                </div>
             </div>
          </div>
        </div>
      )}
    </div>
  );
};

const TeamStatCard = ({ icon, label, value, sub, color, highlight }: any) => (
  <div className={`p-8 rounded-[3rem] border transition-all duration-500 shadow-2xl relative overflow-hidden group hover:scale-[1.05] ${
    highlight ? 'bg-gold/10 border-gold shadow-[0_0_30px_rgba(212,175,55,0.15)]' : 'bg-emerald-900/40 border-emerald-800'
  }`}>
     <div className="absolute top-0 right-0 w-32 h-32 opacity-[0.1] rounded-full blur-[40px]" style={{ backgroundColor: color }}></div>
     <div className="flex items-center gap-6 relative z-10">
        <div className={`p-5 rounded-[1.8rem] shadow-xl group-hover:rotate-12 transition-transform duration-500 ${highlight ? 'bg-gold text-emerald-950' : 'bg-emerald-950 text-gold'}`}>
           {React.cloneElement(icon, { size: 32 })}
        </div>
        <div>
           <p className={`text-[10px] font-black uppercase tracking-[0.3em] ${highlight ? 'text-gold' : 'text-emerald-500'}`}>{label}</p>
           <div className="flex items-baseline gap-2 mt-2">
              <p className={`text-3xl font-black ${highlight ? 'text-white drop-shadow-[0_0_10px_gold]' : 'text-white'}`}>{value}</p>
              <p className="text-[11px] text-emerald-600 font-bold whitespace-nowrap">{sub}</p>
           </div>
        </div>
     </div>
  </div>
);

export default CompetitionView;
