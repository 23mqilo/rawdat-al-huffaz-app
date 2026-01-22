
import React, { useState, useEffect, useMemo } from 'react';
import { 
  Home, 
  Users, 
  BookOpen, 
  Calendar, 
  Trophy, 
  Settings, 
  Plus, 
  ChevronRight, 
  Search,
  CheckCircle2,
  XCircle,
  Clock,
  LayoutDashboard,
  Award,
  ScrollText,
  Trash2,
  FileBadge,
  Library,
  Lock,
  Unlock,
  ShieldCheck,
  WifiOff,
  Sparkles
} from 'lucide-react';
import { 
  AppData, 
  Student, 
  SessionType, 
  AttendanceStatus, 
  ProgressQuality, 
  AttendanceRecord,
  HifzRecord,
  Team
} from './types';
import Dashboard from './views/Dashboard';
import StudentsView from './views/StudentsView';
import AttendanceView from './views/AttendanceView';
import HifzView from './views/HifzView';
import HadithView from './views/HadithView';
import CompetitionView from './views/CompetitionView';
import CertificatesView from './views/CertificatesView';
import SettingsView from './views/SettingsView';

const SplashScreen: React.FC = () => (
  <div className="fixed inset-0 z-[500] bg-[#062019] flex flex-col items-center justify-center p-6 animate-out fade-out fill-mode-forwards duration-1000 delay-[3000ms]">
    <div className="islamic-pattern absolute inset-0 opacity-[0.08]"></div>
    <div className="absolute inset-0 bg-gradient-to-t from-emerald-950/80 via-transparent to-emerald-950/80 pointer-events-none"></div>
    
    <div className="relative z-10 flex flex-col items-center space-y-8 animate-in fade-in zoom-in-95 duration-1000">
      {/* Stylized Logo Re-creation (Mihrab + Book) */}
      <div className="relative">
        <div className="absolute -inset-10 bg-gold/10 blur-3xl rounded-full animate-pulse"></div>
        <svg width="220" height="220" viewBox="0 0 200 200" fill="none" xmlns="http://www.w3.org/2000/svg" className="relative drop-shadow-[0_0_20px_rgba(212,175,55,0.4)]">
          {/* Mihrab Arch */}
          <path d="M100 20C70 20 40 45 40 85V150H160V85C160 45 130 20 100 20Z" stroke="#D4AF37" strokeWidth="4" strokeLinecap="round" strokeLinejoin="round"/>
          <path d="M100 10V25" stroke="#D4AF37" strokeWidth="2" strokeLinecap="round"/>
          <circle cx="100" cy="8" r="3" fill="#D4AF37" />
          
          {/* Open Book (Quran) */}
          <path d="M40 150C40 150 60 140 100 140C140 140 160 150 160 150L170 165C170 165 140 155 100 155C60 155 30 165 30 165L40 150Z" fill="#D4AF37" />
          <path d="M100 140V155" stroke="#062019" strokeWidth="1" />
          
          {/* Internal Calligraphy Placeholder / Design */}
          <text x="100" y="90" fontFamily="Amiri" fontSize="24" fill="#D4AF37" textAnchor="middle" fontWeight="bold">مُعاذ</text>
          <text x="100" y="115" fontFamily="Amiri" fontSize="22" fill="#D4AF37" textAnchor="middle" fontWeight="bold">بن جَبَل</text>
        </svg>
      </div>

      <div className="text-center space-y-4">
        <h1 className="text-6xl font-amiri font-bold text-gold drop-shadow-[0_2px_4px_rgba(0,0,0,0.5)] animate-in slide-in-from-bottom-4 duration-700 delay-300">روضة الحفاظ</h1>
        <div className="h-px w-32 bg-gradient-to-r from-transparent via-gold/50 to-transparent mx-auto"></div>
        <p className="text-emerald-300 text-lg font-cairo font-bold tracking-wide animate-in fade-in duration-700 delay-700">مدرسة معاذ بن جبل لتعليم القرآن الكريم</p>
      </div>
    </div>

    <div className="absolute bottom-12 flex flex-col items-center gap-3 animate-in fade-in duration-700 delay-1000">
      <div className="flex gap-1">
        <div className="w-1.5 h-1.5 bg-gold rounded-full animate-bounce [animation-delay:0ms]"></div>
        <div className="w-1.5 h-1.5 bg-gold rounded-full animate-bounce [animation-delay:200ms]"></div>
        <div className="w-1.5 h-1.5 bg-gold rounded-full animate-bounce [animation-delay:400ms]"></div>
      </div>
      <p className="text-emerald-700 text-[10px] font-black uppercase tracking-[0.3em]">تحميل الدفتر الرقمي</p>
    </div>
  </div>
);

