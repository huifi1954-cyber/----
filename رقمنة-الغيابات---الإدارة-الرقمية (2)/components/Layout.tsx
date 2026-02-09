
import React, { useState } from 'react';
import { UserRole } from '../types.ts';
import { 
  LogOut, 
  ClipboardCheck, 
  Wifi, 
  WifiOff, 
  Share2, 
  QrCode, 
  Copy, 
  GraduationCap, 
  ShieldCheck,
  ChevronLeft
} from 'lucide-react';

interface LayoutProps {
  children: React.ReactNode;
  role: UserRole;
  onRoleChange: (role: UserRole) => void;
  userName?: string;
  onLogout: () => void;
}

const Layout: React.FC<LayoutProps> = ({ children, role, userName, onLogout }) => {
  const [isOnline, setIsOnline] = React.useState(navigator.onLine);
  const [showShareModal, setShowShareModal] = useState(false);
  const [sidebarOpen, setSidebarOpen] = useState(false);
  
  const userStr = localStorage.getItem('edu_current_user');
  const schoolCode = userStr ? JSON.parse(userStr).schoolCode : 'EDU-ROOM';

  React.useEffect(() => {
    const handleStatusChange = () => setIsOnline(navigator.onLine);
    window.addEventListener('online', handleStatusChange);
    window.addEventListener('offline', handleStatusChange);
    return () => {
      window.removeEventListener('online', handleStatusChange);
      window.removeEventListener('offline', handleStatusChange);
    };
  }, []);

  const currentUrl = window.location.href;
  const qrCodeUrl = `https://api.qrserver.com/v1/create-qr-code/?size=200x200&data=${encodeURIComponent(currentUrl)}`;

  const handleShare = async () => {
    if (navigator.share) {
      try {
        await navigator.share({
          title: 'رقمنة الغيابات - نظام الربط',
          text: `انضم لمدرستنا برمز: ${schoolCode}`,
          url: currentUrl,
        });
      } catch (err) { setShowShareModal(true); }
    } else { setShowShareModal(true); }
  };

  return (
    <div className="h-screen flex flex-col md:flex-row bg-slate-50 overflow-hidden" dir="rtl">
      {/* Mobile Header */}
      <header className="md:hidden bg-white border-b border-slate-100 p-4 flex items-center justify-between z-40">
        <div className="flex items-center gap-2">
           <div className="w-10 h-10 bg-blue-600 rounded-xl flex items-center justify-center text-white shadow-lg">
             <ClipboardCheck className="w-6 h-6" />
           </div>
           <span className="font-black text-slate-800">رقمنة الغيابات</span>
        </div>
        <button onClick={() => setSidebarOpen(!sidebarOpen)} className="p-2 bg-slate-50 rounded-xl">
           <ChevronLeft className={`w-6 h-6 transition-transform ${sidebarOpen ? 'rotate-[-90deg]' : 'rotate-90'}`} />
        </button>
      </header>

      {/* Sidebar */}
      <aside className={`fixed md:relative inset-y-0 right-0 w-72 bg-white border-l border-slate-100 flex flex-col z-50 transition-transform md:translate-x-0 ${sidebarOpen ? 'translate-x-0' : 'translate-x-full shadow-none'}`}>
        <div className="p-8 border-b border-slate-50">
           <div className="flex items-center gap-3 mb-1">
             <div className="w-12 h-12 bg-blue-600 rounded-2xl flex items-center justify-center text-white shadow-xl shadow-blue-100">
               <ClipboardCheck className="w-7 h-7" />
             </div>
             <div>
               <h1 className="text-xl font-black text-slate-800">رقمنة</h1>
               <p className="text-[10px] font-black text-slate-400 uppercase tracking-widest">الإدارة الرقمية v2.5</p>
             </div>
           </div>
        </div>

        <nav className="flex-1 p-6 space-y-8 overflow-y-auto">
          <div className="space-y-4">
            <p className="text-[10px] font-black text-slate-300 uppercase tracking-widest px-2">نوع الحساب</p>
            <div className="flex items-center gap-3 p-4 bg-blue-50 text-blue-700 rounded-2xl font-black">
              {role === UserRole.TEACHER ? <GraduationCap className="w-6 h-6" /> : <ShieldCheck className="w-6 h-6" />}
              {role === UserRole.TEACHER ? 'بوابة الأساتذة' : 'لوحة المراقب العام'}
            </div>
          </div>

          <div className="space-y-4">
            <p className="text-[10px] font-black text-slate-300 uppercase tracking-widest px-2">مزامنة المؤسسة</p>
            <div className="p-5 bg-slate-50 rounded-3xl border border-slate-100 group">
               <p className="text-[9px] font-black text-slate-400 mb-2 uppercase">رمز الربط الموحد</p>
               <div className="flex items-center justify-between">
                 <span className="text-lg font-black text-blue-600 tracking-widest uppercase">{schoolCode}</span>
                 <button onClick={() => {navigator.clipboard.writeText(schoolCode); alert('تم نسخ الكود')}} className="p-2 hover:bg-white rounded-xl transition-all">
                   <Copy className="w-4 h-4 text-slate-400" />
                 </button>
               </div>
            </div>
          </div>

          <button onClick={handleShare} className="w-full flex items-center gap-3 p-4 text-slate-600 hover:bg-slate-50 rounded-2xl font-bold transition-all">
             <QrCode className="w-5 h-5 text-slate-400" />
             دعوة زميل للربط
          </button>
        </nav>

        <div className="p-6 border-t border-slate-50 space-y-4 bg-white">
          <div className="flex items-center gap-2 p-3 bg-slate-50 rounded-2xl border border-slate-100">
            <div className={`w-2.5 h-2.5 rounded-full ${isOnline ? 'bg-green-500 animate-pulse' : 'bg-red-500'}`} />
            <span className={`text-[10px] font-black uppercase ${isOnline ? 'text-green-700' : 'text-red-700'}`}>
              {isOnline ? 'متصل ومزامن لحظياً' : 'وضع الأوفلاين نشط'}
            </span>
          </div>
          
          <div className="flex items-center gap-3 p-3 bg-slate-50 rounded-2xl border border-slate-100">
            <div className="w-10 h-10 rounded-xl bg-blue-100 flex items-center justify-center text-blue-600 font-black border-2 border-white">
              {userName?.[0] || 'U'}
            </div>
            <div className="flex-1 overflow-hidden">
              <p className="text-xs font-black text-slate-800 truncate">{userName || 'مستخدم'}</p>
              <button onClick={onLogout} className="text-[9px] font-black text-red-500 uppercase hover:underline">تسجيل الخروج</button>
            </div>
          </div>
        </div>
      </aside>

      {/* Main Content Area */}
      <main className="flex-1 overflow-y-auto p-6 md:p-12 custom-scrollbar">
        {children}
      </main>

      {/* Share Modal */}
      {showShareModal && (
        <div className="fixed inset-0 bg-slate-900/70 backdrop-blur-md z-[100] flex items-center justify-center p-6">
          <div className="bg-white w-full max-w-sm rounded-[3rem] shadow-2xl p-10 text-center space-y-8 animate-in zoom-in">
            <h3 className="text-2xl font-black text-slate-800">ربط الأجهزة</h3>
            <img src={qrCodeUrl} alt="QR" className="w-56 h-56 mx-auto rounded-[2rem] border-8 border-slate-50 shadow-inner" />
            <div className="space-y-4">
               <p className="text-sm font-bold text-slate-500">امسح الكود لفتح التطبيق على هاتف آخر بنفس رمز الغرفة.</p>
               <div className="p-6 bg-blue-50 rounded-3xl border-2 border-blue-100">
                 <p className="text-[10px] font-black text-blue-400 uppercase mb-2 tracking-[0.2em]">رمز المؤسسة</p>
                 <p className="text-2xl font-black text-blue-600 tracking-[0.3em]">{schoolCode}</p>
               </div>
            </div>
            <button onClick={() => setShowShareModal(false)} className="w-full py-5 bg-slate-100 text-slate-600 font-black rounded-3xl active:scale-95 transition-all">إغلاق النافذة</button>
          </div>
        </div>
      )}

      {/* Mobile Overlay */}
      {sidebarOpen && <div onClick={() => setSidebarOpen(false)} className="fixed inset-0 bg-slate-900/20 backdrop-blur-[2px] z-40 md:hidden" />}
    </div>
  );
};

export default Layout;
