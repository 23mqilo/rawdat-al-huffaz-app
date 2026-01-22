
import React, { useState, useMemo } from 'react';
import { 
  Search, 
  Phone, 
  Trash2, 
  UserPlus,
  User,
  GraduationCap,
  Star,
  BookOpen,
  X,
  History,
  Award,
  Filter
} from 'lucide-react';
import { AppData, Student, SessionType } from '../types';

interface StudentsViewProps {
  data: AppData;
  updateData: (newData: Partial<AppData>) => void;
}

const StudentsView: React.FC<StudentsViewProps> = ({ data, updateData }) => {
  const [isAdding, setIsAdding] = useState(false);
  const [searchTerm, setSearchTerm] = useState('');
  const [sessionFilter, setSessionFilter] = useState<'all' | SessionType>('all');
  const [newStudent, setNewStudent] = useState<Partial<Student>>({
    name: '',
    title: '',
    parentPhone: '',
    stars: 0,
    badges: [],
    notes: []
  });

  const handleAdd = () => {
    if (!newStudent.name) return;
    const student: Student = {
      id: Date.now().toString(),
      name: newStudent.name || '',
      title: newStudent.title || 'الحافظ الصغير',
      parentPhone: newStudent.parentPhone || '',
      stars: 0,
      badges: [],
      notes: [],
      certificates: []
    };
    updateData({ students: [...data.students, student] });
    setIsAdding(false);
    setNewStudent({ name: '', title: '', parentPhone: '' });
  };

  const deleteStudent = (id: string) => {
    if (confirm('هل أنت متأكد من حذف هذا الطالب؟ سيتم مسح كافة سجلاته نهائياً.')) {
      updateData({ 
        students: data.students.filter(s => s.id !== id),
        attendance: data.attendance.filter(a => a.studentId !== id),
        hifz: data.hifz.filter(h => h.studentId !== id)
      });
    }
  };

  const filteredStudents = useMemo(() => {
    return data.students.filter(s => {
      const matchesSearch = s.name.includes(searchTerm) || s.title.includes(searchTerm);
      return matchesSearch;
    });
  }, [data.students, searchTerm]);

  return (
    <div className="space-y-8 animate-in fade-in duration-700">
      {/* Header Section */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-6">
        <div>
          <h2 className="text-4xl font-amiri font-bold text-gold">بطاقات الطلبة</h2>
          <p className="text-emerald-400">إدارة الهويات الإيمانية لطلبة الحلقة</p>
        </div>
        
        <div className="flex flex-wrap items-center gap-3">
          <div className="relative group">
            <Search className="absolute right-3 top-1/2 -translate-y-1/2 text-emerald-500 group-focus-within:text-gold transition-colors" size={20} />
            <input 
              type="text" 
              placeholder="ابحث بالاسم أو اللقب..." 
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              className="bg-emerald-900/50 border border-emerald-800 rounded-2xl py-3 pr-10 pl-4 w-full md:w-72 focus:outline-none focus:border-gold/50 backdrop-blur-sm transition-all shadow-lg"
            />
          </div>
          
          <button 
            onClick={() => setIsAdding(true)}
            className="bg-gold text-emerald-950 px-6 py-3 rounded-2xl font-black flex items-center gap-2 hover:bg-gold-light hover:scale-[1.02] active:scale-95 transition-all shadow-[0_0_20px_rgba(212,175,55,0.3)]"
          >
            <UserPlus size={20} />
            <span>تسجيل طالب</span>
          </button>
        </div>
      </div>

      {/* Students Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
        {filteredStudents.length > 0 ? (
          filteredStudents.map(student => (
            <StudentIdentityCard 
              key={student.id} 
              student={student} 
              hifzCount={data.hifz.filter(h => h.studentId === student.id).length}
              onDelete={() => deleteStudent(student.id)}
            />
          ))
        ) : (
          <div className="col-span-full py-32 text-center bg-emerald-900/10 rounded-[3rem] border-2 border-dashed border-emerald-800/50">
            <div className="bg-emerald-900/30 w-24 h-24 rounded-full flex items-center justify-center mx-auto mb-6 text-emerald-700">
              <User size={48} />
            </div>
            <p className="text-emerald-500 text-xl font-amiri">لا توجد نتائج مطابقة لبحثك</p>
          </div>
        )}
      </div>

      {/* Add Student Modal */}
      {isAdding && (
        <div className="fixed inset-0 z-[100] flex items-center justify-center p-4 bg-black/80 backdrop-blur-md">
          <div className="bg-[#0F3D2E] border-2 border-gold rounded-[2.5rem] p-10 w-full max-w-lg shadow-2xl animate-in zoom-in-95 duration-300 relative overflow-hidden">
            <div className="islamic-pattern absolute inset-0 opacity-10 pointer-events-none"></div>
            <div className="relative z-10">
              <div className="flex justify-between items-center mb-8">
                <h3 className="text-3xl font-amiri font-bold text-gold">إضافة طالب جديد</h3>
                <button onClick={() => setIsAdding(false)} className="text-emerald-500 hover:text-white transition-colors">
                  <X size={28} />
                </button>
              </div>
              
              <div className="space-y-6">
                <div>
                  <label className="block text-xs font-bold text-emerald-400 mb-2 uppercase tracking-widest">الاسم الكامل</label>
                  <input 
                    type="text" 
                    autoFocus
                    placeholder="اكتب الاسم هنا..."
                    className="w-full bg-emerald-950/60 border border-emerald-800 rounded-2xl p-4 focus:outline-none focus:border-gold transition-all text-white"
                    value={newStudent.name}
                    onChange={(e) => setNewStudent({...newStudent, name: e.target.value})}
                  />
                </div>
                <div>
                  <label className="block text-xs font-bold text-emerald-400 mb-2 uppercase tracking-widest">اللقب التشجيعي</label>
                  <input 
                    type="text" 
                    placeholder="مثل: شبل القرآن، الحافظ المتقن..."
                    className="w-full bg-emerald-950/60 border border-emerald-800 rounded-2xl p-4 focus:outline-none focus:border-gold transition-all text-white"
                    value={newStudent.title}
                    onChange={(e) => setNewStudent({...newStudent, title: e.target.value})}
                  />
                </div>
                <div>
                  <label className="block text-xs font-bold text-emerald-400 mb-2 uppercase tracking-widest">رقم تواصل ولي الأمر</label>
                  <input 
                    type="tel" 
                    placeholder="رقم الهاتف للجوال..."
                    className="w-full bg-emerald-950/60 border border-emerald-800 rounded-2xl p-4 focus:outline-none focus:border-gold transition-all text-white"
                    value={newStudent.parentPhone}
                    onChange={(e) => setNewStudent({...newStudent, parentPhone: e.target.value})}
                  />
                </div>
                
                <div className="flex gap-4 pt-6">
                  <button 
                    onClick={handleAdd}
                    className="flex-1 bg-gold text-emerald-950 font-black py-4 rounded-2xl hover:bg-gold-light hover:scale-[1.02] transition-all shadow-xl"
                  >
                    اعتماد التسجيل
                  </button>
                  <button 
                    onClick={() => setIsAdding(false)}
                    className="flex-1 bg-emerald-800/30 text-emerald-50 font-bold py-4 rounded-2xl hover:bg-emerald-800 transition-all"
                  >
                    تجاهل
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

const StudentIdentityCard: React.FC<{ student: Student; onDelete: () => void; hifzCount: number }> = ({ student, onDelete, hifzCount }) => (
  <div className="group relative bg-[#0F3D2E] rounded-[2rem] overflow-hidden border border-gold/20 hover:border-gold transition-all duration-700 hover:scale-[1.03] hover:shadow-[0_0_40px_rgba(212,175,55,0.2)]">
    {/* Background Islamic Flourish */}
    <div className="islamic-pattern absolute inset-0 opacity-[0.05] pointer-events-none"></div>
    
    {/* Decorative Border Corners */}
    <div className="absolute top-0 right-0 w-12 h-12 border-t-2 border-r-2 border-gold/10 group-hover:border-gold transition-colors duration-500 rounded-tr-[2rem]"></div>
    <div className="absolute bottom-0 left-0 w-12 h-12 border-b-2 border-l-2 border-gold/10 group-hover:border-gold transition-colors duration-500 rounded-bl-[2rem]"></div>

    <div className="relative z-10 p-8 flex flex-col items-center text-center">
      {/* Avatar Section */}
      <div className="relative mb-6">
        <div className="w-28 h-28 bg-gradient-to-br from-gold/30 to-emerald-900 rounded-[2rem] rotate-3 group-hover:rotate-0 transition-transform duration-500 flex items-center justify-center border-2 border-gold/40 group-hover:border-gold shadow-2xl relative overflow-hidden">
           <div className="islamic-pattern absolute inset-0 opacity-20"></div>
           <GraduationCap className="text-gold relative z-10" size={56} />
        </div>
        
        {/* Quick Stars Badge */}
        <div className="absolute -bottom-3 -right-3 bg-emerald-950 border border-gold/50 rounded-2xl p-1 shadow-2xl scale-110">
          <div className="bg-gold text-emerald-950 text-xs font-black px-3 py-1 rounded-xl flex items-center gap-1.5 animate-pulse">
            <Star size={12} fill="currentColor" />
            {student.stars}
          </div>
        </div>
      </div>

      {/* Identity Info */}
      <h4 className="text-3xl font-amiri font-bold text-white mb-2 group-hover:text-gold transition-colors">{student.name}</h4>
      <div className="px-5 py-1.5 bg-gold/5 border border-gold/10 rounded-full mb-6">
        <p className="text-gold/80 font-bold text-xs italic tracking-wide">« {student.title} »</p>
      </div>

      {/* Activity Icons / Stats */}
      <div className="grid grid-cols-3 gap-3 w-full mb-8">
        <QuickStat icon={<BookOpen size={16} />} label="إنجازات" value={hifzCount} />
        <QuickStat icon={<History size={16} />} label="مراجعة" value={Math.floor(hifzCount * 0.7)} />
        <QuickStat icon={<Award size={16} />} label="أوسمة" value={student.certificates?.length || 0} />
      </div>

      {/* Footer Actions */}
      <div className="w-full space-y-3">
        {student.parentPhone && (
          <a 
            href={`tel:${student.parentPhone}`} 
            className="flex items-center justify-center gap-3 py-3.5 bg-emerald-800/20 rounded-2xl text-emerald-300 hover:bg-gold hover:text-emerald-950 transition-all font-bold text-sm border border-emerald-700/40 shadow-inner group/btn"
          >
            <Phone size={16} className="group-hover/btn:animate-bounce" />
            <span>اتصال بولي الأمر</span>
          </a>
        )}
        
        <div className="flex gap-2">
          <button 
            onClick={onDelete}
            className="flex-1 p-3 bg-red-500/5 text-red-400 hover:bg-red-500 hover:text-white rounded-xl transition-all border border-red-500/20 text-xs font-bold"
          >
            حذف الملف
          </button>
        </div>
      </div>
    </div>
  </div>
);

const QuickStat = ({ icon, label, value }: any) => (
  <div className="bg-emerald-950/40 border border-emerald-800 rounded-2xl p-2.5 flex flex-col items-center justify-center">
    <div className="text-gold mb-1 opacity-70">{icon}</div>
    <p className="text-[9px] text-emerald-500 font-bold mb-0.5">{label}</p>
    <p className="text-sm font-bold text-white">{value}</p>
  </div>
);

export default StudentsView;
