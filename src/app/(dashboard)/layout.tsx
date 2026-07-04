'use client';

import { useAuthStore } from '@/stores/auth.store';
import Link from 'next/link';
import { useRouter, usePathname } from 'next/navigation';
import { LayoutDashboard, FileText, Landmark, ShieldCheck, LogOut, Loader2, Menu, CheckSquare, Users, FlaskConical, BookOpen, BarChart3, UserCog, Settings, Search } from 'lucide-react';
import { useState, useEffect } from 'react';
import { toast } from 'sonner';

import NotificationBell from '@/components/notifications/NotificationBell';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Separator } from '@/components/ui/separator';

export default function DashboardLayout({ children }: { children: React.ReactNode }) {
  const router = useRouter();
  const pathname = usePathname();
  const { user, accessToken, clearAuth } = useAuthStore();
  const [mounted, setMounted] = useState(false);
  const [searchVal, setSearchVal] = useState('');

  useEffect(() => {
    setMounted(true);
  }, []);

  // Auth guard: redirect to login if no token is set
  useEffect(() => {
    if (mounted && !accessToken) {
      router.push('/login');
    }
  }, [mounted, accessToken, router]);

  if (!mounted || !accessToken || !user) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-background">
        <Loader2 className="animate-spin text-muted-foreground" size={32} />
      </div>
    );
  }

  const handleLogout = () => {
    clearAuth();
    localStorage.removeItem('accessToken');
    toast.success('Logged out successfully.');
    router.push('/login');
  };

  const handleSearchSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (searchVal.trim()) {
      router.push(`/search?q=${encodeURIComponent(searchVal.trim())}`);
    }
  };

  const navItems = [
    { name: 'Dashboard',     href: '/dashboard',   icon: LayoutDashboard, roles: ['STUDENT', 'FACULTY', 'DEPT_HEAD', 'OFFICE_STAFF', 'ADMIN'] },
    { name: 'My Requests',  href: '/requests',    icon: FileText,        roles: ['STUDENT'] },
    { name: 'Task Board',   href: '/tasks',        icon: CheckSquare,     roles: ['FACULTY', 'DEPT_HEAD', 'OFFICE_STAFF', 'ADMIN'] },
    { name: 'Committees',   href: '/committees',   icon: Users,           roles: ['FACULTY', 'DEPT_HEAD', 'OFFICE_STAFF', 'ADMIN'] },
    { name: 'Research',     href: '/research',     icon: FlaskConical,    roles: ['FACULTY', 'DEPT_HEAD', 'ADMIN'] },
    { name: 'Supervision',  href: '/supervision',  icon: BookOpen,        roles: ['FACULTY', 'DEPT_HEAD', 'ADMIN'] },
    { name: 'Dept Board',   href: '/dept',         icon: ShieldCheck,     roles: ['DEPT_HEAD', 'ADMIN'] },
    { name: 'Office Portal',href: '/office',       icon: Landmark,        roles: ['OFFICE_STAFF', 'ADMIN'] },
    { name: 'Admin Users',  href: '/admin/users',  icon: UserCog,         roles: ['ADMIN'] },
    { name: 'Request Types',href: '/admin/request-types', icon: Settings,  roles: ['ADMIN'] },
    { name: 'Analytics',    href: '/admin/analytics', icon: BarChart3,     roles: ['ADMIN'] },
  ];

  const allowedNavs = navItems.filter((item) => item.roles.includes(user.role));

  return (
    <div className="flex h-screen bg-muted/20">
      {/* Sidebar */}
      <aside className="hidden md:flex flex-col w-64 border-r bg-background">
        <div className="h-16 flex items-center px-6 border-b">
          <Link href="/dashboard" className="font-bold text-lg tracking-tight text-primary">
            FTSRMS Dashboard
          </Link>
        </div>
        <nav className="flex-1 p-4 space-y-1.5">
          {allowedNavs.map((item) => {
            const Icon = item.icon;
            const isActive = pathname === item.href;
            return (
              <Link
                key={item.name}
                href={item.href}
                className={`flex items-center px-4 py-2.5 rounded-md text-sm font-medium transition-colors ${
                  isActive
                    ? 'bg-primary text-primary-foreground'
                    : 'text-muted-foreground hover:bg-muted hover:text-foreground'
                }`}
              >
                <Icon size={16} className="mr-3" />
                {item.name}
              </Link>
            );
          })}
        </nav>
        <div className="p-4 border-t">
          <Button variant="ghost" onClick={handleLogout} className="w-full justify-start text-destructive hover:bg-destructive/10 hover:text-destructive">
            <LogOut size={16} className="mr-3" />
            Sign Out
          </Button>
        </div>
      </aside>

      {/* Main Content Pane */}
      <div className="flex-1 flex flex-col overflow-hidden">
        {/* Top Header */}
        <header className="h-16 border-b bg-background flex items-center justify-between px-6">
          <div className="flex items-center space-x-4">
            <Button variant="ghost" size="icon" className="md:hidden">
              <Menu size={20} />
            </Button>
            <span className="text-sm text-muted-foreground hidden md:inline">
              Role: <Badge variant="secondary" className="ml-1 capitalize">{user.role.replace(/_/g, ' ').toLowerCase()}</Badge>
            </span>
          </div>

          <form onSubmit={handleSearchSubmit} className="hidden sm:flex items-center relative w-64 max-w-sm">
            <Search size={14} className="absolute left-3 text-muted-foreground" />
            <input
              type="search"
              placeholder="Search requests..."
              value={searchVal}
              onChange={(e) => setSearchVal(e.target.value)}
              className="flex h-8.5 w-full rounded-full border border-input bg-muted/30 px-8 py-1 text-xs shadow-inner transition-colors outline-none focus:border-ring focus:bg-background focus:ring-1 focus:ring-ring"
            />
          </form>

          <div className="flex items-center space-x-4">
            <NotificationBell />
            <Separator orientation="vertical" className="h-6" />
            <span className="text-sm font-medium">
              {user.first_name} {user.last_name}
            </span>
          </div>
        </header>

        {/* Child Router Content */}
        <main className="flex-1 overflow-y-auto bg-muted/10">
          {children}
        </main>
      </div>
    </div>
  );
}
