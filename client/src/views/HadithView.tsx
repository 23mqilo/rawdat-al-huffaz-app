
import React, { useState, useMemo } from 'react';
import { 
  Library, 
  Search, 
  CheckCircle2, 
  Star, 
  X,
  BookOpen,
  Award,
  ChevronLeft,
  MessageCircle,
  Calendar as CalendarIcon
} from 'lucide-react';
import { AppData, HadithRecord, HadithStatus } from '../types';
import { HADITHS_COUNT, NAWAWI_HADITHS } from '../constants';

interface HadithViewProps {
  data: AppData;
  updateData: (newData: Partial<AppData>) => void;
}

const HadithView: React.FC<HadithViewProps> = ({ data, updateData }) => {
  const [selectedStudentId, setSelectedStudentId] = useState<string | null>(null);
  const [searchTerm, setSearchTerm] = useState('');
  const [viewingHadithNum, setViewingHadithNum] = useState<number | null>(null);
  
  const selectedStudent = useMemo(() => 
    data.students.find(s => s.id === selectedStudentId),
    [data.students, selectedStudentId]
  );

  const studentHadiths = useMemo(() => {
    if (!selectedStudentId) return [];
    return data.hadith.filter(h => h.studentId === selectedStudentId);
  }, [data.hadith, selectedStudentId]);

  const currentHadithRecord = useMemo(() => {
    if (viewingHadithNum === null || !selectedStudentId) return null;
    return studentHadiths.find(h => h.hadithNumber === viewingHadithNum);
  }, [viewingHadithNum, studentHadiths, selectedStudentId]);

  const [editData, setEditData] = useState<Partial<HadithRecord>>({});

  const openHadithDetail = (num: number) => {
    setViewingHadithNum(num);
    const existing = studentHadiths.find(h => h.hadithNumber === num);
    setEditData(existing || {
      status: HadithStatus.NOT_STARTED,
      stars: 0,
      notes: '',
      date: new Date().toISOString().split('T')[0]
    });
  };

  const handleSaveRecord = () => {
    if (!selectedStudentId || viewingHadithNum === null) return;

    const newRecord: HadithRecord = {
      id: currentHadithRecord?.id || Date.now().toString(),
      studentId: selectedStudentId,
      hadithNumber: viewingHadithNum,
      date: editData.date || new Date().toISOString().split('T')[0],
      status: editData.status || HadithStatus.NOT_STARTED,
      stars: editData.stars || 0,
      notes: editData.notes || ''
    };

    const filteredHadith = data.hadith.filter(h => h.id !== newRecord.id);
    updateData({ hadith: [newRecord, ...filteredHadith] });
    setViewingHadithNum(null);
  };

  const filteredStudents = data.students.filter(s => s.name.includes(searchTerm));

  return (
    <div className="space-y-8 animate-in fade-in duration-700">
      <header className="flex flex-col md:flex-row md:items-center justify-between gap-6">
        <div>
          <h2 className="text-4xl font-amiri font-bold text-gold flex items-center gap-3">
            <Library size={36} />
            الأربعون النووية
          </h2>
          <p className="text-emerald-400">نظام متابعة حفظ الأحاديث والتقييم اليدوي بالنجوم</p>
        </div>
        
        {!selectedStudentId && (
          <div className="relative">
            <Search className="absolute right-3 top-1/2 -translate-y-1/2 text-emerald-500" size={18} />
            <input 
              type="text" 
              placeholder="ابحث عن طالب..." 
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              className="bg-emerald-900/50 border border-emerald-800 rounded-2xl py-3 pr-10 pl-4 w-full md:w-64 focus:outline-none focus:border-gold shadow-lg"
            />
          </div>
        )}
      </header>

      {!selectedStudentId ? (
        <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-4 gap-4">
          {filteredStudents.map(s => (
            <button 
              key={s.id}
              onClick={() => setSelectedStudentId(s.id)}
              className="bg-emerald-900/40 p-6 rounded-[2rem] border border-emerald-800 hover:gold-border transition-all flex flex-col items-center gap-3 group relative overflow-hidden"
            >
              <div className="islamic-pattern absolute inset-0 opacity-5"></div>
              <div className="w-16 h-16 bg-emerald-800 rounded-full flex items-center justify-center text-gold font-bold text-xl group-hover:scale-110 transition-transform">
                {s.name.charAt(0)}
              </div>
              <div className="text-center">
                <p className="font-bold text-emerald-50 group-hover:text-gold transition-colors">{s.name}</p>
                <p className="text-[10px] text-emerald-500 font-bold tracking-widest">{s.title}</p>
              </div>
              <div className="bg-emerald-950 px-3 py-1 rounded-full text-[10px] text-gold font-bold">
                {data.hadith.filter(h => h.studentId === s.id && h.status === HadithStatus.MASTERED).length} متقن
              </div>
            </button>
          ))}
        </div>
      ) : (
        <div className="space-y-8">
          <div className="flex flex-col md:flex-row md:items-center justify-between bg-emerald-900/40 p-6 rounded-[2rem] border border-gold/20 gap-4">
             <div className="flex items-center gap-4">
                <button onClick={() => setSelectedStudentId(null)} className="p-2 bg-emerald-800 rounded-xl text-gold hover:bg-gold hover:text-emerald-900 transition-all shadow-lg">
                  <ChevronLeft size={20} />
                </button>
                <div>
                  <h3 className="text-2xl font-amiri font-bold text-white">{selectedStudent?.name}</h3>
                  <p className="text-xs text-gold font-bold tracking-widest uppercase">« {selectedStudent?.title} »</p>
                </div>
             </div>
             <div className="flex gap-4 bg-emerald-950/40 p-3 rounded-2xl border border-emerald-800/50">
                <StatItem label="قيد الحفظ" value={studentHadiths.filter(h => h.status === HadithStatus.IN_PROGRESS).length} color="text-yellow-400" />
                <div className="w-px h-8 bg-emerald-800 mx-2"></div>
                <StatItem label="المتقنة" value={studentHadiths.filter(h => h.status === HadithStatus.MASTERED).length} color="text-green-400" />
                <div className="w-px h-8 bg-emerald-800 mx-2"></div>
                <StatItem label="النجوم" value={studentHadiths.reduce((acc, h) => acc + (h.stars || 0), 0)} color="text-gold" />
             </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-4">
            {NAWAWI_HADITHS.map((hMeta) => {
              const record = studentHadiths.find(h => h.hadithNumber === hMeta.number);
              
              return (
                <button 
                  key={hMeta.number}
                  onClick={() => openHadithDetail(hMeta.number)}
                  className={`relative p-5 rounded-[1.8rem] border-2 transition-all text-right group overflow-hidden flex flex-col justify-between h-36 ${
                    record?.status === HadithStatus.MASTERED ? 'bg-emerald-900 border-gold shadow-[0_0_20px_rgba(212,175,55,0.1)]' : 
                    record?.status === HadithStatus.IN_PROGRESS ? 'bg-emerald-900/60 border-yellow-600/50' : 
                    'bg-emerald-950/40 border-emerald-900 hover:border-emerald-700'
                  }`}
                >
                  <div className="islamic-pattern absolute inset-0 opacity-5"></div>
                  
                  <div className="relative z-10 flex justify-between items-start">
                    <span className={`w-8 h-8 rounded-full flex items-center justify-center font-bold text-xs ${
                      record?.status === HadithStatus.MASTERED ? 'bg-gold text-emerald-950' : 'bg-emerald-800 text-gold'
                    }`}>
                      {hMeta.number}
                    </span>
                    <div className="flex gap-0.5">
                      {[1, 2, 3].map(s => (
                        <Star 
                          key={s} 
                          size={14} 
                          className={record && record.stars >= s ? 'text-gold fill-gold drop-shadow-[0_0_5px_gold]' : 'text-emerald-800'} 
                        />
                      ))}
                    </div>
                  </div>

                  <div className="relative z-10 mt-2">
                    <p className="text-sm font-bold text-white line-clamp-1 group-hover:text-gold transition-colors">{hMeta.title}</p>
                    <p className={`text-[10px] font-bold mt-1 ${
                      record?.status === HadithStatus.MASTERED ? 'text-green-400' : 
                      record?.status === HadithStatus.IN_PROGRESS ? 'text-yellow-400' : 'text-emerald-600'
                    }`}>
                      {record?.status || HadithStatus.NOT_STARTED}
                    </p>
                  </div>
                </button>
              );
            })}
          </div>
        </div>
      )}

      {/* Hadith Detail Modal */}
      {viewingHadithNum !== null && (
        <div className="fixed inset-0 z-[120] flex items-center justify-center p-4 bg-black/90 backdrop-blur-md">
          <div className="bg-[#0F3D2E] border-2 border-gold rounded-[2.5rem] w-full max-w-2xl max-h-[90vh] shadow-2xl animate-in zoom-in-95 duration-300 relative flex flex-col overflow-hidden">
             <div className="islamic-pattern absolute inset-0 opacity-10 pointer-events-none"></div>
             
             <div className="relative z-10 p-8 flex justify-between items-center border-b border-gold/10">
                <div className="flex items-center gap-4">
                  <div className="w-12 h-12 bg-gold/10 border border-gold/40 rounded-2xl flex items-center justify-center font-bold text-gold">
                    {viewingHadithNum}
                  </div>
                  <div>
                    <h3 className="text-2xl font-amiri font-bold text-gold">{NAWAWI_HADITHS[viewingHadithNum - 1].title}</h3>
                    <p className="text-xs text-emerald-400">سجل الطالب: {selectedStudent?.name}</p>
                  </div>
                </div>
                <button onClick={() => setViewingHadithNum(null)} className="text-emerald-500 hover:text-white p-2">
                  <X size={32} />
                </button>
             </div>

             <div className="flex-1 overflow-y-auto p-8 space-y-8 scrollbar-hide">
                {/* Hadith Text Box */}
                <div className="bg-[#fdf6e3] text-emerald-950 p-6 rounded-[2rem] border-2 border-[#eee8d5] shadow-inner relative group">
                   <div className="absolute top-4 right-4 text-emerald-900/20"><BookOpen size={32} /></div>
                   <p className="text-lg font-amiri leading-loose text-justify font-semibold">
                      {NAWAWI_HADITHS[viewingHadithNum - 1].text}
                   </p>
                </div>

                <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
                   <div className="space-y-6">
                      <div>
                        <label className="block text-xs font-bold text-emerald-400 mb-3 uppercase tracking-widest">حالة الحفظ</label>
                        <div className="grid grid-cols-1 gap-2">
                          {[HadithStatus.NOT_STARTED, HadithStatus.IN_PROGRESS, HadithStatus.MASTERED].map(s => (
                            <button 
                              key={s}
                              onClick={() => setEditData({...editData, status: s})}
                              className={`py-3 rounded-2xl border transition-all text-xs font-bold flex items-center justify-between px-6 ${
                                editData.status === s ? 'bg-gold text-emerald-950 border-gold shadow-lg scale-105' : 'bg-emerald-950/40 text-emerald-500 border-emerald-800'
                              }`}
                            >
                              {s}
                              {editData.status === s && <CheckCircle2 size={16} />}
                            </button>
                          ))}
                        </div>
                      </div>

                      <div>
                        <label className="block text-xs font-bold text-emerald-400 mb-3 uppercase tracking-widest">منح النجوم يدوياً</label>
                        <div className="flex gap-4 justify-center bg-emerald-950/40 p-4 rounded-2xl border border-emerald-800">
                           {[1, 2, 3].map(s => (
                              <button 
                                key={s}
                                onClick={() => setEditData({...editData, stars: editData.stars === s ? 0 : s})}
                                className={`transition-all transform hover:scale-125 ${editData.stars && editData.stars >= s ? 'text-gold' : 'text-emerald-900'}`}
                              >
                                 <Star size={48} fill={editData.stars && editData.stars >= s ? 'currentColor' : 'none'} />
                              </button>
                           ))}
                        </div>
                        <p className="text-[10px] text-center text-emerald-600 mt-2">⭐ نجمة: بداية الحفظ • ⭐⭐⭐ نجوم: إتقان تام</p>
                      </div>
                   </div>

                   <div className="space-y-6">
                      <div>
                        <label className="block text-xs font-bold text-emerald-400 mb-3 uppercase tracking-widest flex items-center gap-2">
                           <CalendarIcon size={14} /> تاريخ التسجيل
                        </label>
                        <input 
                          type="date"
                          className="w-full bg-emerald-950/60 border border-emerald-800 rounded-2xl p-4 focus:outline-none focus:border-gold transition-all text-white"
                          value={editData.date}
                          onChange={(e) => setEditData({...editData, date: e.target.value})}
                        />
                      </div>

                      <div>
                        <label className="block text-xs font-bold text-emerald-400 mb-3 uppercase tracking-widest flex items-center gap-2">
                           <MessageCircle size={14} /> ملاحظات المعلّم
                        </label>
                        <textarea 
                          placeholder="اكتب أي ملاحظات حول جودة الحفظ أو الأخطاء..."
                          className="w-full bg-emerald-950/60 border border-emerald-800 rounded-2xl p-4 focus:outline-none focus:border-gold transition-all text-white h-32 resize-none"
                          value={editData.notes}
                          onChange={(e) => setEditData({...editData, notes: e.target.value})}
                        />
                      </div>
                   </div>
                </div>
             </div>

             <div className="p-8 border-t border-gold/10 bg-emerald-900/20 relative z-10 flex gap-4">
                <button 
                  onClick={handleSaveRecord}
                  className="flex-1 bg-gold text-emerald-950 font-black py-4 rounded-2xl hover:bg-gold-light hover:scale-[1.02] active:scale-95 transition-all shadow-xl flex items-center justify-center gap-2"
                >
                  <Award size={20} />
                  اعتماد التقييم
                </button>
                <button 
                  onClick={() => setViewingHadithNum(null)}
                  className="flex-1 bg-emerald-800/30 text-emerald-50 font-bold py-4 rounded-2xl hover:bg-emerald-800 transition-all border border-emerald-700"
                >
                  تجاهل
                </button>
             </div>
          </div>
        </div>
      )}
    </div>
  );
};

const StatItem = ({ label, value, color }: any) => (
  <div className="text-center px-2">
    <p className="text-[9px] text-emerald-500 font-bold uppercase mb-0.5 tracking-tighter whitespace-nowrap">{label}</p>
    <p className={`text-xl font-black ${color}`}>{value}</p>
  </div>
);

export default HadithView;
