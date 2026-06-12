import { NavLink, Outlet } from 'react-router-dom';
import { 
  ClipboardCheck, 
  FileCheck2, 
  BarChart3, 
  Settings, 
  Shield 
} from 'lucide-react';
import { cn } from '@/lib/utils';

const navItems = [
  { to: '/', label: '质检工作台', icon: ClipboardCheck },
  { to: '/review', label: '复核管理', icon: FileCheck2 },
  { to: '/statistics', label: '统计分析', icon: BarChart3 },
  { to: '/settings', label: '基础设置', icon: Settings },
];

export default function Layout() {
  return (
    <div className="flex h-screen bg-slate-50">
      <aside className="w-64 bg-slate-900 text-white flex flex-col">
        <div className="p-6 border-b border-slate-700">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 bg-gradient-to-br from-sky-400 to-blue-600 rounded-lg flex items-center justify-center shadow-lg">
              <Shield className="w-6 h-6 text-white" />
            </div>
            <div>
              <h1 className="font-bold text-lg">质检系统</h1>
              <p className="text-xs text-slate-400">保险条款客服质检</p>
            </div>
          </div>
        </div>
        
        <nav className="flex-1 p-4 space-y-1">
          {navItems.map((item) => (
            <NavLink
              key={item.to}
              to={item.to}
              end={item.to === '/'}
              className={({ isActive }) =>
                cn(
                  'flex items-center gap-3 px-4 py-3 rounded-lg text-sm font-medium transition-all duration-200',
                  isActive
                    ? 'bg-sky-600 text-white shadow-lg shadow-sky-900/30'
                    : 'text-slate-300 hover:bg-slate-800 hover:text-white'
                )
              }
            >
              <item.icon className="w-5 h-5" />
              {item.label}
            </NavLink>
          ))}
        </nav>
        
        <div className="p-4 border-t border-slate-700">
          <div className="flex items-center gap-3 px-2">
            <div className="w-9 h-9 rounded-full bg-gradient-to-br from-amber-400 to-orange-500 flex items-center justify-center text-sm font-bold">
              管
            </div>
            <div>
              <p className="text-sm font-medium">质检主管</p>
              <p className="text-xs text-slate-400">admin@insurance.com</p>
            </div>
          </div>
        </div>
      </aside>
      
      <main className="flex-1 overflow-auto">
        <div className="p-8">
          <Outlet />
        </div>
      </main>
    </div>
  );
}