const App: React.FC = () => {
  const [showSplash, setShowSplash] = useState(true);
  const [isLocked, setIsLocked] = useState(false);
  const [pinInput, setPinInput] = useState('');
  const [activeTab, setActiveTab] = useState<'home' | 'students' | 'attendance' | 'hifz' | 'hadith' | 'competition' | 'certificates' | 'settings'>('home');
  const [data, setData] = useState<AppData>(() => {
    const saved = localStorage.getItem('rawdat_al_huffaz_data');
    if (saved) return JSON.parse(saved);
    return {
      students: [],
      attendance: [],
      hifz: [],
      murajaah: [],
      hadith: [],
      teams: [
        { id: '1', name: 'فريق الصديق', stars: 0, studentIds: [] },
        { id: '2', name: 'فريق الفاروق', stars: 0, studentIds: [] },
        { id: '3', name: 'فريق ذي النورين', stars: 0, studentIds: [] },
        { id: '4', name: 'فريق أسد الله', stars: 0, studentIds: [] },
      ]
    };
  });

  useEffect(() => {
    // Hide splash screen after 3.8 seconds
    const timer = setTimeout(() => {
      setShowSplash(false);
      if (data.securityPin) {
        setIsLocked(true);
      }
    }, 3800);
    return () => clearTimeout(timer);
  }, [data.securityPin]);

  useEffect(() => {
    localStorage.setItem('rawdat_al_huffaz_data', JSON.stringify(data));
  }, [data]);

  const handleUnlock = () => {
    if (pinInput === data.securityPin) {
      setIsLocked(false);
      setPinInput('');
    } else {
      setPinInput('');
    }
  };

  const updateData = (newData: Partial<AppData>) => {
    setData(prev => ({ ...prev, ...newData }));
  };

  const renderView = () => {
    switch (activeTab) {
      case 'home': return <Dashboard data={data} setActiveTab={setActiveTab} />;
      case 'students': return <StudentsView data={data} updateData={updateData} />;
      case 'attendance': return <AttendanceView data={data} updateData={updateData} />;
      case 'hifz': return <HifzView data={data} updateData={updateData} />;
      case 'hadith': return <HadithView data={data} updateData={updateData} />;
      case 'competition': return <CompetitionView data={data} updateData={updateData} />;
      case 'certificates': return <CertificatesView data={data} updateData={updateData} />;
      case 'settings': return <SettingsView data={data} updateData={updateData} />;
      default: return <Dashboard data={data} setActiveTab={setActiveTab} />;
    }
  };

  if (showSplash) {
    return <SplashScreen />;
  }

  if (isLocked) {
    return (
      <div className="min-h-screen bg-[#062019] flex flex-col items-center justify-center p-6 relative overflow-hidden font-cairo">
        {/* Animated Background Pattern */}
        <div className="islamic-pattern absolute inset-0 opacity-[0.08] animate-pulse"></div>
        <div className="absolute inset-0 bg-gradient-to-b from-emerald-950/50 to-emerald-950 pointer-events-none"></div>

        <div className="relative z-10 w-full max-w-sm space-y-12 animate-in fade-in zoom-in-95 duration-700">
          <div className="text-center space-y-4">
            <div className="relative inline-block">
               <div className="w-28 h-28 bg-emerald-900/40 border-2 border-gold rounded-[2.5rem] rotate-3 flex items-center justify-center mx-auto shadow-[0_0_50px_rgba(212,175,55,0.15)] transition-transform hover:rotate-0 duration-500">
                  <Lock className="text-gold" size={48} />
               </div>
               <div className="absolute -top-2 -right-2 bg-emerald-950 p-1.5 rounded-full border border-gold/30">
                  <ShieldCheck className="text-gold" size={16} />
               </div>
            </div>
            <h1 className="text-4xl font-amiri font-bold text-gold drop-shadow-lg">روضة الحفاظ</h1>
            <p className="text-emerald-400 text-sm font-bold tracking-wide">أهلاً بك يا معلّم الخير، يُرجى إدخال الرمز</p>
          </div>

          <div className="space-y-8">
            <div className="flex justify-center gap-6">
              {[0, 1, 2, 3].map(i => (
                <div key={i} className={`w-5 h-5 rounded-full border-2 border-gold transition-all duration-300 ${pinInput.length > i ? 'bg-gold scale-125 shadow-[0_0_15px_gold]' : 'bg-transparent'}`}></div>
              ))}
            </div>
            
            <div className="grid grid-cols-3 gap-5">
              {[1, 2, 3, 4, 5, 6, 7, 8, 9].map(num => (
                <button 
                  key={num}
                  onClick={() => pinInput.length < 4 && setPinInput(p => p + num)}
                  className="h-20 rounded-[2rem] bg-emerald-900/30 border border-emerald-800 text-3xl font-amiri font-bold text-emerald-100 hover:bg-gold hover:text-emerald-950 transition-all active:scale-90 shadow-lg"
                >
                  {num}
                </button>
              ))}
              <button onClick={() => setPinInput('')} className="h-20 rounded-[2rem] bg-red-900/10 text-red-400 font-bold hover:bg-red-500 hover:text-white transition-all text-sm uppercase tracking-widest">مسح</button>
              <button 
                onClick={() => pinInput.length < 4 && setPinInput(p => p + '0')}
                className="h-20 rounded-[2rem] bg-emerald-900/30 border border-emerald-800 text-3xl font-amiri font-bold text-emerald-100"
              >
                0
              </button>
              <button 
                onClick={handleUnlock} 
                disabled={pinInput.length < 4}
                className={`h-20 rounded-[2rem] transition-all flex items-center justify-center shadow-xl ${pinInput.length === 4 ? 'bg-gold text-emerald-950' : 'bg-emerald-800/40 text-emerald-700 opacity-50'}`}
              >
                <Unlock size={32} />
              </button>
            </div>
          </div>

          <div className="flex items-center justify-center gap-2 text-emerald-700 text-[10px] font-bold uppercase tracking-[0.2em]">
             <WifiOff size={14} /> تطبيق يعمل بدون انترنت
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="flex flex-col md:flex-row min-h-screen bg-emerald-950 text-emerald-50 font-cairo animate-in fade-in duration-1000">
      {/* Sidebar for Desktop */}
      <aside className="hidden md:flex flex-col w-64 bg-emerald-900 border-l border-emerald-800 p-6 space-y-8 sticky top-0 h-screen shadow-2xl z-40">
        <div className="flex items-center gap-3 mb-4 group cursor-pointer" onClick={() => setActiveTab('home')}>
          <div className="p-2 bg-gold/20 rounded-xl group-hover:rotate-12 transition-transform duration-500 shadow-inner">
            <BookOpen className="text-gold w-6 h-6" />
          </div>
          <h1 className="text-2xl font-amiri font-bold text-gold leading-none">روضة الحفاظ</h1>
        </div>

        <nav className="flex-1 space-y-2">
          <SidebarItem active={activeTab === 'home'} onClick={() => setActiveTab('home')} icon={<Home />} label="الرئيسية" />
          <SidebarItem active={activeTab === 'students'} onClick={() => setActiveTab('students')} icon={<Users />} label="الطلاب" />
          <SidebarItem active={activeTab === 'attendance'} onClick={() => setActiveTab('attendance')} icon={<Calendar />} label="الحضور والغياب" />
          <SidebarItem active={activeTab === 'hifz'} onClick={() => setActiveTab('hifz')} icon={<ScrollText />} label="حفظ القرآن" />
          <SidebarItem active={activeTab === 'hadith'} onClick={() => setActiveTab('hadith')} icon={<Library />} label="الأحاديث النبوية" />
          <SidebarItem active={activeTab === 'competition'} onClick={() => setActiveTab('competition')} icon={<Trophy />} label="المسابقات" />
          <SidebarItem active={activeTab === 'certificates'} onClick={() => setActiveTab('certificates')} icon={<FileBadge />} label="الشهادات" />
        </nav>

        <div className="space-y-2 pt-6 border-t border-emerald-800">
           <SidebarItem active={activeTab === 'settings'} onClick={() => setActiveTab('settings')} icon={<Settings />} label="الإعدادات" />
           {data.securityPin && (
             <button onClick={() => setIsLocked(true)} className="w-full flex items-center gap-4 px-4 py-3 rounded-xl text-red-400 hover:bg-red-500/10 transition-all font-bold text-xs group">
                <Lock size={18} className="group-hover:scale-110 transition-transform" /> قفل الدفتر الآن
             </button>
           )}
        </div>
      </aside>

      {/* Main Content */}
      <main className="flex-1 overflow-y-auto relative p-4 md:p-10 lg:p-12">
        <div className="islamic-pattern absolute inset-0 pointer-events-none opacity-[0.03]"></div>
        <div className="relative z-10 max-w-6xl mx-auto">
          {renderView()}
        </div>
        
        {/* Universal Offline Footer */}
        <footer className="relative z-10 mt-20 py-8 border-t border-emerald-900/50 flex flex-col md:flex-row justify-between items-center gap-6 text-emerald-800 text-[10px] font-bold pb-28 md:pb-12 px-4">
           <div className="flex items-center gap-6">
              <p className="flex items-center gap-1.5"><ShieldCheck size={12} className="text-gold" /> خصوصية تامة: بياناتك لا تغادر جهازك</p>
              <p className="flex items-center gap-1.5"><WifiOff size={12} className="text-gold" /> يعمل في المسجد بدون شبكة</p>
           </div>
           <p className="opacity-40 tracking-widest uppercase">روضة الحفّاظ • مدرسة معاذ بن جبل</p>
        </footer>
      </main>

      {/* Mobile Bottom Nav */}
      <nav className="md:hidden bg-emerald-900 border-t border-emerald-800 flex justify-around p-3 sticky bottom-0 z-50 backdrop-blur-md bg-opacity-90">
        <MobileNavItem active={activeTab === 'home'} onClick={() => setActiveTab('home')} icon={<Home />} label="الرئيسية" />
        <MobileNavItem active={activeTab === 'students'} onClick={() => setActiveTab('students')} icon={<Users />} label="الطلاب" />
        <MobileNavItem active={activeTab === 'attendance'} onClick={() => setActiveTab('attendance')} icon={<Calendar />} label="الحضور" />
        <MobileNavItem active={activeTab === 'hifz'} onClick={() => setActiveTab('hifz')} icon={<ScrollText />} label="القرآن" />
        <MobileNavItem active={activeTab === 'hadith'} onClick={() => setActiveTab('hadith')} icon={<Library />} label="حديث" />
        <MobileNavItem active={activeTab === 'competition'} onClick={() => setActiveTab('competition')} icon={<Trophy />} label="تحدي" />
        <MobileNavItem active={activeTab === 'certificates'} onClick={() => setActiveTab('certificates')} icon={<FileBadge />} label="إنجاز" />
      </nav>
    </div>
  );
};

const SidebarItem = ({ active, onClick, icon, label }: { active: boolean, onClick: () => void, icon: React.ReactNode, label: string }) => (
  <button 
    onClick={onClick}
    className={`w-full flex items-center gap-4 px-4 py-3.5 rounded-2xl transition-all duration-300 group ${
      active ? 'bg-emerald-800 text-gold gold-border shadow-xl translate-x-1' : 'text-emerald-400 hover:bg-emerald-800/40 hover:text-emerald-50'
    }`}
  >
    <div className={`transition-transform duration-500 ${active ? 'scale-110' : 'group-hover:rotate-12'}`}>
       {React.cloneElement(icon as React.ReactElement, { size: 20 })}
    </div>
    <span className="font-bold text-sm">{label}</span>
  </button>
);

const MobileNavItem = ({ active, onClick, icon, label }: { active: boolean, onClick: () => void, icon: React.ReactNode, label: string }) => (
  <button 
    onClick={onClick}
    className={`flex flex-col items-center gap-1 flex-1 py-1 transition-all duration-300 ${
      active ? 'text-gold scale-110 drop-shadow-[0_0_8px_gold]' : 'text-emerald-500 opacity-60'
    }`}
  >
    {React.cloneElement(icon as React.ReactElement, { size: 18 })}
    <span className="text-[9px] font-black uppercase tracking-tighter">{label}</span>
  </button>
);

export default App;
