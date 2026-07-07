'use client';

import { useState } from 'react';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { useParams, useRouter } from 'next/navigation';
import { useForm } from 'react-hook-form';
import { toast } from 'sonner';
import { Loader2, ArrowLeft, Send, CheckCircle2, XCircle, Forward, HelpCircle, CornerDownLeft, Sparkles } from 'lucide-react';
import Link from 'next/link';
import { format } from 'date-fns';

import { useAuthStore } from '@/stores/auth.store';
import { requestsService } from '@/services/requests.service';
import { actionsService } from '@/services/actions.service';
import { adminService } from '@/services/admin.service';
import { Button, buttonVariants } from '@/components/ui/button';
import { Card, CardHeader, CardTitle, CardDescription, CardContent } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Input } from '@/components/ui/input';
import { Separator } from '@/components/ui/separator';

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

export default function RequestDetailPage() {
  const { id } = useParams() as { id: string };
  const router = useRouter();
  const queryClient = useQueryClient();
  const user = useAuthStore((s) => s.user);

  const [remarks, setRemarks] = useState('');
  const [commentText, setCommentText] = useState('');
  const [isInternalComment, setIsInternalComment] = useState(false);
  const [aiSummary, setAiSummary] = useState<string | null>(null);

  const { mutate: generateSummary, isPending: isSummaryPending } = useMutation({
    mutationFn: () => adminService.summarize(id),
    onSuccess: (data) => {
      setAiSummary(data);
      toast.success('AI summary generated successfully.');
    },
    onError: (err: any) => {
      toast.error(err.message || 'Failed to generate AI summary.');
    },
  });

  const { data: request, isLoading, error } = useQuery({
    queryKey: ['request-detail', id],
    queryFn: () => requestsService.getById(id),
  });

  const { mutate: performAction, isPending: isActionPending } = useMutation({
    mutationFn: ({ action, payload }: { action: string; payload: any }) => {
      switch (action) {
        case 'approve': return actionsService.approve(id, payload);
        case 'reject': return actionsService.reject(id, payload);
        case 'forward': return actionsService.forward(id, payload);
        case 'requestInfo': return actionsService.requestInfo(id, payload);
        case 'resolve': return actionsService.resolve(id, payload);
        case 'return': return actionsService.return(id, payload);
        default: throw new Error('Unsupported action');
      }
    },
    onSuccess: (updatedData) => {
      toast.success('Action performed successfully!');
      queryClient.setQueryData(['request-detail', id], updatedData);
      setRemarks('');
    },
    onError: (err: any) => {
      toast.error(err.message || 'Failed to complete workflow action.');
    },
  });

  const { mutate: addComment, isPending: isCommentPending } = useMutation({
    mutationFn: () => actionsService.addComment(id, { content: commentText, is_internal: isInternalComment }),
    onSuccess: (newComment) => {
      toast.success('Comment posted.');
      setCommentText('');
      queryClient.invalidateQueries({ queryKey: ['request-detail', id] });
    },
    onError: (err: any) => {
      toast.error(err.message || 'Failed to post comment.');
    },
  });

  if (isLoading) {
    return (
      <div className="flex min-h-screen items-center justify-center">
        <Loader2 className="animate-spin text-muted-foreground" size={32} />
      </div>
    );
  }

  if (error || !request) {
    return (
      <div className="container mx-auto p-6 text-center text-destructive">
        Request not found or you do not have permission to view it.
      </div>
    );
  }

  const isHandler = request.current_handler_user_id === user?.id;
  const isStudent = user?.role === 'STUDENT';
  const showActionPanel = isHandler && !isStudent;

  const handleAction = (action: string) => {
    performAction({
      action,
      payload: {
        version: request.version,
        remarks: remarks || undefined,
      },
    });
  };

  return (
    <div className="container mx-auto p-6 space-y-6 max-w-6xl">
      <Link href="/dashboard" className={buttonVariants({ variant: 'ghost', size: 'sm' })}>
        <ArrowLeft size={16} className="mr-1.5" /> Back to Dashboard
      </Link>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Left Column: Request details */}
        <div className="lg:col-span-2 space-y-6">
          <Card className="shadow-md">
            <CardHeader className="flex flex-row items-center justify-between pb-4">
              <div>
                <CardTitle className="text-xl font-bold">{request.request_id}</CardTitle>
                <CardDescription>{request.request_type.name}</CardDescription>
              </div>
              <div className="flex space-x-2">
                <Badge variant="secondary" className={priorityColors[request.priority]}>
                  {request.priority}
                </Badge>
                <Badge variant="secondary" className={statusColors[request.status]}>
                  {request.status.replace(/_/g, ' ')}
                </Badge>
              </div>
            </CardHeader>
            <CardContent className="space-y-4">
              <div>
                <h3 className="text-sm font-semibold text-muted-foreground">Submitted By</h3>
                <p className="text-sm mt-0.5">
                  {request.student.user.first_name} {request.student.user.last_name} ({request.student.student_id})
                </p>
                <p className="text-xs text-muted-foreground">{request.student.department.name}</p>
              </div>

              <Separator />

              <div>
                <h3 className="text-sm font-semibold text-muted-foreground">Form Specifications</h3>
                <div className="grid grid-cols-2 gap-4 mt-2">
                  {Object.entries(request.dynamic_values).map(([key, val]) => (
                    <div key={key} className="bg-muted/40 p-2.5 rounded-md">
                      <span className="text-xs font-medium text-muted-foreground uppercase tracking-wider block">
                        {key.replace(/_/g, ' ')}
                      </span>
                      <span className="text-sm mt-1 block">
                        {typeof val === 'boolean' ? (val ? 'Yes' : 'No') : String(val)}
                      </span>
                    </div>
                  ))}
                </div>
              </div>
            </CardContent>
          </Card>

          {/* AI Executive Summary Card */}
          <Card className="shadow-md border-violet-200/50 bg-gradient-to-br from-background to-violet-50/20 dark:from-background dark:to-violet-950/5">
            <CardHeader className="flex flex-row items-center justify-between pb-3">
              <div>
                <CardTitle className="text-lg font-bold flex items-center gap-2">
                  <Sparkles className="text-violet-500 animate-pulse" size={18} />
                  AI Executive Summary
                </CardTitle>
                <CardDescription className="text-xs">
                  Generate an instant brief of the request details, progress trail, and public discussions.
                </CardDescription>
              </div>
              <Button
                variant="outline"
                size="sm"
                className="border-violet-300/40 text-violet-700 dark:text-violet-300 hover:bg-violet-100/50 dark:hover:bg-violet-950/20 transition-all font-medium text-xs gap-1.5"
                onClick={() => generateSummary()}
                disabled={isSummaryPending}
              >
                {isSummaryPending ? (
                  <>
                    <Loader2 size={13} className="animate-spin" />
                    Generating...
                  </>
                ) : (
                  <>
                    <Sparkles size={13} />
                    {aiSummary ? 'Regenerate' : 'Generate Summary'}
                  </>
                )}
              </Button>
            </CardHeader>
            <CardContent>
              {aiSummary ? (
                <div className="bg-violet-500/5 border border-violet-500/10 rounded-md p-3.5 text-sm text-foreground/90 font-medium leading-relaxed italic">
                  "{aiSummary}"
                </div>
              ) : (
                <p className="text-xs text-muted-foreground italic text-center py-2">
                  No summary generated yet. Click 'Generate Summary' to run Gemini analysis on this request.
                </p>
              )}
            </CardContent>
          </Card>

          {/* Comment Thread */}
          <Card className="shadow-md">
            <CardHeader>
              <CardTitle className="text-lg font-bold">Comments & Communications</CardTitle>
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="space-y-3 max-h-[300px] overflow-y-auto pr-2">
                {request.comments.length === 0 ? (
                  <p className="text-sm text-muted-foreground py-4 text-center">No comments posted yet.</p>
                ) : (
                  request.comments.map((comment: any) => (
                    <div
                      key={comment.id}
                      className={`p-3 rounded-md text-sm border ${
                        comment.is_internal
                          ? 'bg-amber-50/50 border-amber-200 dark:bg-amber-950/20 dark:border-amber-900/30'
                          : 'bg-muted/30 border-muted'
                      }`}
                    >
                      <div className="flex items-center justify-between text-xs text-muted-foreground mb-1">
                        <span className="font-semibold">
                          {comment.author.first_name} {comment.author.last_name} ({comment.author.role})
                        </span>
                        <span>{format(new Date(comment.created_at), 'Pp')}</span>
                      </div>
                      <p className="text-sm text-foreground">{comment.comment_text}</p>
                      {comment.is_internal && (
                        <Badge variant="outline" className="mt-1 text-[10px] uppercase text-amber-600 border-amber-500">
                          Internal
                        </Badge>
                      )}
                    </div>
                  ))
                )}
              </div>

              <div className="border-t pt-4 space-y-3">
                <textarea
                  value={commentText}
                  onChange={(e) => setCommentText(e.target.value)}
                  disabled={isCommentPending}
                  placeholder="Type your comment or communication remarks here..."
                  className="w-full text-sm border rounded-md p-2 focus:outline-none focus:ring-1 focus:ring-primary min-h-[60px] bg-background"
                />
                <div className="flex items-center justify-between">
                  {!isStudent && (
                    <label className="flex items-center space-x-2 text-xs text-muted-foreground cursor-pointer">
                      <input
                        type="checkbox"
                        checked={isInternalComment}
                        onChange={(e) => setIsInternalComment(e.target.checked)}
                      />
                      <span>Internal Comment (visible only to staff)</span>
                    </label>
                  )}
                  <Button
                    onClick={() => addComment()}
                    disabled={!commentText.trim() || isCommentPending}
                    size="sm"
                  >
                    {isCommentPending ? (
                      <Loader2 className="animate-spin" size={14} />
                    ) : (
                      <>
                        <Send size={14} className="mr-1.5" /> Post Comment
                      </>
                    )}
                  </Button>
                </div>
              </div>
            </CardContent>
          </Card>
        </div>

        {/* Right Column: Workflow Actions & Stepper */}
        <div className="space-y-6">
          {showActionPanel && (
            <Card className="border-primary/40 shadow-lg">
              <CardHeader>
                <CardTitle className="text-lg font-bold">Action Controller</CardTitle>
                <CardDescription>Decide the progress of this request.</CardDescription>
              </CardHeader>
              <CardContent className="space-y-4">
                <div className="space-y-1.5">
                  <label htmlFor="remarks" className="text-sm font-medium">Remarks / Reason</label>
                  <textarea
                    id="remarks"
                    value={remarks}
                    onChange={(e) => setRemarks(e.target.value)}
                    disabled={isActionPending}
                    placeholder="Enter approval conditions or rejection reasons..."
                    className="w-full text-sm border rounded-md p-2 focus:outline-none focus:ring-1 focus:ring-primary min-h-[80px] bg-background"
                  />
                </div>

                <div className="grid grid-cols-2 gap-2">
                  <Button
                    onClick={() => handleAction('approve')}
                    disabled={isActionPending}
                    className="bg-emerald-600 hover:bg-emerald-700 text-white"
                  >
                    <CheckCircle2 size={16} className="mr-1.5" /> Approve
                  </Button>
                  <Button
                    onClick={() => handleAction('reject')}
                    disabled={isActionPending}
                    variant="destructive"
                  >
                    <XCircle size={16} className="mr-1.5" /> Reject
                  </Button>
                  <Button
                    onClick={() => handleAction('requestInfo')}
                    disabled={isActionPending}
                    variant="outline"
                  >
                    <HelpCircle size={16} className="mr-1.5" /> Ask Info
                  </Button>
                   {user?.role === 'OFFICE_STAFF' ? (
                    <>
                      <Button
                        onClick={() => handleAction('resolve')}
                        disabled={isActionPending}
                        className="bg-green-600 hover:bg-green-700 text-white col-span-2"
                      >
                        <CheckCircle2 size={16} className="mr-1.5" /> Resolve & Close
                      </Button>
                      <Button
                        onClick={() => handleAction('return')}
                        disabled={isActionPending}
                        variant="outline"
                        className="col-span-2"
                      >
                        <CornerDownLeft size={16} className="mr-1.5" /> Return to Faculty
                      </Button>
                    </>
                  ) : (
                    <Button
                      onClick={() => handleAction('forward')}
                      disabled={isActionPending}
                      variant="outline"
                      className="col-span-2 border-indigo-400 text-indigo-700 dark:text-indigo-300 hover:bg-indigo-50 dark:hover:bg-indigo-950/20"
                    >
                      <Forward size={16} className="mr-1.5" /> Forward to Next Step
                    </Button>
                  )}
                </div>
              </CardContent>
            </Card>
          )}

          {/* Visual Timeline Stepper */}
          <Card className="shadow-md">
            <CardHeader>
              <CardTitle className="text-lg font-bold">Request Trail</CardTitle>
            </CardHeader>
            <CardContent>
              <div className="space-y-6 relative border-l pl-4 ml-2 border-muted">
                {request.histories.map((history: any, idx: number) => (
                  <div key={history.id} className="relative text-sm">
                    <span className="absolute -left-[23px] mt-1 bg-background border border-muted rounded-full w-3.5 h-3.5 flex items-center justify-center">
                      <span className="bg-primary rounded-full w-1.5 h-1.5" />
                    </span>
                    <div className="flex items-center justify-between text-xs text-muted-foreground">
                      <span className="font-semibold text-foreground capitalize">
                        {history.action.replace(/_/g, ' ')}
                      </span>
                      <span>{format(new Date(history.created_at), 'PPP')}</span>
                    </div>
                    <p className="text-xs text-muted-foreground mt-0.5">
                      By {history.action_by.first_name} {history.action_by.last_name} ({history.action_by.role})
                    </p>
                    {history.remarks && (
                      <p className="text-xs italic bg-muted/30 p-1.5 rounded-md mt-1 border">
                        "{history.remarks}"
                      </p>
                    )}
                  </div>
                ))}
              </div>
            </CardContent>
          </Card>
        </div>
      </div>
    </div>
  );
}
