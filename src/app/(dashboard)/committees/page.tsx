'use client';

import { useState } from 'react';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { toast } from 'sonner';
import { Loader2, Plus, Users, Shield, PlusCircle, Trash2 } from 'lucide-react';
import { format } from 'date-fns';

import { productivityService } from '@/services/productivity.service';
import { Card, CardHeader, CardTitle, CardDescription, CardContent } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Badge } from '@/components/ui/badge';
import { Separator } from '@/components/ui/separator';

export default function CommitteesPage() {
  const queryClient = useQueryClient();
  const [selectedCommitteeId, setSelectedCommitteeId] = useState<string | null>(null);
  const [newMemberUserId, setNewMemberUserId] = useState('');
  const [newMemberRole, setNewMemberRole] = useState('MEMBER');

  // Fetch committees
  const { data: committees, isLoading } = useQuery({
    queryKey: ['committees'],
    queryFn: productivityService.getCommittees,
  });

  const { mutate: addMember, isPending: isAddingMember } = useMutation({
    mutationFn: (payload: { user_id: string; role: string }) =>
      productivityService.addCommitteeMember(selectedCommitteeId!, payload),
    onSuccess: () => {
      toast.success('Member added successfully.');
      setNewMemberUserId('');
      queryClient.invalidateQueries({ queryKey: ['committees'] });
    },
    onError: (err: any) => {
      toast.error(err.message || 'Failed to add member');
    },
  });

  const { mutate: removeMember } = useMutation({
    mutationFn: (userId: string) =>
      productivityService.removeCommitteeMember(selectedCommitteeId!, userId),
    onSuccess: () => {
      toast.success('Member removed');
      queryClient.invalidateQueries({ queryKey: ['committees'] });
    },
  });

  const handleAddMemberSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newMemberUserId || !selectedCommitteeId) return;
    addMember({ user_id: newMemberUserId, role: newMemberRole });
  };

  if (isLoading) {
    return (
      <div className="flex min-h-screen items-center justify-center">
        <Loader2 className="animate-spin text-muted-foreground" size={32} />
      </div>
    );
  }

  const activeCommittee = committees?.find((c) => c.id === selectedCommitteeId) || null;

  return (
    <div className="container mx-auto p-6 space-y-6 max-w-6xl">
      <div>
        <h1 className="text-3xl font-bold tracking-tight">University Committees</h1>
        <p className="text-muted-foreground text-sm">Participate, oversee, and coordinate university development boards.</p>
      </div>

      <div className="grid gap-6 md:grid-cols-3">
        {/* Committees List */}
        <Card className="md:col-span-1 shadow-md">
          <CardHeader>
            <CardTitle className="text-lg font-semibold">Boards Registry</CardTitle>
            <CardDescription>Your convened or assigned boards.</CardDescription>
          </CardHeader>
          <CardContent className="space-y-3 p-4">
            {!committees || committees.length === 0 ? (
              <p className="text-sm text-muted-foreground">You do not belong to any committee registry.</p>
            ) : (
              committees.map((c) => (
                <button
                  key={c.id}
                  onClick={() => setSelectedCommitteeId(c.id)}
                  className={`w-full text-left p-3.5 rounded-md border text-sm transition-all ${
                    selectedCommitteeId === c.id
                      ? 'border-primary bg-primary/5 shadow-sm'
                      : 'hover:bg-muted/10 border-muted'
                  }`}
                >
                  <p className="font-semibold text-foreground">{c.name}</p>
                  <div className="flex items-center space-x-2 mt-2 text-xs text-muted-foreground">
                    <Users size={12} />
                    <span>{c.members.length} members</span>
                  </div>
                </button>
              ))
            )}
          </CardContent>
        </Card>

        {/* Committee Details */}
        <div className="md:col-span-2 space-y-6">
          {activeCommittee ? (
            <Card className="shadow-md">
              <CardHeader className="pb-4">
                <div className="flex justify-between items-start">
                  <div>
                    <CardTitle className="text-xl font-bold">{activeCommittee.name}</CardTitle>
                    <CardDescription className="mt-1">{activeCommittee.description}</CardDescription>
                  </div>
                  <Badge className="bg-emerald-100 text-emerald-800 border-emerald-200">
                    {activeCommittee.status}
                  </Badge>
                </div>
              </CardHeader>
              <CardContent className="space-y-6">
                <div>
                  <h3 className="text-sm font-semibold flex items-center text-muted-foreground mb-3">
                    <Shield size={14} className="mr-1.5 text-primary" /> Board Convener
                  </h3>
                  <div className="bg-muted/30 p-3 rounded-md text-sm font-medium">
                    {activeCommittee.convener.first_name} {activeCommittee.convener.last_name}
                  </div>
                </div>

                <Separator />

                <div>
                  <h3 className="text-sm font-semibold flex items-center text-muted-foreground mb-3">
                    <Users size={14} className="mr-1.5 text-primary" /> Committee Roster ({activeCommittee.members.length})
                  </h3>
                  <div className="border rounded-md divide-y text-sm">
                    {activeCommittee.members.length === 0 ? (
                      <p className="p-4 text-center text-muted-foreground">No members assigned.</p>
                    ) : (
                      activeCommittee.members.map((m) => (
                        <div key={m.id} className="p-3 flex justify-between items-center hover:bg-muted/10 transition-colors">
                          <div>
                            <span className="font-medium">{m.user.first_name} {m.user.last_name}</span>
                            <Badge variant="outline" className="ml-2 text-[10px] py-0">{m.role}</Badge>
                          </div>
                          <Button
                            variant="ghost"
                            size="icon"
                            onClick={() => removeMember(m.user.id)}
                            className="h-8 w-8 text-muted-foreground hover:text-destructive"
                          >
                            <Trash2 size={13} />
                          </Button>
                        </div>
                      ))
                    )}
                  </div>
                </div>

                <Separator />

                {/* Add member controls */}
                <div>
                  <h3 className="text-sm font-semibold flex items-center text-muted-foreground mb-3">
                    <PlusCircle size={14} className="mr-1.5 text-primary" /> Assign Member
                  </h3>
                  <form onSubmit={handleAddMemberSubmit} className="flex gap-2">
                    <Input
                      placeholder="Enter user UUID to add..."
                      value={newMemberUserId}
                      onChange={(e) => setNewMemberUserId(e.target.value)}
                      disabled={isAddingMember}
                      className="flex-1"
                    />
                    <Input
                      placeholder="Role (e.g. Secretary)"
                      value={newMemberRole}
                      onChange={(e) => setNewMemberRole(e.target.value)}
                      disabled={isAddingMember}
                      className="w-40"
                    />
                    <Button type="submit" disabled={isAddingMember || !newMemberUserId}>
                      {isAddingMember ? <Loader2 className="animate-spin" size={14} /> : 'Add'}
                    </Button>
                  </form>
                </div>
              </CardContent>
            </Card>
          ) : (
            <Card className="shadow-md h-[400px] flex items-center justify-center text-center text-muted-foreground">
              <div>
                <Users size={36} className="mx-auto mb-2 opacity-50" />
                <p className="text-sm">Select a committee from the registry list to view active rosters.</p>
              </div>
            </Card>
          )}
        </div>
      </div>
    </div>
  );
}
