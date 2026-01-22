
import React, { useState } from 'react';
import { AppData, ProgressQuality, HifzRecord, SessionType } from '../types';
import { SURAHS } from '../constants';
import { BookOpen, History, Save, Trash2, Sun, Moon } from 'lucide-react';

interface HifzViewProps {
  data: AppData;
  updateData: (newData: Partial<AppData>) => void;
}

const HifzView: React.FC<HifzViewProps> = ({ data, updateData }) => {
  const [selectedStudentId, setSelectedStudentId] = useState('');
  const [selectedSession, setSelectedSession] = useState<SessionType>(SessionType.FAJR);
  const [hifzData, setHifzData] = useState<Partial<HifzRecord>>({
    surah: SURAHS[0],
    fromAyah: 1,
    toAyah: 7,
    quality: ProgressQuality.EXCELLENT,
    amount: 'ربع'
  });

  const handleSaveHifz = () => {
    if (!selectedStudentId) return;
    const record: HifzRecord = {
      id: Date.now().toString(),
      studentId: selectedStudentId,
      date: new Date().toISOString().split('T')[0],
      session: selectedSession,
      surah: hifzData.surah || '',
      fromAyah: hifzData.fromAyah || 1,
      toAyah: hifzData.toAyah || 7,
      quality: hifzData.quality || ProgressQuality.EXCELLENT,
      amount: hifzData.amount || 'ربع'
    };

    updateData({ hifz: [record, ...data.hifz] });
    
    if (record.quality === ProgressQuality.EXCELLENT) {
      const updatedStudents = data.students.map(s => 
        s.id === selectedStudentId ? { ...s, stars: s.stars + 1 } : s
      );
      updateData({ students: updatedStudents });
    }
    
    alert('تم حفظ إنجاز الطالب بنجاح');
  };

  const deleteRecord = (id: string) => {
    if (confirm('حذف هذا السجل؟')) {
      updateData({ hifz: data.hifz.filter(h => h.id !== id) });
    }
  };

  return (
    <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
      <div className="lg:col-span-1 space-y-6">
        <div className="bg-[#0F3D2E] p-8 rounded-3xl border border-gold/30 shadow-2xl relative overflow-hidden">
          <div className="islamic-pattern absolute inset-0 opacity-5 pointer-events-none"></div>
          <h2 className="text-2xl font-amiri font-bold text-gold mb-8 flex items-center gap-3 relative z-10">
            <BookOpen size={28} className="text-gold" />
            تسجيل حلقة اليوم
          </h2>
          
          <div className="space-y-6 relative z-10">
            <div>
              <label className="block text-xs text-emerald-400 mb-2 font-bold">الحلقة الحالية</label>
              <div className="flex bg-emerald-950/60 p-1 rounded-xl border border-emerald-800">
                <button 
                  onClick={() => setSelectedSession(SessionType.FAJR)}
                  className={`flex-1 py-2 rounded-lg text-xs font-bold transition-all flex items-center justify-center gap-2 ${selectedSession === SessionType.FAJR ? 'bg-gold text-emerald-950 shadow-md' : 'text-emerald-500 hover:text-emerald-300'}`}
                >
                  <Sun size={14} /> فجر
                </button>
                <button 
                  onClick={() => setSelectedSession(SessionType.MAGHRIB)}
                  className={`flex-1 py-2 rounded-lg text-xs font-bold transition-all flex items-center justify-center gap-2 ${selectedSession === SessionType.MAGHRIB ? 'bg-gold text-emerald-950 shadow-md' : 'text-emerald-500 hover:text-emerald-300'}`}
                >
                  <Moon size={14} /> مغرب
                </button>
              </div>
            </div>

            <div>
              <label className="block text-xs text-emerald-400 mb-2 font-bold">الطالب المُسمّع</label>
              <select 
                className="w-full bg-emerald-950 border border-emerald-800 rounded-xl p-3 text-emerald-50 focus:outline-none focus:border-gold"
                value={selectedStudentId}
                onChange={(e) => setSelectedStudentId(e.target.value)}
              >
                <option value="">-- اختر طالباً --</option>
                {data.students.map(s => (
                  <option key={s.id} value={s.id}>{s.name}</option>
                ))}
              </select>
            </div>

            <div className="grid grid-cols-1 gap-4">
              <div>
                <label className="block text-xs text-emerald-400 mb-2 font-bold">السورة</label>
                <select 
                  className="w-full bg-emerald-950 border border-emerald-800 rounded-xl p-3 focus:outline-none focus:border-gold"
                  value={hifzData.surah}
                  onChange={(e) => setHifzData({...hifzData, surah: e.target.value})}
                >
                  {SURAHS.map(s => <option key={s} value={s}>{s}</option>)}
                </select>
              </div>
              <div className="grid grid-cols-2 gap-3">
                <input 
                  type="number" 
                  placeholder="من آية"
                  className="w-full bg-emerald-950 border border-emerald-800 rounded-xl p-3 text-center"
                  value={hifzData.fromAyah}
                  onChange={(e) => setHifzData({...hifzData, fromAyah: parseInt(e.target.value)})}
                />
                <input 
                  type="number" 
                  placeholder="إلى آية"
                  className="w-full bg-emerald-950 border border-emerald-800 rounded-xl p-3 text-center"
                  value={hifzData.toAyah}
                  onChange={(e) => setHifzData({...hifzData, toAyah: parseInt(e.target.value)})}
                />
              </div>
            </div>

            <div>
              <label className="block text-xs text-emerald-400 mb-2 font-bold">الإتقان</label>
              <div className="grid grid-cols-3 gap-2">
                {[ProgressQuality.EXCELLENT, ProgressQuality.GOOD, ProgressQuality.NEEDS_FIXING].map(q => (
                  <button 
                    key={q}
                    onClick={() => setHifzData({...hifzData, quality: q})}
                    className={`text-[10px] py-2.5 rounded-xl border transition-all font-bold ${
                      hifzData.quality === q ? 'bg-gold text-emerald-950 border-gold shadow-lg' : 'bg-emerald-950/40 text-emerald-500 border-emerald-800 hover:border-emerald-600'
                    }`}
                  >
                    {q}
                  </button>
                ))}
              </div>
            </div>

            <button 
              onClick={handleSaveHifz}
              disabled={!selectedStudentId}
              className="w-full mt-6 bg-gold text-emerald-950 py-4 rounded-2xl font-black flex items-center justify-center gap-2 hover:bg-gold-light hover:scale-[1.02] transition-all disabled:opacity-30 shadow-xl"
            >
              <Save size={20} />
              حفظ السجل
            </button>
          </div>
        </div>
      </div>

      <div className="lg:col-span-2 space-y-6">
        <h3 className="text-xl font-bold flex items-center gap-2 text-gold">
          <History className="text-gold" />
          آخر سجلات التحفيظ
        </h3>

        <div className="space-y-4">
          {data.hifz.length > 0 ? (
            data.hifz.slice(0, 8).map(record => {
              const student = data.students.find(s => s.id === record.studentId);
              return (
                <div key={record.id} className="bg-[#0F3D2E] p-5 rounded-2xl border border-emerald-800 flex justify-between items-center group hover:border-gold/40 transition-all shadow-lg">
                  <div className="flex items-center gap-5">
                    <div className="w-12 h-12 rounded-2xl bg-emerald-900 border border-gold/20 flex items-center justify-center text-gold font-bold shadow-inner">
                      {record.session === SessionType.FAJR ? <Sun size={18} /> : <Moon size={18} />}
                    </div>
                    <div>
                      <p className="font-bold text-lg text-white">{student?.name || 'طالب محذوف'}</p>
                      <p className="text-xs text-emerald-400">سورة {record.surah} • الآيات ({record.fromAyah} - {record.toAyah})</p>
                    </div>
                  </div>
                  <div className="flex items-center gap-6">
                    <div className="text-left">
                      <p className={`text-[10px] font-bold px-3 py-1 rounded-full border ${
                        record.quality === ProgressQuality.EXCELLENT ? 'bg-green-500/10 text-green-400 border-green-500/30' : 
                        record.quality === ProgressQuality.GOOD ? 'bg-blue-500/10 text-blue-400 border-blue-500/30' : 'bg-red-500/10 text-red-400 border-red-500/30'
                      }`}>
                        {record.quality}
                      </p>
                      <p className="text-[9px] text-emerald-600 mt-1.5 font-bold">{record.date}</p>
                    </div>
                    <button 
                      onClick={() => deleteRecord(record.id)}
                      className="text-red-400/30 hover:text-red-400 transition-colors p-2"
                    >
                      <Trash2 size={18} />
                    </button>
                  </div>
                </div>
              );
            })
          ) : (
            <div className="py-24 text-center text-emerald-700 bg-emerald-900/10 rounded-3xl border-2 border-dashed border-emerald-800">
              <History size={48} className="mx-auto mb-4 opacity-20" />
              <p className="font-amiri text-lg">لا توجد سجلات محفوظة لليوم</p>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};

export default HifzView;
