
import React, { useState } from 'react';
import { 
  CheckCircle2, 
  XCircle, 
  Clock, 
  Sun,
  Moon
} from 'lucide-react';
import { AppData, AttendanceStatus, SessionType } from '../types';

interface AttendanceViewProps {
  data: AppData;
  updateData: (newData: Partial<AppData>) => void;
}

const AttendanceView: React.FC<AttendanceViewProps> = ({ data, updateData }) => {
  const [selectedDate, setSelectedDate] = useState(new Date().toISOString().split('T')[0]);
  const [selectedSession, setSelectedSession] = useState<SessionType>(SessionType.FAJR);

  // All students are shown for both sessions
  const students = data.students;

  const getAttendanceStatus = (studentId: string) => {
    return data.attendance.find(a => 
      a.studentId === studentId && 
      a.date === selectedDate && 
      a.session === selectedSession
    )?.status;
  };

  const toggleStatus = (studentId: string, status: AttendanceStatus) => {
    const existingIndex = data.attendance.findIndex(a => 
      a.studentId === studentId && 
      a.date === selectedDate && 
      a.session === selectedSession
    );
    let newAttendance = [...data.attendance];

    if (existingIndex > -1) {
      if (newAttendance[existingIndex].status === status) {
        newAttendance.splice(existingIndex, 1);
      } else {
        newAttendance[existingIndex] = { ...newAttendance[existingIndex], status };
      }
    } else {
      newAttendance.push({
        id: Date.now().toString() + Math.random(),
        studentId,
        date: selectedDate,
        session: selectedSession,
        status
      });
    }

    updateData({ attendance: newAttendance });
  };

  const stats = {
    present: students.filter(s => getAttendanceStatus(s.id) === AttendanceStatus.PRESENT).length,
    late: students.filter(s => getAttendanceStatus(s.id) === AttendanceStatus.LATE).length,
    absent: students.filter(s => getAttendanceStatus(s.id) === AttendanceStatus.ABSENT).length,
  };

  return (
    <div className="space-y-6 animate-in fade-in duration-500">
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div>
          <h2 className="text-3xl font-amiri font-bold text-gold">سجل الحضور والغياب</h2>
          <p className="text-emerald-400 text-sm">متابعة انضباط الطلبة في حلقات اليوم</p>
        </div>
        <div className="flex items-center gap-3">
          <input 
            type="date" 
            value={selectedDate}
            onChange={(e) => setSelectedDate(e.target.value)}
            className="bg-emerald-900 border border-emerald-800 rounded-xl px-4 py-2 focus:outline-none focus:gold-border"
          />
          <div className="flex bg-emerald-900 rounded-xl p-1 border border-emerald-800 shadow-inner">
            <button 
              onClick={() => setSelectedSession(SessionType.FAJR)}
              className={`px-4 py-2 rounded-lg text-sm font-bold transition-all flex items-center gap-2 ${selectedSession === SessionType.FAJR ? 'bg-gold text-emerald-950 shadow-lg' : 'text-emerald-400 hover:text-emerald-200'}`}
            >
              <Sun size={16} />
              فجر
            </button>
            <button 
              onClick={() => setSelectedSession(SessionType.MAGHRIB)}
              className={`px-4 py-2 rounded-lg text-sm font-bold transition-all flex items-center gap-2 ${selectedSession === SessionType.MAGHRIB ? 'bg-gold text-emerald-950 shadow-lg' : 'text-emerald-400 hover:text-emerald-200'}`}
            >
              <Moon size={16} />
              مغرب
            </button>
          </div>
        </div>
      </div>

      <div className="grid grid-cols-3 gap-6">
        <StatSummary label="حاضر" count={stats.present} color="text-green-400" bg="bg-green-500/10" />
        <StatSummary label="متأخر" count={stats.late} color="text-yellow-400" bg="bg-yellow-500/10" />
        <StatSummary label="غائب" count={stats.absent} color="text-red-400" bg="bg-red-500/10" />
      </div>

      <div className="bg-[#0F3D2E] rounded-3xl overflow-hidden border border-gold/20 shadow-2xl">
        <div className="islamic-pattern absolute inset-0 opacity-5 pointer-events-none"></div>
        <table className="w-full text-right relative z-10">
          <thead>
            <tr className="bg-emerald-900/80 text-gold border-b border-gold/10">
              <th className="p-5 font-bold">اسم الطالب</th>
              <th className="p-5 font-bold text-center">حالة الحضور</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-emerald-800/30">
            {students.map(student => {
              const currentStatus = getAttendanceStatus(student.id);
              return (
                <tr key={student.id} className="hover:bg-emerald-800/40 transition-colors">
                  <td className="p-5">
                    <div className="flex items-center gap-3">
                      <div className="w-10 h-10 rounded-full bg-emerald-800 border border-gold/20 flex items-center justify-center font-bold text-gold">
                        {student.name.charAt(0)}
                      </div>
                      <div>
                        <p className="font-bold text-emerald-50">{student.name}</p>
                        <p className="text-[10px] text-gold/60 italic">{student.title}</p>
                      </div>
                    </div>
                  </td>
                  <td className="p-5">
                    <div className="flex justify-center gap-3">
                      <AttendanceBtn 
                        active={currentStatus === AttendanceStatus.PRESENT}
                        onClick={() => toggleStatus(student.id, AttendanceStatus.PRESENT)}
                        icon={<CheckCircle2 size={22} />}
                        label="حاضر"
                        color="green"
                      />
                      <AttendanceBtn 
                        active={currentStatus === AttendanceStatus.LATE}
                        onClick={() => toggleStatus(student.id, AttendanceStatus.LATE)}
                        icon={<Clock size={22} />}
                        label="متأخر"
                        color="yellow"
                      />
                      <AttendanceBtn 
                        active={currentStatus === AttendanceStatus.ABSENT}
                        onClick={() => toggleStatus(student.id, AttendanceStatus.ABSENT)}
                        icon={<XCircle size={22} />}
                        label="غائب"
                        color="red"
                      />
                    </div>
                  </td>
                </tr>
              );
            })}
            {students.length === 0 && (
              <tr>
                <td colSpan={2} className="p-20 text-center text-emerald-600 font-amiri text-xl">
                  لا يوجد طلبة مسجلون في النظام
                </td>
              </tr>
            )}
          </tbody>
        </table>
      </div>
    </div>
  );
};

