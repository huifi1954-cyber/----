
import React, { useState, useRef } from 'react';
import { AbsenceRecord, User } from '../types.ts';
import { generateProfessionalMessage } from '../services/geminiService.ts';
import { parseExcelForStudents } from '../services/excelService.ts';
import { 
  Send, 
  Sparkles, 
  CheckCircle2, 
  UserPlus, 
  X, 
  FileUp, 
  ListChecks, 
  Trash2, 
  Loader2, 
  Mic, 
  MicOff,
  History,
  AlertCircle
} from 'lucide-react';
import { format } from 'date-fns';

interface TeacherViewProps {
  currentUser: User;
  onRecordAbsences: (records: AbsenceRecord[]) => void;
}

interface SelectedStudent {
  name: string;
  status: 'absent' | 'late';
}

const TeacherView: React.FC<TeacherViewProps> = ({ currentUser, onRecordAbsences }) => {
  const [typedName, setTypedName] = useState('');
  const [selectedStudents, setSelectedStudents] = useState<SelectedStudent[]>([]);
  const [aiMessage, setAiMessage] = useState('');
  const [isGenerating, setIsGenerating] = useState(false);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [isListening, setIsListening] = useState(false);
  const [showSuccess, setShowSuccess] = useState(false);
  const fileInputRef = useRef<HTMLInputElement>(null);

  const startVoiceRecognition = () => {
    const SpeechRecognition = (window as any).SpeechRecognition || (window as any).webkitSpeechRecognition;
    if (!SpeechRecognition) {
      alert("متصفحك لا يدعم التعرف على الصوت.");
      return;
    }

    const recognition = new SpeechRecognition();
    recognition.lang = 'ar-SA';
    recognition.onstart = () => setIsListening(true);
    recognition.onend = () => setIsListening(false);
    recognition.onerror = () => setIsListening(false);

    recognition.onresult = (event: any) => {
      const transcript = event.results[0][0].transcript;
      setTypedName(transcript);
    };

    recognition.start();
  };

  const handleAddStudent = (e?: React.FormEvent) => {
    e?.preventDefault();
    const name = typedName.trim();
    if (!name) return;
    if (selectedStudents.some(s => s.name === name)) {
      setTypedName('');
      return;
    }
    setSelectedStudents([...selectedStudents, { name, status: 'absent' }]);
    setTypedName('');
  };

  const handleFileUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    try {
      const names = await parseExcelForStudents(file);
      const newStudents = names.map(name => ({ name, status: 'absent' as const }));
      setSelectedStudents(prev => [...prev, ...newStudents.filter(ns => !prev.some(ps => ps.name === ns.name))]);
    } catch (err) {
      alert("خطأ في قراءة ملف الإكسل.");
    }
  };

  const handleAiGenerate = async () => {
    const absentees = selectedStudents.filter(s => s.status === 'absent').map(s => s.name);
    if (absentees.length === 0) {
      alert("يرجى اختيار طلاب غائبين أولاً.");
      return;
    }
    setIsGenerating(true);
    const msg = await generateProfessionalMessage(currentUser.name, absentees, format(new Date(), 'yyyy-MM-dd HH:mm'));
    setAiMessage(msg || '');
    setIsGenerating(false);
  };

  const handleSubmit = async () => {
    if (selectedStudents.length === 0) return;
    setIsSubmitting(true);
    
    const records: AbsenceRecord[] = selectedStudents.map(s => ({
      id: `REC-${Date.now()}-${Math.random().toString(36).substr(2, 5)}`,
      date: new Date().toISOString(),
      teacherId: currentUser.id,
      teacherName: currentUser.name,
      studentId: `STU-${Math.random().toString(36).substr(2, 5)}`,
      studentName: s.name,
      reason: s.status,
      messageToSupervisor: aiMessage
    }));

    onRecordAbsences(records);
    
    setTimeout(() => {
      setIsSubmitting(false);
      setShowSuccess(true);
      setSelectedStudents([]);
      setAiMessage('');
      setTimeout(() => setShowSuccess(false), 3000);
    }, 800);
  };

  return (
    <div className="max-w-6xl mx-auto space-y-8 animate-in fade-in" dir="rtl">
      <header className="flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div>
          <h2 className="text-3xl font-black text-slate-800">وحدة تسجيل الغياب</h2>
          <p className="text-slate-500 font-bold">مرحباً أستاذ {currentUser.name}، سجل حضور تلاميذك الآن.</p>
        </div>
        <div className="flex gap-2">
           <input type="file" ref={fileInputRef} className="hidden" onChange={handleFileUpload} accept=".xlsx,.xls,.csv" />
           <button 
             onClick={() => fileInputRef.current?.click()}
             className="flex items-center gap-2 px-5 py-2.5 bg-white border border-slate-200 rounded-2xl text-slate-600 hover:border-blue-500 hover:text-blue-600 font-bold transition-all shadow-sm"
           >
             <FileUp className="w-5 h-5" />
             استيراد إكسل
           </button>
        </div>
      </header>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-8">
        {/* Entry Panel */}
        <div className="lg:col-span-7 space-y-6">
          <div className="bg-white p-8 rounded-[2rem] border border-slate-100 shadow-xl shadow-slate-200/50 space-y-6">
            <form onSubmit={handleAddStudent} className="relative">
              <div className="relative group">
                <input 
                  type="text"
                  value={typedName}
                  onChange={(e) => setTypedName(e.target.value)}
                  placeholder="ادخل اسم التلميذ هنا..."
                  className="w-full pr-14 pl-24 py-5 bg-slate-50 border-2 border-slate-100 rounded-3xl focus:border-blue-500 focus:bg-white outline-none transition-all font-black text-slate-700 text-lg placeholder:text-slate-300"
                />
                <UserPlus className="absolute right-5 top-1/2 -translate-y-1/2 w-6 h-6 text-slate-400 group-focus-within:text-blue-500 transition-colors" />
                <div className="absolute left-3 top-1/2 -translate-y-1/2 flex items-center gap-1">
                  <button 
                    type="button"
                    onClick={startVoiceRecognition}
                    className={`p-3 rounded-2xl transition-all ${isListening ? 'bg-red-500 text-white animate-pulse' : 'bg-slate-200 text-slate-500 hover:bg-slate-300'}`}
                  >
                    {isListening ? <MicOff className="w-5 h-5" /> : <Mic className="w-5 h-5" />}
                  </button>
                  <button 
                    type="submit"
                    className="px-6 py-3 bg-blue-600 text-white rounded-2xl font-black hover:bg-blue-700 active:scale-95 transition-all"
                  >
                    إضافة
                  </button>
                </div>
              </div>
            </form>

            <div className="space-y-4">
              <div className="flex items-center justify-between">
                <h3 className="text-sm font-black text-slate-400 uppercase tracking-widest flex items-center gap-2">
                  <ListChecks className="w-5 h-5" />
                  قائمة المراجعة ({selectedStudents.length})
                </h3>
                {selectedStudents.length > 0 && (
                  <button onClick={() => setSelectedStudents([])} className="text-xs font-black text-red-500 hover:underline flex items-center gap-1">
                    <Trash2 className="w-4 h-4" /> مسح القائمة
                  </button>
                )}
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 max-h-[450px] overflow-y-auto p-2 custom-scrollbar">
                {selectedStudents.length === 0 ? (
                  <div className="col-span-full py-20 text-center bg-slate-50 rounded-[2rem] border-4 border-dashed border-slate-100">
                    <History className="w-12 h-12 text-slate-200 mx-auto mb-4" />
                    <p className="text-slate-400 font-bold">لا توجد أسماء محددة حالياً.</p>
                  </div>
                ) : (
                  selectedStudents.map((s, idx) => (
                    <div key={idx} className="group flex items-center justify-between p-4 bg-white border-2 border-slate-50 rounded-2xl hover:border-blue-100 hover:shadow-lg transition-all animate-in slide-in-from-right-2">
                      <div className="flex items-center gap-3">
                        <div className="w-10 h-10 rounded-xl bg-blue-50 flex items-center justify-center text-blue-600 font-black">
                          {s.name[0]}
                        </div>
                        <span className="font-bold text-slate-700 truncate max-w-[120px]">{s.name}</span>
                      </div>
                      <div className="flex items-center gap-2">
                        <button 
                          onClick={() => {
                            const newStatus = s.status === 'absent' ? 'late' : 'absent';
                            setSelectedStudents(selectedStudents.map(st => st.name === s.name ? {...st, status: newStatus} : st));
                          }}
                          className={`px-3 py-1.5 rounded-xl text-[10px] font-black uppercase border ${s.status === 'absent' ? 'bg-red-50 text-red-600 border-red-100' : 'bg-amber-50 text-amber-600 border-amber-100'}`}
                        >
                          {s.status === 'absent' ? 'غائب' : 'متأخر'}
                        </button>
                        <button onClick={() => setSelectedStudents(selectedStudents.filter(st => st.name !== s.name))} className="p-2 text-slate-300 hover:text-red-500 rounded-xl hover:bg-red-50 transition-all">
                          <X className="w-4 h-4" />
                        </button>
                      </div>
                    </div>
                  ))
                )}
              </div>
            </div>
          </div>
        </div>

        {/* AI & Submit Panel */}
        <div className="lg:col-span-5 space-y-6">
          <div className="bg-white rounded-[2.5rem] shadow-2xl border border-slate-100 p-8 space-y-6 relative overflow-hidden">
            <div className="absolute top-0 right-0 w-32 h-32 bg-indigo-50 rounded-full -mr-16 -mt-16 opacity-50" />
            
            <div className="relative z-10 space-y-6">
              <div className="flex items-center justify-between">
                <h3 className="text-xl font-black text-slate-800">تقرير المراقب</h3>
                <button 
                  onClick={handleAiGenerate}
                  disabled={isGenerating || selectedStudents.length === 0}
                  className="flex items-center gap-2 px-4 py-2 bg-indigo-600 text-white rounded-2xl text-xs font-black hover:bg-indigo-700 disabled:opacity-30 transition-all shadow-lg shadow-indigo-200"
                >
                  <Sparkles className="w-4 h-4" />
                  {isGenerating ? 'جاري الصياغة...' : 'مسودة ذكية'}
                </button>
              </div>

              <div className="space-y-4">
                <textarea 
                  value={aiMessage}
                  onChange={(e) => setAiMessage(e.target.value)}
                  placeholder="اكتب ملاحظة للمراقب أو استخدم الذكاء الاصطناعي..."
                  className="w-full h-48 p-5 bg-slate-50 border-2 border-slate-100 rounded-[2rem] focus:bg-white focus:border-indigo-500 outline-none transition-all font-medium text-slate-600 leading-relaxed resize-none"
                />

                <button 
                  onClick={handleSubmit}
                  disabled={isSubmitting || selectedStudents.length === 0}
                  className={`w-full py-5 rounded-[2rem] font-black text-lg flex items-center justify-center gap-3 shadow-2xl transition-all active:scale-[0.98] ${
                    selectedStudents.length === 0 
                    ? 'bg-slate-100 text-slate-300 cursor-not-allowed' 
                    : 'bg-gradient-to-r from-blue-600 to-indigo-600 text-white hover:shadow-blue-200'
                  }`}
                >
                  {isSubmitting ? <Loader2 className="w-6 h-6 animate-spin" /> : (
                    <>
                      <Send className="w-6 h-6" />
                      إرسال التقرير اللحظي
                    </>
                  )}
                </button>

                {showSuccess && (
                  <div className="flex items-center gap-3 p-5 bg-green-50 text-green-700 rounded-3xl border border-green-200 animate-in zoom-in">
                    <CheckCircle2 className="w-6 h-6" />
                    <span className="font-black">تم إرسال الغيابات للمراقب بنجاح!</span>
                  </div>
                )}
              </div>

              <div className="p-5 bg-blue-50/50 rounded-3xl border border-blue-100 flex gap-4">
                <AlertCircle className="w-6 h-6 text-blue-500 shrink-0" />
                <p className="text-xs font-bold text-blue-700 leading-relaxed">
                  هذا التقرير يصل فوراً للمراقب العام عبر المزامنة الحية. تأكد من صحة الأسماء قبل الإرسال.
                </p>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default TeacherView;
