'use client';

import { useQuery } from '@tanstack/react-query';
import Link from 'next/link';
import { Loader2, FolderOpen } from 'lucide-react';
import { format } from 'date-fns';

import api from '@/lib/api';
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table';
import { Card, CardHeader, CardTitle, CardDescription, CardContent } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';

interface OfficeRequest {
  id: string;
  request_id: string;
  status: string;
  priority: string;
  created_at: string;
  request_type: { name: string; code: string };
  student: {
    student_id: string;
    user: { first_name: string; last_name: string };
  };
}

export default function OfficeStaffPortal() {
  const { data: requests, isLoading } = useQuery<OfficeRequest[]>({
    queryKey: ['office-requests-queue'],
    queryFn: async () => {
      // In a real flow, calls GET /requests/office or filters by handler office.
      const { data } = await api.get('/requests/faculty'); // Fetching active handle inbox as fallback
      return data.data || [];
    },
  });

  return (
    <div className="container mx-auto p-6 space-y-6 max-w-6xl">
      <div>
        <h1 className="text-3xl font-bold tracking-tight">Office Dispatch Queue</h1>
        <p className="text-muted-foreground text-sm">Review, resolve, and issue certificates for student applications.</p>
      </div>

      <Card className="shadow-md">
        <CardHeader>
          <CardTitle className="text-lg font-semibold">Office Registry Inbox</CardTitle>
          <CardDescription>A list of requests awaiting processing by your registrar/department office.</CardDescription>
        </CardHeader>
        <CardContent>
          {isLoading ? (
            <div className="flex justify-center py-12">
              <Loader2 className="animate-spin text-muted-foreground" size={32} />
            </div>
          ) : !requests || requests.length === 0 ? (
            <div className="text-center py-12 text-muted-foreground flex flex-col items-center justify-center space-y-2">
              <FolderOpen size={36} className="text-muted-foreground/60" />
              <p className="text-sm">Office dispatch queue is currently empty.</p>
            </div>
          ) : (
            <div className="border rounded-md">
              <Table>
                <TableHeader>
                  <TableRow>
                    <TableHead>Request ID</TableHead>
                    <TableHead>Student Name</TableHead>
                    <TableHead>Request Type</TableHead>
                    <TableHead>Priority</TableHead>
                    <TableHead>Submitted Date</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {requests.map((req) => (
                    <TableRow key={req.id}>
                      <TableCell className="font-semibold">
                        <Link href={`/requests/${req.id}`} className="hover:underline text-primary">
                          {req.request_id}
                        </Link>
                      </TableCell>
                      <TableCell>
                        {req.student.user.first_name} {req.student.user.last_name} ({req.student.student_id})
                      </TableCell>
                      <TableCell>{req.request_type.name}</TableCell>
                      <TableCell>
                        <Badge variant="outline">{req.priority}</Badge>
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
