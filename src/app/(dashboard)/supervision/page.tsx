'use client';

import { useState } from 'react';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { toast } from 'sonner';
import { Loader2, Plus, Users, Landmark, FileSpreadsheet, PlusCircle, CheckCircle, GraduationCap } from 'lucide-react';
import { format } from 'date-fns';

import { productivityService } from '@/services/productivity.service';
import { Card, CardHeader, CardTitle, CardDescription, CardContent } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Badge } from '@/components/ui/badge';
import { Separator } from '@/components/ui/separator';

export default function SupervisionPage() {
  const queryClient = useQueryClient();
  const [selectedGroupId, setSelectedGroupId] = useState<string | null>(null);
  const [logTitle, setLogTitle] = useState('');
  const [logContent, setLogContent] = useState('');
  const [logType, setLogType] = useState('MEETING');

  // Fetch supervision groups
  const { data: groups, isLoading: isLoadingGroups } = useQuery({
    queryKey: ['supervision-groups'],
    queryFn: productivityService.getSupervisionGroups,
  });

  // Fetch selected group details (with logs)
  const { data: groupDetails, isLoading: isLoadingDetail } = useQuery({
    queryKey: ['supervision-group-detail', selectedGroupId],
    queryFn: () => productivityService.getSupervisionGroup(selectedGroupId!),
    enabled: !!selectedGroupId,
  });

  const { mutate: addLog, isPending: isAddingLog } = useMutation({
    mutationFn: (payload: { log_type: string; title: string; content: string }) =>
      productivityService.createSupervisionLog(selectedGroupId!, payload),
    onSuccess: () => {
      toast.success('Supervision log successfully created.');
      setLogTitle('');
      setLogContent('');
      queryClient.invalidateQueries({ queryKey: ['supervision-group-detail', selectedGroupId] });
    },
    onError: (err: any) => {
      toast.error(err.message || 'Failed to submit log entry');
    },
  });

  const handleLogSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!logContent.trim() || !selectedGroupId) return;
    addLog({
      log_type: logType,
      title: logTitle || 'Supervision Session',
      content: logContent,
    });
  };

  if (isLoadingGroups) {
    return (
      <div className="flex min-h-screen items-center justify-center">
        <Loader2 className="animate-spin text-muted-foreground" size={32} />
      </div>
    );
  }

  return (
    <div className="container mx-auto p-6 space-y-6 max-w-6xl">
      <div>
        <h1 className="text-3xl font-bold tracking-tight">Student Supervision Desk</h1>
        <p className="text-muted-foreground text-sm">Supervise thesis panels, project teams, and internship cohorts.</p>
      </div>

      <div className="grid gap-6 md:grid-cols-3">
        {/* Groups List */}
        <Card className="md:col-span-1 shadow-md">
          <CardHeader>
            <CardTitle className="text-lg font-semibold">Active Cohorts</CardTitle>
            <CardDescription>Select group to review activity.</CardDescription>
          </CardHeader>
          <CardContent className="space-y-3 p-4">
            {!groups || groups.length === 0 ? (
              <p className="text-sm text-muted-foreground">You do not supervise any student cohorts.</p>
            ) : (
              groups.map((g) => (
                <button
                  key={g.id}
                  onClick={() => setSelectedGroupId(g.id)}
                  className={`w-full text-left p-3.5 rounded-md border text-sm transition-all ${
                    selectedGroupId === g.id
                      ? 'border-primary bg-primary/5 shadow-sm'
                      : 'hover:bg-muted/10 border-muted'
                  }`}
                >
                  <p className="font-semibold text-foreground">{g.title}</p>
                  <div className="flex items-center space-x-2 mt-2">
                    <Badge variant="outline" className="text-[9px] uppercase font-semibold">
                      {g.group_type}
                    </Badge>
                    <span className="text-[10px] text-muted-foreground">{g.semester || 'N/A'}</span>
                  </div>
                </button>
              ))
            )}
          </CardContent>
        </Card>

        {/* Group logs workspace */}
        <div className="md:col-span-2 space-y-6">
          {selectedGroupId ? (
            isLoadingDetail || !groupDetails ? (
              <div className="flex h-[400px] justify-center items-center">
                <Loader2 className="animate-spin text-muted-foreground" size={28} />
              </div>
            ) : (
              <Card className="shadow-md">
                <CardHeader className="pb-4">
                  <div className="flex justify-between items-start">
                    <div>
                      <CardTitle className="text-xl font-bold">{groupDetails.title}</CardTitle>
                      <CardDescription className="mt-1">
                        Type: <span className="font-semibold">{groupDetails.group_type}</span> | Semester: <span className="font-semibold">{groupDetails.semester || 'N/A'}</span>
                      </CardDescription>
                    </div>
                  </div>
                </CardHeader>
                <CardContent className="space-y-6">
                  {/* Roster list */}
                  <div>
                    <h3 className="text-sm font-semibold flex items-center text-muted-foreground mb-3">
                      <GraduationCap size={15} className="mr-1.5 text-primary" /> Supervised Students
                    </h3>
                    <div className="grid grid-cols-2 gap-3">
                      {groupDetails.students.map((student) => (
                        <div key={student.student_id} className="bg-muted/30 p-2.5 rounded-md border text-sm flex justify-between items-center">
                          <span className="font-medium">{student.name}</span>
                          <span className="text-xs text-muted-foreground font-semibold">{student.student_id}</span>
                        </div>
                      ))}
                    </div>
                  </div>

                  <Separator />

                  {/* Logs list */}
                  <div>
                    <h3 className="text-sm font-semibold flex items-center text-muted-foreground mb-3">
                      <FileSpreadsheet size={15} className="mr-1.5 text-primary" /> Supervision Logs ({groupDetails.logs?.length || 0})
                    </h3>
                    <div className="space-y-3 max-h-[250px] overflow-y-auto pr-2 relative border-l pl-4 border-muted">
                      {!groupDetails.logs || groupDetails.logs.length === 0 ? (
                        <p className="text-xs text-muted-foreground p-2 pl-0">No progress logs recorded for this cohort.</p>
                      ) : (
                        groupDetails.logs.map((log) => (
                          <div key={log.id} className="relative text-sm">
                            <span className="absolute -left-[23px] mt-1 bg-background border border-muted rounded-full w-3.5 h-3.5 flex items-center justify-center">
                              <span className="bg-primary rounded-full w-1.5 h-1.5" />
                            </span>
                            <div className="flex items-center justify-between text-xs text-muted-foreground">
                              <span className="font-semibold text-foreground uppercase tracking-wider text-[10px]">
                                {log.log_type}
                              </span>
                              <span>{format(new Date(log.created_at), 'Pp')}</span>
                            </div>
                            <p className="text-sm font-semibold mt-0.5">{log.title}</p>
                            <p className="text-xs text-muted-foreground mt-1 bg-muted/20 p-2 rounded-md border">
                              {log.content}
                            </p>
                          </div>
                        ))
                      )}
                    </div>
                  </div>

                  <Separator />

                  {/* Record progress log */}
                  <div>
                    <h3 className="text-sm font-semibold flex items-center text-muted-foreground mb-3">
                      <PlusCircle size={15} className="mr-1.5 text-primary" /> Record Progress Log
                    </h3>
                    <form onSubmit={handleLogSubmit} className="space-y-4">
                      <div className="grid grid-cols-2 gap-3">
                        <Input
                          placeholder="Log Session Title..."
                          value={logTitle}
                          onChange={(e) => setLogTitle(e.target.value)}
                          disabled={isAddingLog}
                        />
                        <select
                          value={logType}
                          onChange={(e) => setLogType(e.target.value)}
                          className="flex h-9 w-full rounded-md border border-input bg-transparent px-3 py-1 text-sm shadow-sm focus:outline-none"
                        >
                          <option value="MEETING">Weekly Meeting</option>
                          <option value="PROGRESS_REPORT">Progress Report Review</option>
                          <option value="SUBMISSION_REVIEW">Draft Submission Review</option>
                          <option value="FEEDBACK">Feedback Session</option>
                        </select>
                      </div>
                      <textarea
                        placeholder="Log detailed supervision notes, tasks assigned, or progress milestones reached..."
                        value={logContent}
                        onChange={(e) => setLogContent(e.target.value)}
                        disabled={isAddingLog}
                        className="w-full text-sm border rounded-md p-2.5 min-h-[90px] focus:outline-none bg-background"
                      />
                      <Button type="submit" className="w-full" disabled={isAddingLog || !logContent.trim()}>
                        {isAddingLog ? <Loader2 className="animate-spin" size={14} /> : 'Record Progress Log'}
                      </Button>
                    </form>
                  </div>
                </CardContent>
              </Card>
            )
          ) : (
            <Card className="shadow-md h-[400px] flex items-center justify-center text-center text-muted-foreground">
              <div>
                <GraduationCap size={36} className="mx-auto mb-2 opacity-50" />
                <p className="text-sm">Select an active supervisor cohort to view students rosters and record progress logs.</p>
              </div>
            </Card>
          )}
        </div>
      </div>
    </div>
  );
}
