'use client';

import { useState } from 'react';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { toast } from 'sonner';
import { Loader2, Search, ShieldAlert, UserCog, Trash2 } from 'lucide-react';
import { format } from 'date-fns';

import { adminService, type AdminUser } from '@/services/admin.service';
import { Card, CardHeader, CardTitle, CardDescription, CardContent } from '@/components/ui/card';
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Badge } from '@/components/ui/badge';

const ROLE_COLORS: Record<string, string> = {
  ADMIN:       'bg-purple-100 text-purple-800 dark:bg-purple-900/30 dark:text-purple-300',
  DEPT_HEAD:   'bg-indigo-100 text-indigo-800 dark:bg-indigo-900/30 dark:text-indigo-300',
  FACULTY:     'bg-blue-100 text-blue-800 dark:bg-blue-900/30 dark:text-blue-300',
  OFFICE_STAFF:'bg-amber-100 text-amber-800 dark:bg-amber-900/30 dark:text-amber-300',
  STUDENT:     'bg-emerald-100 text-emerald-800 dark:bg-emerald-900/30 dark:text-emerald-300',
};

const STATUS_COLORS: Record<string, string> = {
  ACTIVE:    'bg-green-100 text-green-800',
  INACTIVE:  'bg-zinc-100 text-zinc-800',
  SUSPENDED: 'bg-red-100 text-red-800',
};

export default function AdminUsersPage() {
  const queryClient = useQueryClient();
  const [search, setSearch] = useState('');
  const [roleFilter, setRoleFilter] = useState('');
  const [editingUser, setEditingUser] = useState<AdminUser | null>(null);
  const [newRole, setNewRole] = useState('');
  const [newStatus, setNewStatus] = useState('');

  const { data, isLoading } = useQuery({
    queryKey: ['admin-users', search, roleFilter],
    queryFn: () => adminService.listUsers({ search: search || undefined, role: roleFilter || undefined }),
  });

  const { mutate: changeStatus, isPending: isChangingStatus } = useMutation({
    mutationFn: ({ id, status }: { id: string; status: string }) => adminService.updateUserStatus(id, status),
    onSuccess: () => {
      toast.success('User status updated');
      setEditingUser(null);
      queryClient.invalidateQueries({ queryKey: ['admin-users'] });
    },
    onError: (err: any) => toast.error(err.message || 'Failed to update status'),
  });

  const { mutate: changeRole } = useMutation({
    mutationFn: ({ id, role }: { id: string; role: string }) => adminService.updateUserRole(id, role),
    onSuccess: () => {
      toast.success('User role updated');
      setEditingUser(null);
      queryClient.invalidateQueries({ queryKey: ['admin-users'] });
    },
    onError: (err: any) => toast.error(err.message || 'Failed to update role'),
  });

  const { mutate: deleteUser } = useMutation({
    mutationFn: (id: string) => adminService.deleteUser(id),
    onSuccess: () => {
      toast.success('User deactivated');
      queryClient.invalidateQueries({ queryKey: ['admin-users'] });
    },
  });

  return (
    <div className="container mx-auto p-6 space-y-6 max-w-6xl">
      <div>
        <h1 className="text-3xl font-bold tracking-tight">User Management</h1>
        <p className="text-muted-foreground text-sm">Manage system users, roles, and account statuses.</p>
      </div>

      {/* Filter toolbar */}
      <div className="flex gap-3 items-center">
        <div className="relative flex-1 max-w-sm">
          <Search size={14} className="absolute left-3 top-1/2 -translate-y-1/2 text-muted-foreground" />
          <Input
            placeholder="Search by name or email..."
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            className="pl-8"
          />
        </div>
        <select
          value={roleFilter}
          onChange={(e) => setRoleFilter(e.target.value)}
          className="flex h-9 rounded-md border border-input bg-background px-3 text-sm focus:outline-none"
        >
          <option value="">All Roles</option>
          <option value="STUDENT">Student</option>
          <option value="FACULTY">Faculty</option>
          <option value="DEPT_HEAD">Dept Head</option>
          <option value="OFFICE_STAFF">Office Staff</option>
          <option value="ADMIN">Admin</option>
        </select>
      </div>

      <Card className="shadow-md">
        <CardContent className="p-0">
          {isLoading ? (
            <div className="flex justify-center py-12">
              <Loader2 className="animate-spin text-muted-foreground" size={28} />
            </div>
          ) : !data?.data || data.data.length === 0 ? (
            <p className="text-center py-12 text-sm text-muted-foreground">No users found matching the filters.</p>
          ) : (
            <div className="border rounded-md overflow-hidden">
              <Table>
                <TableHeader>
                  <TableRow>
                    <TableHead>Name</TableHead>
                    <TableHead>Email</TableHead>
                    <TableHead>Role</TableHead>
                    <TableHead>Status</TableHead>
                    <TableHead>Registered</TableHead>
                    <TableHead className="text-right">Actions</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {data.data.map((user: AdminUser) => (
                    <TableRow key={user.id}>
                      <TableCell className="font-medium">
                        {user.first_name} {user.last_name}
                      </TableCell>
                      <TableCell className="text-muted-foreground text-sm">{user.email}</TableCell>
                      <TableCell>
                        <Badge variant="secondary" className={`${ROLE_COLORS[user.role] ?? ''} text-[10px] font-semibold uppercase`}>
                          {user.role.replace('_', ' ')}
                        </Badge>
                      </TableCell>
                      <TableCell>
                        <Badge variant="secondary" className={`${STATUS_COLORS[user.status] ?? ''} text-[10px] font-semibold uppercase`}>
                          {user.status}
                        </Badge>
                      </TableCell>
                      <TableCell className="text-xs text-muted-foreground">
                        {format(new Date(user.created_at), 'PPP')}
                      </TableCell>
                      <TableCell className="text-right">
                        <div className="flex justify-end gap-1">
                          <select
                            defaultValue=""
                            onChange={(e) => { if (e.target.value) changeStatus({ id: user.id, status: e.target.value }); }}
                            className="text-xs border rounded px-1.5 py-1 bg-background focus:outline-none"
                          >
                            <option value="" disabled>Status</option>
                            <option value="ACTIVE">Active</option>
                            <option value="INACTIVE">Inactive</option>
                            <option value="SUSPENDED">Suspend</option>
                          </select>
                          <select
                            defaultValue=""
                            onChange={(e) => { if (e.target.value) changeRole({ id: user.id, role: e.target.value }); }}
                            className="text-xs border rounded px-1.5 py-1 bg-background focus:outline-none"
                          >
                            <option value="" disabled>Role</option>
                            <option value="STUDENT">Student</option>
                            <option value="FACULTY">Faculty</option>
                            <option value="DEPT_HEAD">Dept Head</option>
                            <option value="OFFICE_STAFF">Office Staff</option>
                            <option value="ADMIN">Admin</option>
                          </select>
                          <Button
                            variant="ghost"
                            size="icon"
                            className="h-8 w-8 text-muted-foreground hover:text-destructive"
                            onClick={() => deleteUser(user.id)}
                          >
                            <Trash2 size={13} />
                          </Button>
                        </div>
                      </TableCell>
                    </TableRow>
                  ))}
                </TableBody>
              </Table>
            </div>
          )}
        </CardContent>
      </Card>
    </div>
  );
}
