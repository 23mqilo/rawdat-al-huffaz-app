
import React, { useState } from 'react';
import { 
  Download, 
  Upload, 
  Database, 
  Trash2, 
  Info, 
  ShieldCheck,
  Smartphone,
  Lock,
  Unlock,
  Key,
  X
} from 'lucide-react';
import { AppData } from '../types';

interface SettingsViewProps {
  data: AppData;
  updateData: (newData: Partial<AppData>) => void;
}

const SettingsView: React.FC<SettingsViewProps> = ({ data, updateData }) => {
  const [isPinModalOpen, setIsPinModalOpen] = useState(false);
  const [newPin, setNewPin] = useState('');

  const exportData = () => {
    const dataStr = JSON.stringify(data);
    const dataUri = 'data:application/json;charset=utf-8,' + encodeURIComponent(dataStr);
    const exportFileDefaultName = `rawdat_huffaz_backup_${new Date().toISOString().split('T')[0]}.json`;

    const linkElement = document.createElement('a');
    linkElement.setAttribute('href', dataUri);
    linkElement.setAttribute('download', exportFileDefaultName);
    linkElement.click();
  };

  const importData = (event: React.ChangeEvent<HTMLInputElement>) => {
    const fileReader = new FileReader();
    fileReader.onload = (e) => {
      const result = e.target?.result;
      if (typeof result === 'string') {
        try {
          const parsedData = JSON.parse(result);
          if (parsedData.students && Array.isArray(parsedData.students)) {
            updateData(parsedData);
            alert('تم استيراد البيانات بنجاح');
          }
        } catch (error) {
          alert('خطأ في ملف النسخ الاحتياطي');
        }
      }
    };
    if (event.target.files?.[0]) {
      fileReader.readAsText(event.target.files[0]);
    }
  };

  const handleSetPin = () => {
    if (newPin.length === 4) {
      updateData({ securityPin: newPin });
      setNewPin('');
      setIsPinModalOpen(false);
      alert('تم تفعيل رمز الأمان بنجاح');
    } else {
      alert('يجب أن يتكون الرمز من 4 أرقام');
    }
  };

  const handleClearPin = () => {
    if (confirm('هل تريد إلغاء رمز الأمان؟ سيتمكن أي شخص من فتح التطبيق.')) {
      updateData({ securityPin: undefined });
      alert('تم إلغاء رمز الأمان');
    }
  };

  const clearAllData = () => {
    if (confirm('هل أنت متأكد من مسح جميع البيانات؟ لا يمكن التراجع عن هذا الإجراء.')) {
      localStorage.removeItem('rawdat_al_huffaz_data');
      window.location.reload();
    }
  };

  return (
    <div className="max-w-3xl mx-auto space-y-8 animate-in fade-in duration-500 pb-10">
      <h2 className="text-4xl font-amiri font-bold text-gold">الإعدادات</h2>

      <div className="space-y-6">
        {/* Security Section */}
        <section className="bg-emerald-900/40 rounded-[2.5rem] p-8 border border-gold/10">
          <h3 className="text-xl font-bold mb-6 flex items-center gap-3 text-gold">
            <Lock size={24} />
            أمان وخصوصية الدفتر
          </h3>
          
          <div className="space-y-4">
            <div className="flex items-center justify-between bg-emerald-950/40 p-5 rounded-2xl border border-emerald-800">
               <div className="flex items-center gap-4">
                  <div className={`p-3 rounded-xl ${data.securityPin ? 'bg-green-500/10 text-green-400' : 'bg-red-500/10 text-red-400'}`}>
                    {data.securityPin ? <Unlock size={20} /> : <Lock size={20} />}
                  </div>
                  <div>
                    <p className="font-bold text-white">رمز حماية التطبيق (PIN)</p>
                    <p className="text-xs text-emerald-500">{data.securityPin ? 'الرمز مفعل حالياً ويحمي بياناتك' : 'البيانات غير محمية برمز دخول'}</p>
                  </div>
               </div>
               {data.securityPin ? (
                 <button onClick={handleClearPin} className="text-red-400 font-bold text-xs hover:underline">إلغاء القفل</button>
               ) : (
                 <button onClick={() => setIsPinModalOpen(true)} className="bg-gold text-emerald-950 px-4 py-2 rounded-xl text-xs font-black shadow-lg">تفعيل القفل</button>
               )}
            </div>
          </div>
        </section>

        {/* Data Management Section */}
        <section className="bg-emerald-900/40 rounded-[2.5rem] p-8 border border-emerald-800">
          <h3 className="text-xl font-bold mb-6 flex items-center gap-3 text-emerald-500">
            <Database size={24} />
            إدارة النسخ الاحتياطي
          </h3>
          
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <button 
              onClick={exportData}
              className="flex items-center justify-center gap-3 bg-emerald-800/50 hover:bg-emerald-800 p-6 rounded-2xl border border-emerald-700 transition-all text-right group shadow-xl"
            >
              <Download className="text-gold group-hover:scale-110 transition-transform" />
              <div>
                <p className="font-bold">تصدير نسخة احتياطية</p>
                <p className="text-[10px] text-emerald-400">حفظ جميع سجلات الطلاب (JSON)</p>
              </div>
            </button>

            <label className="flex items-center justify-center gap-3 bg-emerald-800/50 hover:bg-emerald-800 p-6 rounded-2xl border border-emerald-700 transition-all cursor-pointer group text-right shadow-xl">
              <Upload className="text-gold group-hover:scale-110 transition-transform" />
              <div>
                <p className="font-bold">استيراد نسخة احتياطية</p>
                <p className="text-[10px] text-emerald-400">استرجاع بياناتك من ملف سابق</p>
              </div>
              <input type="file" accept=".json" onChange={importData} className="hidden" />
            </label>
          </div>

          <div className="mt-8 pt-8 border-t border-emerald-800">
            <button 
              onClick={clearAllData}
              className="flex items-center gap-2 text-red-400 hover:text-red-300 transition-colors text-sm font-bold"
            >
              <Trash2 size={16} />
              مسح كافة البيانات وإعادة ضبط التطبيق
            </button>
          </div>
        </section>

        {/* About Section */}
        <section className="bg-emerald-900/40 rounded-[2.5rem] p-8 border border-emerald-800">
          <h3 className="text-xl font-bold mb-6 flex items-center gap-3 text-emerald-500">
            <Info size={24} />
            عن روضة الحفاظ
          </h3>
          
          <div className="space-y-6 text-emerald-300 text-sm leading-relaxed">
            <div className="flex items-start gap-3">
              <ShieldCheck className="text-gold flex-shrink-0 mt-1" size={20} />
              <p>تطبيق محلي بالكامل: بياناتك محفوظة فقط على ذاكرة جهازك الداخلية ولا يتم رفعها لأي خادم أو مشاركتها عبر الإنترنت.</p>
            </div>
            <div className="flex items-start gap-3">
              <Smartphone className="text-gold flex-shrink-0 mt-1" size={20} />
              <p>يعمل في جميع الظروف: صُمم التطبيق ليعمل 100% بدون اتصال بالشبكة، مما يجعله مثالياً للاستخدام داخل المساجد والحلقات.</p>
            </div>
            <div className="bg-emerald-950/60 p-5 rounded-2xl text-center border border-gold/10">
               <p className="text-gold font-bold mb-1 italic">« خَيْرُكُمْ مَنْ تَعَلَّمَ الْقُرْآنَ وَعَلَّمَهُ »</p>
               <p className="text-[10px] opacity-60">الإصدار المستقر 1.1.0 • خدمة لكتاب الله</p>
            </div>
          </div>
        </section>
      </div>

      {/* PIN Set Modal */}
      {isPinModalOpen && (
        <div className="fixed inset-0 z-[200] flex items-center justify-center p-4 bg-black/90 backdrop-blur-md">
           <div className="bg-[#0F3D2E] border-2 border-gold rounded-[3rem] p-10 w-full max-w-sm shadow-2xl animate-in zoom-in-95 duration-300 relative">
              <div className="islamic-pattern absolute inset-0 opacity-10 pointer-events-none"></div>
              <div className="relative z-10 space-y-6">
                 <div className="flex justify-between items-center">
                    <h3 className="text-2xl font-amiri font-bold text-gold">إعداد رمز PIN</h3>
                    <button onClick={() => setIsPinModalOpen(false)} className="text-emerald-500 hover:text-white"><X size={24}/></button>
                 </div>
                 
                 <p className="text-xs text-emerald-400 text-center">أدخل 4 أرقام لحماية دفترك الرقمي</p>
                 
                 <div className="flex justify-center gap-3">
                    {[0, 1, 2, 3].map(i => (
                      <div key={i} className={`w-3 h-3 rounded-full border border-gold ${newPin.length > i ? 'bg-gold' : 'bg-transparent'}`}></div>
                    ))}
                 </div>

                 <div className="grid grid-cols-3 gap-3">
                    {[1, 2, 3, 4, 5, 6, 7, 8, 9].map(num => (
                      <button 
                        key={num} 
                        onClick={() => newPin.length < 4 && setNewPin(p => p + num)}
                        className="h-14 bg-emerald-800/40 rounded-xl font-bold hover:bg-gold hover:text-emerald-950 transition-all"
                      >
                        {num}
                      </button>
                    ))}
                    <button onClick={() => setNewPin('')} className="h-14 bg-red-900/20 text-red-400 rounded-xl text-xs font-bold">مسح</button>
                    <button onClick={() => newPin.length < 4 && setNewPin(p => p + '0')} className="h-14 bg-emerald-800/40 rounded-xl font-bold">0</button>
                    <button onClick={handleSetPin} className="h-14 bg-gold text-emerald-950 rounded-xl font-black flex items-center justify-center"><Key size={18}/></button>
                 </div>
              </div>
           </div>
        </div>
      )}
    </div>
  );
};

export default SettingsView;
