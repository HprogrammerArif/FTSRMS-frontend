'use client';

import { useQuery } from '@tanstack/react-query';
import Link from 'next/link';
import { Plus, Loader2 } from 'lucide-react';
import { format } from 'date-fns';

import { requestsService } from '@/services/requests.service';
import { Button, buttonVariants } from '@/components/ui/button';
import { Card, CardHeader, CardTitle, CardDescription, CardContent } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table';

const statusColors: Record<string, string> = {
  DRAFT: 'bg-zinc-100 text-zinc-800 dark:bg-zinc-800 dark:text-zinc-300',
  SUBMITTED: 'bg-blue-100 text-blue-800 dark:bg-blue-900/30 dark:text-blue-400',
  UNDER_REVIEW: 'bg-amber-100 text-amber-800 dark:bg-amber-900/30 dark:text-amber-400',
  WAITING_FOR_STUDENT: 'bg-red-100 text-red-800 dark:bg-red-900/30 dark:text-red-400',
  FORWARDED: 'bg-indigo-100 text-indigo-800 dark:bg-indigo-900/30 dark:text-indigo-400',
  APPROVED: 'bg-emerald-100 text-emerald-800 dark:bg-emerald-900/30 dark:text-emerald-400',
  REJECTED: 'bg-rose-100 text-rose-800 dark:bg-rose-900/30 dark:text-rose-400',
  COMPLETED: 'bg-green-100 text-green-800 dark:bg-green-900/30 dark:text-green-400',
  ARCHIVED: 'bg-slate-100 text-slate-800 dark:bg-slate-800 dark:text-slate-300',
};

const priorityColors: Record<string, string> = {
  LOW: 'bg-zinc-100 text-zinc-800 dark:bg-zinc-800 dark:text-zinc-300',
  NORMAL: 'bg-blue-100 text-blue-800 dark:bg-blue-900/30 dark:text-blue-400',
  HIGH: 'bg-orange-100 text-orange-800 dark:bg-orange-900/30 dark:text-orange-400',
  URGENT: 'bg-red-100 text-red-800 dark:bg-red-900/30 dark:text-red-400',
};

export default function StudentRequestsPage() {
  const { data, isLoading, error } = useQuery({
    queryKey: ['student-requests'],
    queryFn: () => requestsService.getStudentRequests(),
  });

  return (
    <div className="container mx-auto p-6 space-y-6 max-w-6xl">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-3xl font-bold tracking-tight">Academic Requests</h1>
          <p className="text-muted-foreground text-sm">Track and submit your academic workflow applications.</p>
        </div>
        <Link href="/requests/new" className={buttonVariants()}>
          <Plus size={16} className="mr-1.5" /> New Request
        </Link>
      </div>

      <Card className="shadow-md">
        <CardHeader>
          <CardTitle className="text-lg font-semibold">Your Submissions</CardTitle>
          <CardDescription>A list of academic requests submitted by you.</CardDescription>
        </CardHeader>
        <CardContent>
          {isLoading ? (
            <div className="flex justify-center items-center py-12">
              <Loader2 className="animate-spin text-muted-foreground" size={32} />
            </div>
          ) : error ? (
            <div className="text-center py-12 text-destructive">
              Error fetching requests. Please reload the page.
            </div>
          ) : !data || data.data.length === 0 ? (
            <div className="text-center py-12 text-muted-foreground space-y-3">
              <p className="text-sm">You haven't submitted any academic requests yet.</p>
              <Link href="/requests/new" className={buttonVariants({ variant: 'outline' })}>
                Submit your first request
              </Link>
            </div>
          ) : (
            <div className="border rounded-md">
              <Table>
                <TableHeader>
                  <TableRow>
                    <TableHead>Request ID</TableHead>
                    <TableHead>Type</TableHead>
                    <TableHead>Priority</TableHead>
                    <TableHead>Status</TableHead>
                    <TableHead>Current Handler</TableHead>
                    <TableHead>Submitted At</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {data.data.map((req) => (
                    <TableRow key={req.id}>
                      <TableCell className="font-semibold">
                        <Link href={`/requests/${req.id}`} className="hover:underline text-primary">
                          {req.request_id}
                        </Link>
                      </TableCell>
                      <TableCell>{req.request_type.name}</TableCell>
                      <TableCell>
                        <Badge variant="secondary" className={priorityColors[req.priority]}>
                          {req.priority}
                        </Badge>
                      </TableCell>
                      <TableCell>
                        <Badge variant="secondary" className={statusColors[req.status]}>
                          {req.status.replace('_', ' ')}
                        </Badge>
                      </TableCell>
                      <TableCell>
                        {req.handler_user
                          ? `${req.handler_user.first_name} ${req.handler_user.last_name}`
                          : req.handler_office
                          ? req.handler_office.name
                          : 'Unassigned'}
                      </TableCell>
                      <TableCell className="text-muted-foreground text-xs">
                        {format(new Date(req.created_at), 'PPP')}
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