const StatSummary = ({ label, count, color, bg }: any) => (
  <div className={`${bg} p-6 rounded-2xl border border-emerald-800/50 text-center backdrop-blur-sm transition-transform hover:scale-105`}>
    <p className="text-emerald-500 text-xs mb-1 font-bold">{label}</p>
    <p className={`text-3xl font-bold ${color}`}>{count}</p>
  </div>
);

const AttendanceBtn = ({ active, onClick, icon, label, color }: any) => {
  const colors = {
    green: active ? 'bg-green-500 text-emerald-950 border-green-400 shadow-[0_0_15px_rgba(34,197,94,0.4)]' : 'bg-emerald-950/40 text-green-500/50 border-emerald-800',
    yellow: active ? 'bg-yellow-500 text-emerald-950 border-yellow-400 shadow-[0_0_15px_rgba(234,179,8,0.4)]' : 'bg-emerald-950/40 text-yellow-500/50 border-emerald-800',
    red: active ? 'bg-red-500 text-white border-red-400 shadow-[0_0_15px_rgba(239,68,68,0.4)]' : 'bg-emerald-950/40 text-red-500/50 border-emerald-800'
  };

  return (
    <button 
      onClick={onClick}
      className={`flex flex-col items-center gap-1 p-2 rounded-xl border transition-all duration-300 w-16 sm:w-20 ${colors[color as keyof typeof colors]}`}
    >
      {icon}
      <span className="text-[10px] font-bold">{label}</span>
    </button>
  );
};

export default AttendanceView;
