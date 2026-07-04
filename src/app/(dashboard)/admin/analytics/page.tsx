'use client';

import { useQuery } from '@tanstack/react-query';
import { Loader2, Activity, Users, AlertTriangle, FileStack } from 'lucide-react';

import { adminService } from '@/services/admin.service';
import { Card, CardHeader, CardTitle, CardContent } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';

const STATUS_COLORS: Record<string, string> = {
  SUBMITTED:          'bg-blue-500',
  UNDER_REVIEW:       'bg-amber-500',
  FORWARDED:          'bg-indigo-500',
  WAITING_FOR_STUDENT:'bg-red-400',
  APPROVED:           'bg-emerald-500',
  REJECTED:           'bg-rose-500',
  COMPLETED:          'bg-green-600',
  ARCHIVED:           'bg-zinc-400',
};

const PRIORITY_COLORS: Record<string, string> = {
  LOW:    'bg-zinc-400',
  NORMAL: 'bg-blue-500',
  HIGH:   'bg-orange-500',
  URGENT: 'bg-red-600',
};

function StatCard({ label, value, icon: Icon, className = '' }: {
  label: string; value: number | string; icon: any; className?: string;
}) {
  return (
    <Card className={`shadow-md ${className}`}>
      <CardContent className="p-6 flex items-center justify-between">
        <div>
          <p className="text-sm text-muted-foreground font-medium">{label}</p>
          <p className="text-3xl font-bold mt-1 tracking-tight">{value}</p>
        </div>
        <div className="p-3 rounded-full bg-muted/50">
          <Icon size={24} className="text-primary" />
        </div>
      </CardContent>
    </Card>
  );
}

function BarChart({ items, colorMap }: { items: Array<{ label: string; count: number }>; colorMap?: Record<string, string> }) {
  const max = Math.max(...items.map((i) => i.count), 1);
  return (
    <div className="space-y-3">
      {items.map(({ label, count }) => (
        <div key={label} className="space-y-1">
          <div className="flex justify-between text-xs">
            <span className="font-medium text-foreground capitalize">{label.replace(/_/g, ' ')}</span>
            <span className="text-muted-foreground">{count}</span>
          </div>
          <div className="w-full bg-muted rounded-full h-2.5">
            <div
              className={`h-2.5 rounded-full transition-all duration-500 ${colorMap?.[label] ?? 'bg-primary'}`}
              style={{ width: `${(count / max) * 100}%` }}
            />
          </div>
        </div>
      ))}
    </div>
  );
}

export default function AnalyticsPage() {
  const { data: analytics, isLoading } = useQuery({
    queryKey: ['admin-analytics'],
    queryFn: adminService.getAnalytics,
  });

  if (isLoading) {
    return (
      <div className="flex min-h-screen items-center justify-center">
        <Loader2 className="animate-spin text-muted-foreground" size={32} />
      </div>
    );
  }

  if (!analytics) return null;

  return (
    <div className="container mx-auto p-6 space-y-6 max-w-6xl">
      <div>
        <h1 className="text-3xl font-bold tracking-tight">Analytics Dashboard</h1>
        <p className="text-muted-foreground text-sm">System-wide request performance, SLA compliance, and user statistics.</p>
      </div>

      {/* Stat Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
        <StatCard label="Total Requests" value={analytics.totals.requests} icon={FileStack} />
        <StatCard label="Registered Users" value={analytics.totals.users} icon={Users} />
        <StatCard label="SLA Breaches" value={analytics.totals.sla_breached} icon={AlertTriangle} className="border-destructive/30" />
      </div>

      {/* Charts row */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        <Card className="shadow-md">
          <CardHeader>
            <CardTitle className="text-base font-semibold flex items-center gap-2">
              <Activity size={16} className="text-primary" /> Requests by Status
            </CardTitle>
          </CardHeader>
          <CardContent>
            <BarChart
              items={analytics.by_status.map((s) => ({ label: s.status, count: s.count }))}
              colorMap={STATUS_COLORS}
            />
          </CardContent>
        </Card>

        <Card className="shadow-md">
          <CardHeader>
            <CardTitle className="text-base font-semibold flex items-center gap-2">
              <Activity size={16} className="text-primary" /> Requests by Priority
            </CardTitle>
          </CardHeader>
          <CardContent>
            <BarChart
              items={analytics.by_priority.map((p) => ({ label: p.priority, count: p.count }))}
              colorMap={PRIORITY_COLORS}
            />
          </CardContent>
        </Card>

        <Card className="shadow-md">
          <CardHeader>
            <CardTitle className="text-base font-semibold flex items-center gap-2">
              <FileStack size={16} className="text-primary" /> Requests by Type
            </CardTitle>
          </CardHeader>
          <CardContent>
            <BarChart items={analytics.by_type.map((t) => ({ label: t.name, count: t.count }))} />
          </CardContent>
        </Card>

        <Card className="shadow-md">
          <CardHeader>
            <CardTitle className="text-base font-semibold flex items-center gap-2">
              <Users size={16} className="text-primary" /> Users by Role
            </CardTitle>
          </CardHeader>
          <CardContent>
            <BarChart items={analytics.by_role.map((r) => ({ label: r.role, count: r.count }))} />
          </CardContent>
        </Card>
      </div>
    </div>
  );
}
