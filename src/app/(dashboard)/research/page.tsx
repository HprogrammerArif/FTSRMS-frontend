'use client';

import { useState } from 'react';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { toast } from 'sonner';
import { Loader2, Plus, Calendar, FileText, Trash2, Award } from 'lucide-react';
import { format } from 'date-fns';

import { productivityService, type ResearchItem } from '@/services/productivity.service';
import { Card, CardHeader, CardTitle, CardDescription, CardContent } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Badge } from '@/components/ui/badge';

export default function ResearchPage() {
  const queryClient = useQueryClient();
  const [newTitle, setNewTitle] = useState('');
  const [newType, setNewType] = useState<ResearchItem['activity_type']>('JOURNAL');
  const [newVenue, setNewVenue] = useState('');

  // Fetch research list
  const { data: researchList, isLoading } = useQuery({
    queryKey: ['research'],
    queryFn: productivityService.getResearch,
  });

  const { mutate: createResearch, isPending: isCreating } = useMutation({
    mutationFn: () =>
      productivityService.createResearch({
        title: newTitle,
        activity_type: newType,
        venue: newVenue || undefined,
        status: 'DRAFT',
      }),
    onSuccess: () => {
      toast.success('Research entry added to database.');
      setNewTitle('');
      setNewVenue('');
      queryClient.invalidateQueries({ queryKey: ['research'] });
    },
    onError: (err: any) => {
      toast.error(err.message || 'Failed to record entry');
    },
  });

  const { mutate: updateStatus } = useMutation({
    mutationFn: ({ id, status }: { id: string; status: ResearchItem['status'] }) =>
      productivityService.updateResearch(id, { status }),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['research'] });
    },
  });

  const { mutate: deleteResearch } = useMutation({
    mutationFn: (id: string) => productivityService.deleteResearch(id),
    onSuccess: () => {
      toast.success('Research activity deleted');
      queryClient.invalidateQueries({ queryKey: ['research'] });
    },
  });

  const handleCreateSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newTitle.trim()) return;
    createResearch();
  };

  if (isLoading) {
    return (
      <div className="flex min-h-screen items-center justify-center">
        <Loader2 className="animate-spin text-muted-foreground" size={32} />
      </div>
    );
  }

  return (
    <div className="container mx-auto p-6 space-y-6 max-w-5xl">
      <div>
        <h1 className="text-3xl font-bold tracking-tight">Research & Publications</h1>
        <p className="text-muted-foreground text-sm">Trace and report journals, conference submissions, grants, and patents.</p>
      </div>

      <div className="grid gap-6 md:grid-cols-3">
        {/* Quick log entry */}
        <Card className="md:col-span-1 shadow-md h-fit">
          <CardHeader>
            <CardTitle className="text-lg font-semibold">Record Activity</CardTitle>
            <CardDescription>Log article draft or grant proposal details.</CardDescription>
          </CardHeader>
          <CardContent>
            <form onSubmit={handleCreateSubmit} className="space-y-4">
              <div className="space-y-1.5">
                <label htmlFor="activity-title" className="text-sm font-medium">Activity Title</label>
                <Input
                  id="activity-title"
                  value={newTitle}
                  onChange={(e) => setNewTitle(e.target.value)}
                  placeholder="e.g. LLM-based Grading Engines"
                  disabled={isCreating}
                />
              </div>

              <div className="space-y-1.5">
                <label htmlFor="type-select" className="text-sm font-medium">Category / Medium</label>
                <select
                  id="type-select"
                  value={newType}
                  onChange={(e) => setNewType(e.target.value as any)}
                  className="flex h-9 w-full rounded-md border border-input bg-transparent px-3 py-1 text-sm shadow-sm focus:outline-none"
                >
                  <option value="JOURNAL">Journal Article</option>
                  <option value="CONFERENCE">Conference Proceeding</option>
                  <option value="BOOK_CHAPTER">Book Chapter</option>
                  <option value="PATENT">Patent</option>
                  <option value="PROJECT_GRANT">Project Grant Proposal</option>
                </select>
              </div>

              <div className="space-y-1.5">
                <label htmlFor="venue-input" className="text-sm font-medium">Publisher / Venue</label>
                <Input
                  id="venue-input"
                  value={newVenue}
                  onChange={(e) => setNewVenue(e.target.value)}
                  placeholder="e.g. IEEE Transactions, ACM"
                  disabled={isCreating}
                />
              </div>

              <Button type="submit" className="w-full" disabled={!newTitle.trim() || isCreating}>
                {isCreating ? <Loader2 className="animate-spin" size={14} /> : <><Plus size={14} className="mr-1" /> Log Research</>}
              </Button>
            </form>
          </CardContent>
        </Card>

        {/* Research activities stream */}
        <div className="md:col-span-2 space-y-4">
          {!researchList || researchList.length === 0 ? (
            <Card className="h-48 flex items-center justify-center text-muted-foreground shadow-md">
              <div className="text-center">
                <FileText size={32} className="mx-auto mb-2 opacity-50" />
                <p className="text-sm">You haven't recorded any research or publication entries.</p>
              </div>
            </Card>
          ) : (
            researchList.map((item) => (
              <Card key={item.id} className="shadow-md relative overflow-hidden border-l-4 border-l-primary">
                <CardContent className="p-5 flex flex-col justify-between h-full">
                  <div className="space-y-2">
                    <div className="flex justify-between items-start">
                      <Badge variant="secondary" className="text-[10px] tracking-wide uppercase font-semibold">
                        {item.activity_type.replace('_', ' ')}
                      </Badge>
                      <select
                        value={item.status}
                        onChange={(e) => updateStatus({ id: item.id, status: e.target.value as any })}
                        className="text-xs border rounded px-1.5 py-0.5 bg-background font-medium focus:outline-none"
                      >
                        <option value="DRAFT">Draft</option>
                        <option value="SUBMITTED">Submitted</option>
                        <option value="UNDER_REVIEW">Under Review</option>
                        <option value="ACCEPTED">Accepted</option>
                        <option value="PUBLISHED">Published</option>
                      </select>
                    </div>
                    <h3 className="font-bold text-base text-foreground leading-snug">{item.title}</h3>
                    {item.venue && (
                      <p className="text-xs text-muted-foreground flex items-center">
                        <Award size={12} className="mr-1 text-primary" /> {item.venue}
                      </p>
                    )}
                  </div>
                  <div className="flex items-center justify-between mt-4 border-t pt-3">
                    <span className="text-[10px] text-muted-foreground">
                      Logged {format(new Date(item.created_at), 'PPP')}
                    </span>
                    <Button variant="ghost" size="icon" onClick={() => deleteResearch(item.id)} className="h-8 w-8 text-muted-foreground hover:text-destructive">
                      <Trash2 size={13} />
                    </Button>
                  </div>
                </CardContent>
              </Card>
            ))
          )}
        </div>
      </div>
    </div>
  );
}
