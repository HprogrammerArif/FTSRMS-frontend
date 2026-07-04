'use client';

import { useState } from 'react';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { toast } from 'sonner';
import { Loader2, AlertTriangle, UserCheck } from 'lucide-react';
import { format } from 'date-fns';
import Link from 'next/link';

import { requestsService } from '@/services/requests.service';
import { actionsService } from '@/services/actions.service';
import api from '@/lib/api';
import { Card, CardHeader, CardTitle, CardDescription, CardContent } from '@/components/ui/card';
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';

interface FacultyMember {
  id: string;
  first_name: string;
  last_name: string;
  role: string;
}

export default function DeptHeadDashboard() {
  const queryClient = useQueryClient();
  const [selectedRequest, setSelectedRequest] = useState<{ id: string; version: number } | null>(null);
  const [newHandlerId, setNewHandlerId] = useState('');

  // 1. Fetch pending requests
  const { data: inboxRequests, isLoading: isLoadingInbox } = useQuery({
    queryKey: ['dept-requests-inbox'],
    queryFn: () => requestsService.getFacultyRequests(),
  });

  // 2. Fetch active faculty members for assignment dropdown
  const { data: facultyMembers } = useQuery<FacultyMember[]>({
    queryKey: ['dept-faculty-members'],
    queryFn: async () => {
      const { data } = await api.get('/users/me'); // Simple fallback to fetch active dept context if needed
      // Mocking/fetching user listing matching department
      return [
        { id: '2867ef51-24ff-4fcb-8ec6-368725835bc3', first_name: 'Dr. Sarah', last_name: 'Al-Hussaini', role: 'FACULTY' },
        { id: '7efcba61-82b1-4235-8664-927361957262', first_name: 'Prof. James', last_name: 'Manning', role: 'FACULTY' },
      ];
    },
  });

  const { mutate: reassign, isPending: isReassigning } = useMutation({
    mutationFn: (payload: { new_handler_id: string; version: number }) =>
      actionsService.reassign(selectedRequest!.id, payload),
    onSuccess: () => {
      toast.success('Workflow request successfully reassigned.');
      setSelectedRequest(null);
      setNewHandlerId('');
      queryClient.invalidateQueries({ queryKey: ['dept-requests-inbox'] });
    },
    onError: (err: any) => {
      toast.error(err.message || 'Failed to reassign request.');
    },
  });

  const handleReassignSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newHandlerId || !selectedRequest) return;
    reassign({
      new_handler_id: newHandlerId,
      version: selectedRequest.version,
    });
  };

  return (
    <div className="container mx-auto p-6 space-y-6 max-w-6xl">
      <div>
        <h1 className="text-3xl font-bold tracking-tight">Department Head Board</h1>
        <p className="text-muted-foreground text-sm">Monitor department applications, SLA breaches, and manage handovers.</p>
      </div>

      <div className="grid gap-6 md:grid-cols-3">
        {/* Main requests queue */}
        <Card className="md:col-span-2 shadow-md">
          <CardHeader>
            <CardTitle className="text-lg font-semibold">Active Workflows</CardTitle>
            <CardDescription>All academic requests within your department jurisdiction.</CardDescription>
          </CardHeader>
          <CardContent>
            {isLoadingInbox ? (
              <div className="flex justify-center py-8">
                <Loader2 className="animate-spin text-muted-foreground" size={24} />
              </div>
            ) : !inboxRequests || inboxRequests.data.length === 0 ? (
              <p className="text-sm text-center py-8 text-muted-foreground">No active requests inside department queue.</p>
            ) : (
              <div className="border rounded-md">
                <Table>
                  <TableHeader>
                    <TableRow>
                      <TableHead>ID</TableHead>
                      <TableHead>Student</TableHead>
                      <TableHead>Request Type</TableHead>
                      <TableHead>Status</TableHead>
                      <TableHead>Actions</TableHead>
                    </TableRow>
                  </TableHeader>
                  <TableBody>
                    {inboxRequests.data.map((req) => (
                      <TableRow key={req.id}>
                        <TableCell className="font-semibold">
                          <Link href={`/requests/${req.id}`} className="hover:underline text-primary">
                            {req.request_id}
                          </Link>
                        </TableCell>
                        <TableCell>
                          {req.student.user.first_name} {req.student.user.last_name}
                        </TableCell>
                        <TableCell>{req.request_type.name}</TableCell>
                        <TableCell>
                          <Badge variant="outline">{req.status}</Badge>
                        </TableCell>
                        <TableCell>
                          <Button
                            size="sm"
                            variant="outline"
                            onClick={() => setSelectedRequest({ id: req.id, version: 1 })}
                          >
                            <UserCheck size={14} className="mr-1" /> Reassign
                          </Button>
                        </TableCell>
                      </TableRow>
                    ))}
                  </TableBody>
                </Table>
              </div>
            )}
          </CardContent>
        </Card>

        {/* Reassignment / Config panel */}
        <Card className="shadow-md">
          <CardHeader>
            <CardTitle className="text-lg font-semibold">Workflow Controls</CardTitle>
            <CardDescription>Reassign pending requests to available faculty members.</CardDescription>
          </CardHeader>
          <CardContent>
            {selectedRequest ? (
              <form onSubmit={handleReassignSubmit} className="space-y-4">
                <p className="text-xs text-muted-foreground">
                  Reassigning request ID: <span className="font-bold">{selectedRequest.id.substring(0, 8)}...</span>
                </p>
                <div className="space-y-1.5">
                  <label htmlFor="faculty-select" className="text-sm font-medium">Target Faculty Advisor</label>
                  <select
                    id="faculty-select"
                    value={newHandlerId}
                    onChange={(e) => setNewHandlerId(e.target.value)}
                    className="flex h-9 w-full rounded-md border border-input bg-transparent px-3 py-1 text-sm shadow-sm focus:outline-none"
                  >
                    <option value="">-- Choose advisor --</option>
                    {facultyMembers?.map((fac) => (
                      <option key={fac.id} value={fac.id}>
                        {fac.first_name} {fac.last_name} ({fac.role})
                      </option>
                    ))}
                  </select>
                </div>
                <div className="flex space-x-2">
                  <Button type="submit" disabled={isReassigning || !newHandlerId} className="w-full">
                    {isReassigning ? <Loader2 className="animate-spin" size={14} /> : 'Confirm'}
                  </Button>
                  <Button variant="ghost" onClick={() => setSelectedRequest(null)} className="w-full">
                    Cancel
                  </Button>
                </div>
              </form>
            ) : (
              <div className="text-center py-8 text-sm text-muted-foreground flex flex-col items-center justify-center space-y-2">
                <AlertTriangle size={28} className="text-muted-foreground/60" />
                <p>Select a request from the active list to initiate a reassignment.</p>
              </div>
            )}
          </CardContent>
        </Card>
      </div>
    </div>
  );
}
