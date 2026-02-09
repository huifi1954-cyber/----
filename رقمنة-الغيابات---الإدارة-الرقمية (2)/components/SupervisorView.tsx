
import React, { useState, useEffect, useMemo } from 'react';
import { AbsenceRecord } from '../types.ts';
import { exportToExcel } from '../services/excelService.ts';
import { getAttendanceInsights } from '../services/geminiService.ts';
import { 
  Download, 
  Search, 
  Sparkles, 
  Loader2, 
  FileText, 
  X,
  Trash2,
  Bell,
  AlertTriangle,
  Lightbulb,
  ArrowUpRight,
  TrendingUp,
  UserCheck
} from 'lucide-react';
import { format } from 'date-fns';

interface SupervisorViewProps {
  records: AbsenceRecord[];
  onDeleteRecord: (id: string) => void;
  onClearAll: () => void;
}

const SupervisorView: React.FC<SupervisorViewProps> = ({ records, onDeleteRecord, onClearAll }) => {
  const [searchTerm, setSearchTerm] = useState('');
  const [insights, setInsights] = useState<string[]>([]);
  const [isAnalyzing, setIsAnalyzing] = useState(false);
  const [lastCount, setLastCount] = useState(records.length);
  const [showToast, setShowToast] = useState(false);

  // Statistics
  const studentStats = useMemo(() => {
    const stats: Record<string, number> = {};
    records.forEach(r => {
      if (r.reason === 'absent') stats[r.studentName] = (stats[r.studentName] || 0) + 1;
    });
    return stats;
  }, [records]);

  const totalAbsences = records.filter(r => r.reason === 'absent').length;
  const totalLate = records.filter(r => r.reason === 'late').length;

  const getSeverity = (name: string) => {
    const count = studentStats[name] || 0;
    if (count >= 30) return { label: 'فصل (30+)', color: 'text-purple-700', bg: 'bg-purple-50', dot: 'bg-purple-600' };
    if (count >= 15) return { label: 'إنذار 2 (15+)', color: 'text-red-700', bg: 'bg-red-50', dot: 'bg-red-600' };
    if (count >= 7) return { label: 'إنذار 1 (7+)', color: 'text-orange-700', bg: 'bg-orange-50', dot: 'bg-orange-600' };
    if (count >= 3) return { label: 'تنبيه (3+)', color: 'text-amber-700', bg: 'bg-amber-50', dot: 'bg-amber-600' };
    return null;
  };

  const handleAnalyze = async () => {
    if (records.length === 0) return;
    setIsAnalyzing(true);
    const result = await getAttendanceInsights(records);
    setInsights(result.insights || []);
    setIsAnalyzing(false);
  };

  useEffect(() => {
    if (records.length > lastCount && lastCount !== 0) {
      setShowToast(true);
      const t = setTimeout(() => setShowToast(false), 6000);
      setLastCount(records.length);
      return () => clearTimeout(t);
    }
    setLastCount(records.length);
  }, [records.length]);

  const filtered = records.filter(r => 
    r.studentName.includes(searchTerm) || r.teacherName.includes(searchTerm)
  );

  const exportExcel = () => {
    const data = filtered.map(r => ({
      'التاريخ': format(new Date(r.date), 'yyyy-MM-dd HH:mm'),
      'التلميذ': r.studentName,
      'الأستاذ': r.teacherName,
      'الحالة': r.reason === 'absent' ? 'غائب' : 'متأخر',
      'تكرار الغياب': studentStats[r.studentName] || 1,
      'ملاحظة': r.messageToSupervisor || '-'
    }));
    exportToExcel(data, `تقرير_الغيابات_${format(new Date(), 'yyyy-MM-dd')}.xlsx`);
  };

  return (
    <div className="max-w-7xl mx-auto space-y-8 animate-in fade-in" dir="rtl">
      
      {/* Header Stats */}
      <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
        <div className="bg-white p-6 rounded-[2rem] border border-slate-100 shadow-lg shadow-slate-100/50 flex flex-col justify-between">
          <div className="flex justify-between items-start">
            <span className="text-[10px] font-black text-slate-400 uppercase tracking-widest">إجمالي الغيابات</span>
            <TrendingUp className="w-5 h-5 text-red-500" />
          </div>
          <div className="mt-4">
            <h4 className="text-4xl font-black text-slate-800">{totalAbsences}</h4>
            <p className="text-xs font-bold text-red-500 mt-1">يوم غياب مسجل</p>
          </div>
        </div>
        <div className="bg-white p-6 rounded-[2rem] border border-slate-100 shadow-lg shadow-slate-100/50 flex flex-col justify-between">
          <div className="flex justify-between items-start">
            <span className="text-[10px] font-black text-slate-400 uppercase tracking-widest">إجمالي التأخرات</span>
            <ArrowUpRight className="w-5 h-5 text-amber-500" />
          </div>
          <div className="mt-4">
            <h4 className="text-4xl font-black text-slate-800">{totalLate}</h4>
            <p className="text-xs font-bold text-amber-500 mt-1">تلميذ متأخر</p>
          </div>
        </div>
        <div className="bg-white p-6 rounded-[2rem] border border-slate-100 shadow-lg shadow-slate-100/50 flex flex-col justify-between">
          <div className="flex justify-between items-start">
            <span className="text-[10px] font-black text-slate-400 uppercase tracking-widest">تلاميذ المتابعة</span>
            <UserCheck className="w-5 h-5 text-blue-500" />
          </div>
          <div className="mt-4">
            <h4 className="text-4xl font-black text-slate-800">{Object.keys(studentStats).length}</h4>
            <p className="text-xs font-bold text-blue-500 mt-1">تلميذ مختلف</p>
          </div>
        </div>
        <div className="md:col-span-1 flex flex-col gap-2">
          <button 
            onClick={handleAnalyze}
            disabled={isAnalyzing || records.length === 0}
            className="flex-1 bg-indigo-600 hover:bg-indigo-700 text-white rounded-[2rem] font-black flex items-center justify-center gap-3 transition-all shadow-xl shadow-indigo-100"
          >
            {isAnalyzing ? <Loader2 className="w-5 h-5 animate-spin" /> : <Sparkles className="w-5 h-5" />}
            تحليل ذكي
          </button>
        </div>
      </div>

      {showToast && (
        <div className="flex items-center justify-between p-4 bg-indigo-600 text-white rounded-2xl shadow-2xl animate-in slide-in-from-top-4">
          <div className="flex items-center gap-3">
            <Bell className="w-5 h-5 animate-bounce" />
            <p className="text-sm font-black">وصل تقرير جديد من أحد الأساتذة الآن!</p>
          </div>
          <button onClick={() => setShowToast(false)} className="p-1.5"><X className="w-4 h-4" /></button>
        </div>
      )}

      {insights.length > 0 && (
        <div className="bg-gradient-to-br from-indigo-600 to-blue-700 p-8 rounded-[2.5rem] text-white shadow-2xl relative overflow-hidden group">
          <Lightbulb className="absolute top-0 right-0 w-64 h-64 text-white opacity-5 transform translate-x-1/4 -translate-y-1/4" />
          <div className="relative z-10 space-y-6">
            <div className="flex items-center gap-3">
              <Sparkles className="w-6 h-6 text-indigo-200" />
              <h3 className="text-xl font-black">تحليلات Gemini AI المتقدمة</h3>
            </div>
            <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
              {insights.map((ins, i) => (
                <div key={i} className="bg-white/10 backdrop-blur-md p-6 rounded-3xl border border-white/10">
                  <p className="text-sm font-bold leading-relaxed">{ins}</p>
                </div>
              ))}
            </div>
          </div>
        </div>
      )}

      {/* Main Table Content */}
      <div className="bg-white rounded-[2.5rem] shadow-xl border border-slate-100 overflow-hidden">
        <div className="p-8 border-b border-slate-50 flex flex-col md:flex-row gap-6 justify-between items-center">
          <div className="relative w-full md:w-96">
            <Search className="absolute right-4 top-1/2 -translate-y-1/2 w-5 h-5 text-slate-300" />
            <input 
              type="text"
              placeholder="ابحث باسم التلميذ أو الأستاذ..."
              className="w-full pr-12 pl-4 py-4 bg-slate-50 border-2 border-slate-50 rounded-2xl focus:border-blue-500 outline-none font-bold"
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
            />
          </div>
          <div className="flex gap-3 w-full md:w-auto">
            <button onClick={exportExcel} className="flex-1 md:flex-none flex items-center justify-center gap-2 px-6 py-3 bg-blue-600 text-white rounded-2xl font-black hover:bg-blue-700 transition-all">
              <Download className="w-5 h-5" /> إكسل
            </button>
            <button onClick={onClearAll} className="p-3 text-red-500 hover:bg-red-50 rounded-2xl transition-all border border-red-50">
              <Trash2 className="w-6 h-6" />
            </button>
          </div>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full text-right">
            <thead>
              <tr className="bg-slate-50 text-[10px] font-black text-slate-400 uppercase tracking-widest">
                <th className="px-8 py-5">تلميذ / عقوبة</th>
                <th className="px-8 py-5 text-center">الغيابات</th>
                <th className="px-8 py-5">الأستاذ</th>
                <th className="px-8 py-5">الوقت</th>
                <th className="px-8 py-5 text-center">تفاصيل</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-50">
              {filtered.map(r => {
                const sev = getSeverity(r.studentName);
                return (
                  <tr key={r.id} className="hover:bg-slate-50/50 transition-colors group">
                    <td className="px-8 py-6">
                      <div className="flex flex-col gap-1">
                        <span className="font-black text-slate-800">{r.studentName}</span>
                        {sev && (
                          <span className={`inline-flex items-center gap-1.5 px-2 py-0.5 rounded-lg text-[9px] font-black uppercase ${sev.bg} ${sev.color}`}>
                            <div className={`w-1.5 h-1.5 rounded-full ${sev.dot}`} />
                            {sev.label}
                          </span>
                        )}
                      </div>
                    </td>
                    <td className="px-8 py-6 text-center">
                      <span className={`inline-block w-8 h-8 rounded-full flex items-center justify-center text-xs font-black ${studentStats[r.studentName] >= 3 ? 'bg-red-600 text-white shadow-lg shadow-red-100' : 'bg-slate-100 text-slate-600'}`}>
                        {studentStats[r.studentName] || 1}
                      </span>
                    </td>
                    <td className="px-8 py-6">
                      <span className="text-sm font-bold text-slate-500">{r.teacherName}</span>
                    </td>
                    <td className="px-8 py-6">
                      <span className="text-[11px] font-black text-slate-400 tabular-nums">{format(new Date(r.date), 'HH:mm | dd/MM')}</span>
                    </td>
                    <td className="px-8 py-6 flex items-center justify-center gap-4">
                      {r.messageToSupervisor && (
                        <div className="relative group/note">
                          <FileText className="w-5 h-5 text-blue-300 group-hover:text-blue-600 cursor-help transition-colors" />
                          <div className="absolute bottom-full left-1/2 -translate-x-1/2 mb-3 w-64 p-4 bg-slate-900 text-white text-[10px] rounded-2xl opacity-0 group-hover/note:opacity-100 pointer-events-none shadow-2xl transition-all transform translate-y-2 group-hover/note:translate-y-0 z-50">
                            <p className="font-bold mb-1 opacity-50 uppercase tracking-widest text-[8px]">رسالة الأستاذ:</p>
                            <p className="leading-relaxed">{r.messageToSupervisor}</p>
                          </div>
                        </div>
                      )}
                      <button onClick={() => onDeleteRecord(r.id)} className="p-1.5 text-slate-200 hover:text-red-500 transition-colors">
                        <Trash2 className="w-4 h-4" />
                      </button>
                    </td>
                  </tr>
                )
              })}
              {filtered.length === 0 && (
                <tr>
                  <td colSpan={5} className="py-24 text-center">
                    <p className="text-slate-300 font-black italic">لا توجد سجلات حالياً للربط.</p>
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
};

export default SupervisorView;
