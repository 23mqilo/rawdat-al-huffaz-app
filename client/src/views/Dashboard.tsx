
import React, { useMemo } from 'react';
import { 
  Users, 
  Sun, 
  Moon, 
  TrendingUp, 
  Trophy, 
  PlusCircle,
  FileBadge,
  AlertCircle,
  CheckCircle2,
  Calendar as CalendarIcon,
  ChevronLeft,
  Library,
  BookOpen,
  History,
  Phone,
  LayoutGrid,
  Zap,
  Award,
  Crown,
  Medal,
  // Fix: Added Star icon to imports
  Star
} from 'lucide-react';
import { AppData, SessionType, AttendanceStatus, ProgressQuality } from '../types';

interface DashboardProps {
  data: AppData;
  setActiveTab: (tab: any) => void;
}

const Dashboard: React.FC<DashboardProps> = ({ data, setActiveTab }) => {
  const today = new Date().toISOString().split('T')[0];

  const stats = useMemo(() => {
    const total = data.students.length;
    const todayAtt = data.attendance.filter(a => a.date === today && a.status === AttendanceStatus.PRESENT).length;
    const sortedStudents = [...data.students].sort((a, b) => b.stars - a.stars);
    const topS = sortedStudents[0];
    const topThree = sortedStudents.slice(0, 3);
    const totalCerts = data.students.reduce((acc, s) => acc + (s.certificates?.length || 0), 0);
    const totalHadith = data.hadith.length;
    
    const notifications = [];
    data.students.forEach(s => {
      const sAtt = data.attendance.filter(a => a.studentId === s.id).slice(-3);
      const absentCount = sAtt.filter(a => a.status === AttendanceStatus.ABSENT).length;
      if (absentCount >= 2) {
        notifications.push({ type: 'alert', text: `تنبيه: غياب متكرر للطالب ${s.name}`, subtext: 'غائب لمرتين في آخر 3 جلسات' });
      }
      
      const sHifz = data.hifz.filter(h => h.studentId === s.id).slice(-1)[0];
      if (sHifz && sHifz.quality === ProgressQuality.NEEDS_FIXING) {
        notifications.push({ type: 'quality', text: `مراجعة قرآن: ${s.name}`, subtext: `ضعف في إتقان سورة ${sHifz.surah}` });
      }
    });

    return { total, todayAtt, topS, topThree, totalCerts, totalHadith, notifications };
  }, [data, today]);

  const agenda = useMemo(() => {
    return data.students.map(s => {
      const att = data.attendance.find(a => a.studentId === s.id && a.date === today);
      const hifz = data.hifz.find(h => h.studentId === s.id && h.date === today);
      return { student: s, att, hifz };
    });
  }, [data, today]);

  return (
    <div className="space-y-10 animate-in fade-in duration-700 pb-20">
      <header className="flex flex-col md:flex-row justify-between items-start md:items-center gap-6 bg-emerald-900/40 p-10 rounded-[3rem] border border-gold/10 relative overflow-hidden shadow-2xl">
        <div className="islamic-pattern absolute inset-0 opacity-[0.05] pointer-events-none"></div>
        <div className="relative z-10">
          <h2 className="text-4xl lg:text-5xl font-amiri font-bold text-gold drop-shadow-sm">أهلاً بك يا معلّم الخير</h2>
          <p className="text-emerald-300 mt-2 font-bold flex items-center gap-2">
            <CalendarIcon size={16} className="text-gold" />
            {new Date().toLocaleDateString('ar-SA', { weekday: 'long', day: 'numeric', month: 'long', year: 'numeric' })}
          </p>
        </div>
        <div className="relative z-10 flex flex-wrap gap-3">
          <div className="bg-emerald-950/80 px-6 py-4 rounded-[1.5rem] border border-gold/20 flex items-center gap-3 shadow-xl backdrop-blur-md">
            <Zap size={22} className="text-gold animate-pulse" />
            <span className="text-sm font-black text-emerald-50">الحلقة نشطة ومزدهرة</span>
          </div>
        </div>
      </header>

      {/* Main Stats Row */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-6">
        <StatCard icon={<Users />} label="إجمالي الطلاب" value={stats.total} color="border-emerald-800" text="طالباً" />
        <StatCard icon={<Library />} label="حفظ الأحاديث" value={stats.totalHadith} color="border-gold/30" text="حديثاً" />
        <StatCard icon={<Trophy />} label="أعلى النقاط" value={stats.topS?.stars || 0} color="border-gold/30" text="نجمة" />
        <StatCard icon={<FileBadge />} label="الشهادات" value={stats.totalCerts} color="border-emerald-800" text="إنجازاً" />
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-10">
        <div className="lg:col-span-2 space-y-12">
          
          {/* Hall of Fame - Top Performers */}
          <section className="bg-gradient-to-br from-emerald-900/40 to-emerald-950/40 p-10 rounded-[3.5rem] border border-gold/20 relative overflow-hidden shadow-2xl">
            <div className="islamic-pattern absolute inset-0 opacity-[0.05]"></div>
            <div className="absolute top-0 right-0 w-32 h-32 bg-gold opacity-10 blur-[80px]"></div>
            
            <div className="flex justify-between items-center mb-10 relative z-10">
               <h3 className="text-3xl font-amiri font-bold flex items-center gap-4 text-gold">
                 <Crown size={32} className="text-gold" />
                 لوحة الشرف للأسبوع
               </h3>
               <button onClick={() => setActiveTab('competition')} className="text-gold text-xs font-black underline hover:text-white transition-all">تحديات الفرق ←</button>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-3 gap-8 relative z-10">
               {stats.topThree.length > 0 ? stats.topThree.map((student, index) => (
                 <div key={student.id} className={`flex flex-col items-center p-6 rounded-[2.5rem] border-2 transition-all duration-500 hover:scale-110 ${
                   index === 0 ? 'bg-gold/10 border-gold shadow-[0_0_30px_rgba(212,175,55,0.2)]' : 'bg-emerald-900/40 border-emerald-800/40'
                 }`}>
                    <div className="relative mb-6">
                       <div className={`w-20 h-20 rounded-[1.5rem] flex items-center justify-center font-black text-2xl shadow-xl border-2 ${
                         index === 0 ? 'bg-gold text-emerald-950 border-white/40 rotate-6' : 'bg-emerald-950 text-gold border-gold/20'
                       }`}>
                          {student.name.charAt(0)}
                       </div>
                       <div className={`absolute -bottom-3 -right-3 w-10 h-10 rounded-full flex items-center justify-center border-2 shadow-lg ${
                         index === 0 ? 'bg-white text-gold border-gold' : 
                         index === 1 ? 'bg-gray-300 text-gray-700 border-gray-400' : 'bg-orange-300 text-orange-800 border-orange-500'
                       }`}>
                          <Medal size={20} />
                       </div>
                    </div>
                    <p className="font-black text-white text-center leading-tight mb-1">{student.name}</p>
                    <p className="text-[10px] text-emerald-500 font-bold uppercase tracking-widest mb-3">« {student.title} »</p>
                    <div className="bg-emerald-950/80 px-4 py-1.5 rounded-full border border-gold/20 flex items-center gap-2">
                       <Star size={12} className="text-gold fill-gold" />
                       <span className="text-xs font-black text-white">{student.stars}</span>
                    </div>
                 </div>
               )) : (
                 <div className="col-span-full py-10 text-center opacity-30 italic">بانتظار الإنجازات الأولى...</div>
               )}
            </div>
          </section>

          {/* Daily Schedule - Enhanced Color Coding */}
          <section className="bg-emerald-900/20 backdrop-blur-md p-10 rounded-[3.5rem] border border-emerald-800 shadow-2xl relative overflow-hidden">
            <div className="islamic-pattern absolute inset-0 opacity-[0.03]"></div>
            <div className="flex justify-between items-center mb-10 relative z-10">
               <h3 className="text-3xl font-amiri font-bold flex items-center gap-4 text-gold">
                 <LayoutGrid size={32} />
                 جدول متابعة اليوم
               </h3>
               <div className="flex gap-4 text-[10px] font-black uppercase tracking-widest text-emerald-600">
                  <span className="flex items-center gap-2"><div className="w-2.5 h-2.5 rounded-full bg-emerald-500 shadow-[0_0_8px_emerald]"></div> حاضر</span>
                  <span className="flex items-center gap-2"><div className="w-2.5 h-2.5 rounded-full bg-red-500"></div> غائب</span>
                  <span className="flex items-center gap-2"><div className="w-2.5 h-2.5 rounded-full bg-yellow-500"></div> متأخر</span>
               </div>
            </div>
            
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-6 relative z-10 max-h-[600px] overflow-y-auto pr-3 custom-scrollbar">
              {agenda.length > 0 ? agenda.map(({student, att, hifz}) => (
                <div key={student.id} className={`group p-6 rounded-[2.5rem] border transition-all duration-500 flex flex-col justify-between h-44 relative overflow-hidden ${
                  att?.status === AttendanceStatus.PRESENT ? 'bg-emerald-900/60 border-emerald-500 shadow-[0_0_20px_rgba(16,185,129,0.1)]' : 
                  att?.status === AttendanceStatus.ABSENT ? 'bg-red-900/10 border-red-900/40 opacity-60' :
                  att?.status === AttendanceStatus.LATE ? 'bg-yellow-900/10 border-yellow-700/50' :
                  'bg-emerald-950/40 border-emerald-900 opacity-80'
                }`}>
                   <div className="flex justify-between items-start">
                      <div className="flex items-center gap-4">
                        <div className={`w-14 h-14 rounded-2xl border-2 flex items-center justify-center font-black text-xl shadow-inner transition-transform group-hover:rotate-6 ${
                          att?.status === AttendanceStatus.PRESENT ? 'bg-emerald-500 text-emerald-950 border-emerald-400' : 'bg-emerald-900 text-emerald-500 border-emerald-800'
                        }`}>
                          {student.name.charAt(0)}
                        </div>
                        <div>
                          <p className="font-black text-lg text-white group-hover:text-gold transition-colors">{student.name}</p>
                          <p className="text-[10px] text-emerald-500 font-bold tracking-[0.2em] uppercase">« {student.title} »</p>
                        </div>
                      </div>
                      <div className="flex flex-col items-end gap-2">
                         {att && (
                           <div className={`text-[9px] font-black px-3 py-1 rounded-xl border shadow-sm ${
                             att.status === AttendanceStatus.PRESENT ? 'bg-emerald-500 text-emerald-950 border-emerald-400' : 
                             att.status === AttendanceStatus.ABSENT ? 'bg-red-500 text-white border-red-400' : 'bg-yellow-500 text-emerald-950 border-yellow-400'
                           }`}>
                             {att.status}
                           </div>
                         )}
                         {hifz && (
                           <div className="bg-gold/10 text-gold text-[9px] font-black px-3 py-1 rounded-xl border border-gold/20 flex items-center gap-1.5 backdrop-blur-md">
                             <BookOpen size={12} /> {hifz.surah}
                           </div>
                         )}
                      </div>
                   </div>

                   <div className="flex gap-3 mt-4 relative z-10">
                      <button onClick={() => setActiveTab('attendance')} className="flex-1 bg-emerald-800/40 py-3 rounded-2xl text-emerald-100 hover:bg-gold hover:text-emerald-950 transition-all flex items-center justify-center gap-2 text-xs font-black shadow-lg border border-emerald-700/30">
                         <CalendarIcon size={16} /> حضور
                      </button>
                      <button onClick={() => setActiveTab('hifz')} className="flex-1 bg-emerald-800/40 py-3 rounded-2xl text-emerald-100 hover:bg-gold hover:text-emerald-950 transition-all flex items-center justify-center gap-2 text-xs font-black shadow-lg border border-emerald-700/30">
                         <PlusCircle size={16} /> حفظ
                      </button>
                      {student.parentPhone && (
                        <a href={`tel:${student.parentPhone}`} className="p-3 bg-emerald-800/40 rounded-2xl text-emerald-400 hover:text-gold transition-all shadow-lg border border-emerald-700/30">
                           <Phone size={18} />
                        </a>
                      )}
                   </div>
                </div>
              )) : (
                <div className="col-span-full py-20 text-center opacity-30">
                   <Users size={80} className="mx-auto mb-6 text-emerald-700" />
                   <p className="font-amiri text-2xl">سجّل طلابك للبدء في المتابعة اليومية</p>
                </div>
              )}
            </div>
          </section>
        </div>

        <div className="space-y-10">
          {/* Notifications Panel */}
          <div className="bg-emerald-900/40 p-10 rounded-[3.5rem] border border-emerald-800 h-full shadow-2xl flex flex-col">
            <h3 className="text-3xl font-amiri font-bold mb-10 flex items-center gap-4 text-gold">
              <AlertCircle size={32} />
              تنبيهات المعلّم
            </h3>
            <div className="space-y-6 flex-1 overflow-y-auto pr-2 custom-scrollbar">
              {stats.notifications.length > 0 ? (
                stats.notifications.map((n, i) => (
                  <div key={i} className={`p-6 rounded-[2rem] border-r-8 animate-in slide-in-from-right-8 duration-700 ${n.type === 'alert' ? 'bg-red-500/5 border-red-500 shadow-[0_10px_30px_rgba(239,68,68,0.1)]' : 'bg-gold/5 border-gold shadow-[0_10px_30px_rgba(212,175,55,0.1)]'}`}>
                    <p className="font-black text-sm text-white mb-3 leading-relaxed">{n.text}</p>
                    <p className="text-[10px] text-emerald-500 font-black uppercase tracking-[0.2em]">{n.subtext}</p>
                  </div>
                ))
              ) : (
                <div className="text-center py-32">
                  <div className="relative inline-block mb-10">
                    <CheckCircle2 size={100} className="text-emerald-800 opacity-[0.05]" />
                    <div className="absolute inset-0 flex items-center justify-center text-emerald-500/30 animate-pulse"><Zap size={40} /></div>
                  </div>
                  <p className="text-emerald-700 font-black text-lg">الحلقة تسير بهدوء وطمأنينة</p>
                </div>
              )}
            </div>
            
            {/* Quick Actions Footer in Notifications */}
            <div className="mt-10 grid grid-cols-2 gap-4">
              <QuickBtn onClick={() => setActiveTab('hifz')} icon={<Sun />} label="تسجيل حفظ" bg="bg-emerald-800/20" />
              <QuickBtn onClick={() => setActiveTab('competition')} icon={<Trophy />} label="المسابقات" bg="bg-gold/5" />
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

const StatCard = ({ icon, label, value, color, text }: any) => (
  <div className={`bg-emerald-900/40 p-8 rounded-[3rem] border-2 ${color} backdrop-blur-sm transition-all hover:scale-[1.05] hover:shadow-2xl group relative overflow-hidden`}>
    <div className="islamic-pattern absolute inset-0 opacity-[0.03] pointer-events-none"></div>
    <div className="p-4 bg-emerald-950/60 rounded-[1.5rem] inline-block text-gold mb-6 shadow-inner group-hover:rotate-12 transition-transform">{icon}</div>
    <p className="text-[10px] text-emerald-500 font-black uppercase tracking-[0.3em]">{label}</p>
    <div className="flex items-baseline gap-2 mt-2">
      <p className="text-5xl font-amiri font-bold text-white leading-none">{value}</p>
      <p className="text-[11px] text-emerald-600 font-black uppercase tracking-widest">{text}</p>
    </div>
  </div>
);

const QuickBtn = ({ onClick, icon, label, bg }: any) => (
  <button 
    onClick={onClick}
    className={`${bg} flex flex-col items-center justify-center p-8 rounded-[2.5rem] border border-emerald-800/40 hover:border-gold/50 transition-all hover:scale-110 active:scale-95 group shadow-xl`}
  >
    <div className="text-gold mb-4 group-hover:scale-110 transition-transform">{icon}</div>
    <span className="text-[11px] font-black text-emerald-100 uppercase tracking-widest text-center">{label}</span>
  </button>
);

export default Dashboard;
