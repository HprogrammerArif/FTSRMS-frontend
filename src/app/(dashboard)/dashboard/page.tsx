'use client';

import { useQuery } from '@tanstack/react-query';
import { useAuthStore } from '@/stores/auth.store';
import { requestsService } from '@/services/requests.service';
import Link from 'next/link';
import { format } from 'date-fns';
import { Loader2, ClipboardList, Send, CheckSquare } from 'lucide-react';

import { Button, buttonVariants } from '@/components/ui/button';
import { Card, CardHeader, CardTitle, CardDescription, CardContent } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table';

const priorityColors: Record<string, string> = {
  LOW: 'bg-zinc-100 text-zinc-800 dark:bg-zinc-800 dark:text-zinc-300',
  NORMAL: 'bg-blue-100 text-blue-800 dark:bg-blue-900/30 dark:text-blue-400',
  HIGH: 'bg-orange-100 text-orange-800 dark:bg-orange-900/30 dark:text-orange-400',
  URGENT: 'bg-red-100 text-red-800 dark:bg-red-900/30 dark:text-red-400',
};

export default function DashboardPage() {
  const user = useAuthStore((s) => s.user);

  const isStudent = user?.role === 'STUDENT';

  // Fetch requests based on role
  const { data: studentRequests, isLoading: isLoadingStudent } = useQuery({
    queryKey: ['student-requests-recent'],
    queryFn: () => requestsService.getStudentRequests({ limit: 5 }),
    enabled: isStudent,
  });

  const { data: facultyRequests, isLoading: isLoadingFaculty } = useQuery({
    queryKey: ['faculty-requests-inbox'],
    queryFn: () => requestsService.getFacultyRequests(),
    enabled: !isStudent && !!user,
  });

  if (!user) {
    return (
      <div className="flex min-h-screen items-center justify-center">
        <Loader2 className="animate-spin text-muted-foreground" size={32} />
      </div>
    );
  }

  return (
    <div className="container mx-auto p-6 space-y-6 max-w-6xl">
      {/* Welcome Header */}
      <div>
        <h1 className="text-3xl font-bold tracking-tight">
          Welcome back, {user.first_name}!
        </h1>
        <p className="text-muted-foreground text-sm">
          Here is an overview of your activity and pending academic tasks.
        </p>
      </div>

      {isStudent ? (
        // STUDENT DASHBOARD
        <div className="grid gap-6 md:grid-cols-3">
          <Card className="md:col-span-2 shadow-md">
            <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-4">
              <div>
                <CardTitle className="text-lg font-semibold">Recent Submissions</CardTitle>
                <CardDescription>Your latest submitted requests.</CardDescription>
              </div>
              <Link href="/requests" className={buttonVariants({ variant: 'outline', size: 'sm' })}>
                View All
              </Link>
            </CardHeader>
            <CardContent>
              {isLoadingStudent ? (
                <div className="flex justify-center py-8">
                  <Loader2 className="animate-spin text-muted-foreground" size={24} />
                </div>
              ) : !studentRequests || studentRequests.data.length === 0 ? (
                <div className="text-center py-8 text-muted-foreground">
                  No submissions yet.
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
                      </TableRow>
                    </TableHeader>
                    <TableBody>
                      {studentRequests.data.map((req) => (
                        <TableRow key={req.id}>
                          <TableCell className="font-medium">{req.request_id}</TableCell>
                          <TableCell>{req.request_type.name}</TableCell>
                          <TableCell>
                            <Badge variant="secondary" className={priorityColors[req.priority]}>
                              {req.priority}
                            </Badge>
                          </TableCell>
                          <TableCell>
                            <Badge variant="outline">{req.status}</Badge>
                          </TableCell>
                        </TableRow>
                      ))}
                    </TableBody>
                  </Table>
                </div>
              )}
            </CardContent>
          </Card>

          <Card className="shadow-md">
            <CardHeader>
              <CardTitle className="text-lg font-semibold">Quick Actions</CardTitle>
              <CardDescription>Academic options available to you.</CardDescription>
            </CardHeader>
            <CardContent className="space-y-4">
              <Link
                href="/requests/new"
                className={buttonVariants({ size: 'lg', className: 'w-full justify-start' })}
              >
                <Send size={16} className="mr-2" /> Submit New Request
              </Link>
              <Link
                href="/requests"
                className={buttonVariants({
                  variant: 'outline',
                  size: 'lg',
                  className: 'w-full justify-start',
                })}
              >
                <ClipboardList size={16} className="mr-2" /> View Request History
              </Link>
            </CardContent>
          </Card>
        </div>
      ) : (
        // FACULTY / STAFF DASHBOARD
        <div className="grid gap-6">
          <Card className="shadow-md">
            <CardHeader>
              <div className="flex items-center justify-between">
                <div>
                  <CardTitle className="text-lg font-semibold">Pending Action Items</CardTitle>
                  <CardDescription>Requests awaiting your review or decision.</CardDescription>
                </div>
                <Badge variant="secondary" className="px-2.5 py-0.5 text-xs font-semibold">
                  {facultyRequests?.data.length || 0} tasks
                </Badge>
              </div>
            </CardHeader>
            <CardContent>
              {isLoadingFaculty ? (
                <div className="flex justify-center py-12">
                  <Loader2 className="animate-spin text-muted-foreground" size={32} />
                </div>
              ) : !facultyRequests || facultyRequests.data.length === 0 ? (
                <div className="text-center py-12 text-muted-foreground flex flex-col items-center justify-center space-y-2">
                  <CheckSquare size={36} className="text-muted-foreground/60" />
                  <p className="text-sm">Nice work! You have no pending action items.</p>
                </div>
              ) : (
                <div className="border rounded-md">
                  <Table>
                    <TableHeader>
                      <TableRow>
                        <TableHead>Request ID</TableHead>
                        <TableHead>Student ID</TableHead>
                        <TableHead>Student Name</TableHead>
                        <TableHead>Request Type</TableHead>
                        <TableHead>Priority</TableHead>
                        <TableHead>Submitted Date</TableHead>
                      </TableRow>
                    </TableHeader>
                    <TableBody>
                      {facultyRequests.data.map((req) => (
                        <TableRow key={req.id}>
                          <TableCell className="font-medium">
                            <Link href={`/requests/${req.id}`} className="hover:underline text-primary">
                              {req.request_id}
                            </Link>
                          </TableCell>
                          <TableCell>{req.student.student_id}</TableCell>
                          <TableCell>
                            {req.student.user.first_name} {req.student.user.last_name}
                          </TableCell>
                          <TableCell>{req.request_type.name}</TableCell>
                          <TableCell>
                            <Badge variant="secondary" className={priorityColors[req.priority]}>
                              {req.priority}
                            </Badge>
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
      )}
    </div>
  );
}
