
import React, { useState, useRef, useMemo } from 'react';
import { 
  FileBadge, 
  Search, 
  Download, 
  Plus, 
  X, 
  Award, 
  Calendar as CalendarIcon,
  CheckCircle,
  Book,
  Image as ImageIcon,
  Trash2,
  Printer,
  ChevronRight,
  ChevronLeft,
  Check,
  Library
} from 'lucide-react';
import { AppData, Student, Certificate, AttendanceStatus, ProgressQuality } from '../types';
import { HADITHS_COUNT } from '../constants';

interface CertificatesViewProps {
  data: AppData;
  updateData: (newData: Partial<AppData>) => void;
}

const CertificatesView: React.FC<CertificatesViewProps> = ({ data, updateData }) => {
  const [searchTerm, setSearchTerm] = useState('');
  const [selectedStudentId, setSelectedStudentId] = useState<string | null>(null);
  const [isAddingCert, setIsAddingCert] = useState(false);
  const fileInputRef = useRef<HTMLInputElement>(null);

  const [newCert, setNewCert] = useState<Partial<Certificate>>({
    title: '',
    type: 'حفظ'
  });

  const selectedStudent = useMemo(() => 
    data.students.find(s => s.id === selectedStudentId),
    [data.students, selectedStudentId]
  );

  const handleAddCertificate = () => {
    if (!selectedStudent || !newCert.title) return;

    const certificate: Certificate = {
      id: Date.now().toString(),
      title: newCert.title,
      date: new Date().toISOString().split('T')[0],
      type: newCert.type as any,
      image: newCert.image
    };

    const updatedStudents = data.students.map(s => 
      s.id === selectedStudent.id 
        ? { ...s, certificates: [...(s.certificates || []), certificate] } 
        : s
    );

    updateData({ students: updatedStudents });
    setIsAddingCert(false);
    setNewCert({ title: '', type: 'حفظ' });
  };

  const handleFileUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      const reader = new FileReader();
      reader.onloadend = () => {
        setNewCert({ ...newCert, image: reader.result as string });
      };
      reader.readAsDataURL(file);
    }
  };

  const deleteCertificate = (certId: string) => {
    if (!selectedStudent) return;
    if (confirm('هل أنت متأكد من حذف هذه الشهادة؟')) {
      const updatedStudents = data.students.map(s => 
        s.id === selectedStudent.id 
          ? { ...s, certificates: (s.certificates || []).filter(c => c.id !== certId) } 
          : s
      );
      updateData({ students: updatedStudents });
    }
  };

  const exportStudentReport = () => {
    window.print();
  };

  const studentHadiths = useMemo(() => {
    if (!selectedStudentId) return [];
    return data.hadith.filter(h => h.studentId === selectedStudentId);
  }, [data.hadith, selectedStudentId]);

  const calendarLog = useMemo(() => {
    if (!selectedStudent) return [];
    const now = new Date();
    const daysInMonth = new Date(now.getFullYear(), now.getMonth() + 1, 0).getDate();
    const logs = [];
    
    for (let i = 1; i <= daysInMonth; i++) {
      const dateStr = `${now.getFullYear()}-${String(now.getMonth() + 1).padStart(2, '0')}-${String(i).padStart(2, '0')}`;
      const att = data.attendance.find(a => a.studentId === selectedStudent.id && a.date === dateStr);
      const hifz = data.hifz.find(h => h.studentId === selectedStudent.id && h.date === dateStr);
      logs.push({ day: i, status: att?.status, hifz: hifz });
    }
    return logs;
  }, [selectedStudent, data.attendance, data.hifz]);

  const filteredStudents = data.students.filter(s => s.name.includes(searchTerm));

  return (
    <div className="space-y-8 animate-in fade-in duration-700">
      <header className="flex flex-col md:flex-row md:items-center justify-between gap-6 print:hidden">
        <div>
          <h2 className="text-4xl font-amiri font-bold text-gold">سجل الإنجازات والشهادات</h2>
          <p className="text-emerald-400">ملف الطالب المتكامل وتقارير المتابعة</p>
        </div>
        <div className="relative group">
          <Search className="absolute right-3 top-1/2 -translate-y-1/2 text-emerald-500 group-focus-within:text-gold transition-colors" size={20} />
          <input 
            type="text" 
            placeholder="ابحث عن طالب لفتح ملفه..." 
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            className="bg-emerald-900/50 border border-emerald-800 rounded-2xl py-3 pr-10 pl-4 w-full md:w-72 focus:outline-none focus:border-gold/50 backdrop-blur-sm shadow-lg"
          />
        </div>
      </header>

      {/* Selector Grid */}
      <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-6 gap-3 print:hidden">
        {filteredStudents.map(student => (
          <button 
            key={student.id}
            onClick={() => setSelectedStudentId(student.id)}
            className={`p-4 rounded-2xl border transition-all text-right group relative overflow-hidden flex flex-col items-center justify-center gap-1 ${
              selectedStudentId === student.id ? 'bg-gold text-emerald-950 border-gold shadow-xl scale-105' : 'bg-emerald-900/40 border-emerald-800 hover:border-gold/30 hover:bg-emerald-800/50'
            }`}
          >
            <div className="islamic-pattern absolute inset-0 opacity-5"></div>
            <p className="font-bold text-xs text-center line-clamp-1">{student.name}</p>
            <span className={`text-[9px] font-bold px-2 rounded-full ${selectedStudentId === student.id ? 'bg-emerald-950/20 text-emerald-950' : 'bg-emerald-950 text-gold'}`}>
              {student.certificates?.length || 0} شهادة
            </span>
          </button>
        ))}
      </div>

      {selectedStudent ? (
        <div className="space-y-8 print:space-y-4">
          <div className="bg-[#0F3D2E] rounded-[3rem] border border-gold/20 p-10 relative overflow-hidden print:bg-white print:text-black print:border-black print:rounded-none shadow-2xl">
            <div className="islamic-pattern absolute inset-0 opacity-[0.05] pointer-events-none"></div>
            
            <div className="flex flex-col md:flex-row justify-between items-start gap-8 relative z-10">
              <div className="flex items-center gap-8">
                <div className="w-32 h-32 bg-gold/10 rounded-[2.5rem] flex items-center justify-center border-2 border-gold/40 print:border-black">
                  <FileBadge className="text-gold print:text-black" size={64} />
                </div>
                <div>
                  <h3 className="text-4xl font-amiri font-bold text-gold print:text-black">{selectedStudent.name}</h3>
                  <div className="flex items-center gap-3 mt-2">
                    <span className="text-lg text-emerald-400 font-bold print:text-gray-600">« {selectedStudent.title} »</span>
                    <span className="bg-gold/10 text-gold px-3 py-1 rounded-xl text-xs font-bold border border-gold/20 flex items-center gap-1 print:border-black print:text-black">
                      <StarIcon size={12} fill="currentColor" /> {selectedStudent.stars} نقطة
                    </span>
                  </div>
                  <div className="mt-4 flex gap-4 print:text-black">
                     <div className="flex items-center gap-2 text-xs text-emerald-500 font-bold">
                        <CheckCircle size={14} className="text-gold" />
                        {data.hifz.filter(h => h.studentId === selectedStudent.id).length} إنجاز قرآن
                     </div>
                     <div className="flex items-center gap-2 text-xs text-emerald-500 font-bold">
                        <Library size={14} className="text-gold" />
                        {studentHadiths.length} حديث محفوظ
                     </div>
                  </div>
                </div>
              </div>

              <div className="flex gap-3 print:hidden">
                <button 
                  onClick={exportStudentReport}
                  className="bg-emerald-800/40 text-emerald-50 px-6 py-3 rounded-2xl flex items-center gap-2 hover:bg-emerald-800 transition-all border border-emerald-700 shadow-xl"
                >
                  <Printer size={20} />
                  طباعة التقرير
                </button>
                <button 
                  onClick={() => setIsAddingCert(true)}
                  className="bg-gold text-emerald-950 px-6 py-3 rounded-2xl font-black flex items-center gap-2 hover:bg-gold-light transition-all shadow-xl"
                >
                  <Plus size={20} />
                  منح شهادة
                </button>
              </div>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-3 gap-10 mt-12 relative z-10">
              <div className="md:col-span-1 space-y-6">
                <h4 className="text-xl font-bold flex items-center gap-2 border-r-4 border-gold pr-3">سجل المتابعة الشهري</h4>
                <div className="bg-emerald-950/40 p-5 rounded-[2rem] border border-emerald-800 print:bg-white print:border-black">
                   <p className="text-center text-xs font-bold text-gold mb-4 uppercase tracking-widest">{new Intl.DateTimeFormat('ar-SA', {month: 'long'}).format(new Date())}</p>
                   <div className="grid grid-cols-7 gap-1">
                      {['ح', 'ن', 'ث', 'ر', 'خ', 'ج', 'س'].map(d => <div key={d} className="text-[10px] text-center text-emerald-500 font-bold mb-1">{d}</div>)}
                      {calendarLog.map(log => (
                        <div 
                          key={log.day} 
                          className={`aspect-square flex items-center justify-center text-[10px] rounded-lg border relative group transition-all cursor-help ${
                            log.status === AttendanceStatus.PRESENT ? 'bg-emerald-600/20 border-emerald-500 text-white' : 
                            log.status === AttendanceStatus.ABSENT ? 'bg-red-500/10 border-red-500/30 text-red-500/50' : 'bg-emerald-900/10 border-emerald-800 text-emerald-800'
                          }`}
                        >
                          {log.day}
                          {log.hifz && <div className="absolute -top-1 -right-1 w-2 h-2 bg-gold rounded-full shadow-[0_0_5px_gold]"></div>}
                        </div>
                      ))}
                   </div>
                </div>

                <div className="bg-emerald-950/40 p-6 rounded-[2rem] border border-emerald-800 print:bg-white print:border-black">
                   <h5 className="text-sm font-bold text-gold mb-3 flex items-center gap-2">
                      <Library size={16} />
                      تطور حفظ الأحاديث
                   </h5>
                   <div className="w-full bg-emerald-900 h-2 rounded-full overflow-hidden mb-2">
                      <div className="bg-gold h-full transition-all" style={{ width: `${(studentHadiths.length / HADITHS_COUNT) * 100}%` }}></div>
                   </div>
                   <div className="flex justify-between text-[10px] text-emerald-500 font-bold">
                      <span>{studentHadiths.length} أحاديث</span>
                      <span>{Math.round((studentHadiths.length / HADITHS_COUNT) * 100)}% من المتن</span>
                   </div>
                </div>
              </div>

              <div className="md:col-span-2 space-y-6">
                <h4 className="text-xl font-bold flex items-center gap-2 border-r-4 border-gold pr-3">معرض الأوسمة والشهادات</h4>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-6">
                  {(selectedStudent.certificates || []).length > 0 ? (
                    selectedStudent.certificates.map(cert => (
                      <div key={cert.id} className="bg-emerald-950/40 rounded-[2rem] border border-emerald-800 overflow-hidden group hover:gold-border transition-all relative">
                        {cert.image ? (
                          <div className="h-40 overflow-hidden bg-emerald-900/50">
                            <img src={cert.image} alt={cert.title} className="w-full h-full object-cover group-hover:scale-110 transition-transform duration-700" />
                          </div>
                        ) : (
                          <div className="h-40 bg-gradient-to-br from-emerald-900 to-emerald-950 flex flex-col items-center justify-center gap-3 text-emerald-700 group-hover:text-gold transition-colors">
                            <Award size={56} className="opacity-50" />
                            <span className="text-[10px] font-bold uppercase tracking-widest">شهادة تقديرية</span>
                          </div>
                        )}
                        <div className="p-5">
                          <div className="flex justify-between items-start">
                            <div>
                              <p className="font-bold text-white mb-1">{cert.title}</p>
                              <p className="text-[10px] text-emerald-400 font-bold">{cert.date} • {cert.type}</p>
                            </div>
                            <button 
                              onClick={() => deleteCertificate(cert.id)}
                              className="p-2 text-red-400/30 hover:text-red-400 hover:bg-red-400/10 rounded-xl transition-all print:hidden"
                            >
                              <Trash2 size={18} />
                            </button>
                          </div>
                        </div>
                      </div>
                    ))
                  ) : (
                    <div className="col-span-full py-20 text-center bg-emerald-950/20 rounded-[2.5rem] border border-dashed border-emerald-800">
                      <Award className="mx-auto text-emerald-800 mb-4 opacity-20" size={64} />
                      <p className="text-emerald-700 font-amiri text-lg">لم يتم إصدار شهادات للطالب بعد</p>
                    </div>
                  )}
                </div>
              </div>
            </div>
          </div>
        </div>
      ) : (
        <div className="py-40 text-center bg-emerald-900/10 rounded-[4rem] border-2 border-dashed border-emerald-800/50">
          <FileBadge className="mx-auto text-emerald-800 mb-6 opacity-30" size={80} />
          <h3 className="text-3xl font-amiri text-emerald-500">اختر طالباً لاستعراض سجلاته الفاخرة</h3>
          <p className="text-emerald-700 mt-2 max-w-sm mx-auto">من هنا يمكنك إدارة الشهادات، استعراض التقويم الشهري، وتصدير تقرير المتابعة لولي الأمر.</p>
        </div>
      )}

      {isAddingCert && (
        <div className="fixed inset-0 z-[110] flex items-center justify-center p-4 bg-black/90 backdrop-blur-md">
          <div className="bg-[#0F3D2E] border-2 border-gold rounded-[3rem] p-10 w-full max-w-lg shadow-2xl animate-in zoom-in-95 duration-300 relative overflow-hidden">
             <div className="islamic-pattern absolute inset-0 opacity-10"></div>
             <div className="relative z-10">
                <div className="flex justify-between items-center mb-8">
                  <h3 className="text-3xl font-amiri font-bold text-gold">إصدار شهادة جديدة</h3>
                  <button onClick={() => setIsAddingCert(false)} className="text-emerald-500 hover:text-white transition-colors">
                    <X size={28} />
                  </button>
                </div>

                <div className="space-y-6">
                  <div>
                    <label className="block text-xs font-bold text-emerald-400 mb-2 uppercase tracking-widest">مسمى الشهادة</label>
                    <input 
                      type="text" 
                      autoFocus
                      placeholder="مثل: شهادة إتمام جزء عم..."
                      className="w-full bg-emerald-950/60 border border-emerald-800 rounded-2xl p-4 focus:outline-none focus:border-gold transition-all text-white"
                      value={newCert.title}
                      onChange={(e) => setNewCert({...newCert, title: e.target.value})}
                    />
                  </div>

                  <div>
                    <label className="block text-xs font-bold text-emerald-400 mb-2 uppercase tracking-widest">نوع التكريم</label>
                    <div className="grid grid-cols-2 gap-3">
                      {['حفظ', 'مواظبة', 'سلوك', 'عام'].map(type => (
                        <button 
                          key={type}
                          onClick={() => setNewCert({...newCert, type: type as any})}
                          className={`py-3 rounded-2xl border transition-all text-xs font-bold flex items-center justify-center gap-2 ${
                            newCert.type === type ? 'bg-gold text-emerald-950 border-gold shadow-lg' : 'bg-emerald-950/40 text-emerald-500 border-emerald-800'
                          }`}
                        >
                          {newCert.type === type && <Check size={14} />}
                          {type}
                        </button>
                      ))}
                    </div>
                  </div>

                  <div>
                    <label className="block text-xs font-bold text-emerald-400 mb-2 uppercase tracking-widest">صورة أو ملف الشهادة</label>
                    <div 
                      onClick={() => fileInputRef.current?.click()}
                      className="w-full h-40 border-2 border-dashed border-emerald-800 rounded-3xl flex flex-col items-center justify-center cursor-pointer hover:bg-emerald-800/30 transition-all overflow-hidden relative group"
                    >
                      {newCert.image ? (
                        <img src={newCert.image} className="w-full h-full object-cover" alt="Preview" />
                      ) : (
                        <div className="flex flex-col items-center gap-2">
                           <ImageIcon className="text-emerald-700 group-hover:text-gold transition-colors" size={48} />
                           <span className="text-[10px] text-emerald-600 font-bold">رفع صورة الشهادة المصممة</span>
                        </div>
                      )}
                      <input ref={fileInputRef} type="file" accept="image/*" className="hidden" onChange={handleFileUpload} />
                    </div>
                  </div>

                  <div className="flex gap-4 pt-6">
                    <button 
                      onClick={handleAddCertificate}
                      disabled={!newCert.title}
                      className="flex-1 bg-gold text-emerald-950 font-black py-4 rounded-2xl hover:bg-gold-light hover:scale-[1.02] active:scale-95 transition-all shadow-xl disabled:opacity-30"
                    >
                      تأكيد المنح
                    </button>
                    <button 
                      onClick={() => setIsAddingCert(false)}
                      className="flex-1 bg-emerald-800/30 text-emerald-50 font-bold py-4 rounded-2xl hover:bg-emerald-800 transition-all"
                    >
                      إلغاء
                    </button>
                  </div>
                </div>
             </div>
          </div>
        </div>
      )}
    </div>
  );
};

const StarIcon = ({ size, fill, className }: any) => (
  <svg width={size} height={size} viewBox="0 0 24 24" fill={fill} stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" className={className}>
    <polygon points="12 2 15.09 8.26 22 9.27 17 14.14 18.18 21.02 12 17.77 5.82 21.02 7 14.14 2 9.27 8.91 8.26 12 2" />
  </svg>
);

export default CertificatesView;
