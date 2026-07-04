'use client';

import { useState } from 'react';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { toast } from 'sonner';
import { Loader2, Plus, Trash2, CheckSquare, Square, Calendar } from 'lucide-react';
import { format } from 'date-fns';

import { productivityService, type PersonalTaskItem } from '@/services/productivity.service';
import { Card, CardHeader, CardTitle, CardDescription, CardContent } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Badge } from '@/components/ui/badge';

export default function TasksPage() {
  const queryClient = useQueryClient();
  const [newTitle, setNewTitle] = useState('');
  const [newCategory, setNewCategory] = useState<PersonalTaskItem['category']>('GENERAL');

  // Fetch tasks
  const { data: tasks, isLoading } = useQuery({
    queryKey: ['personal-tasks'],
    queryFn: productivityService.getTasks,
  });

  // Mutators
  const { mutate: createTask, isPending: isCreating } = useMutation({
    mutationFn: () => productivityService.createTask({ title: newTitle, category: newCategory }),
    onSuccess: () => {
      toast.success('Task created successfully');
      setNewTitle('');
      queryClient.invalidateQueries({ queryKey: ['personal-tasks'] });
    },
    onError: (err: any) => {
      toast.error(err.message || 'Failed to create task');
    },
  });

  const { mutate: updateStatus } = useMutation({
    mutationFn: ({ id, status }: { id: string; status: 'PENDING' | 'COMPLETED' }) =>
      productivityService.updateTask(id, { status }),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['personal-tasks'] });
    },
  });

  const { mutate: deleteTask } = useMutation({
    mutationFn: (id: string) => productivityService.deleteTask(id),
    onSuccess: () => {
      toast.success('Task deleted');
      queryClient.invalidateQueries({ queryKey: ['personal-tasks'] });
    },
  });

  const handleCreateSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newTitle.trim()) return;
    createTask();
  };

  if (isLoading) {
    return (
      <div className="flex min-h-screen items-center justify-center">
        <Loader2 className="animate-spin text-muted-foreground" size={32} />
      </div>
    );
  }

  const pendingTasks = tasks?.filter((t) => t.status === 'PENDING') || [];
  const completedTasks = tasks?.filter((t) => t.status === 'COMPLETED') || [];

  return (
    <div className="container mx-auto p-6 space-y-6 max-w-4xl">
      <div>
        <h1 className="text-3xl font-bold tracking-tight">Faculty Task Checklist</h1>
        <p className="text-muted-foreground text-sm">Organize and monitor your grading, advising, and research deadlines.</p>
      </div>

      <div className="grid gap-6 md:grid-cols-3">
        {/* Quick Add Form */}
        <Card className="md:col-span-1 shadow-md h-fit">
          <CardHeader>
            <CardTitle className="text-lg font-semibold">Add New Task</CardTitle>
            <CardDescription>Create quick reminders.</CardDescription>
          </CardHeader>
          <CardContent>
            <form onSubmit={handleCreateSubmit} className="space-y-4">
              <div className="space-y-1.5">
                <label htmlFor="task-title" className="text-sm font-medium">Task Title</label>
                <Input
                  id="task-title"
                  value={newTitle}
                  onChange={(e) => setNewTitle(e.target.value)}
                  placeholder="e.g. Grade Final Exams"
                  disabled={isCreating}
                />
              </div>

              <div className="space-y-1.5">
                <label htmlFor="category-select" className="text-sm font-medium">Category</label>
                <select
                  id="category-select"
                  value={newCategory}
                  onChange={(e) => setNewCategory(e.target.value as any)}
                  className="flex h-9 w-full rounded-md border border-input bg-transparent px-3 py-1 text-sm shadow-sm focus:outline-none"
                >
                  <option value="GENERAL">General</option>
                  <option value="GRADING">Grading</option>
                  <option value="MEETING">Meeting</option>
                  <option value="ADVISING">Advising</option>
                  <option value="RESEARCH">Research</option>
                </select>
              </div>

              <Button type="submit" className="w-full" disabled={!newTitle.trim() || isCreating}>
                {isCreating ? <Loader2 className="animate-spin" size={14} /> : <><Plus size={14} className="mr-1" /> Add Task</>}
              </Button>
            </form>
          </CardContent>
        </Card>

        {/* Task Columns */}
        <div className="md:col-span-2 space-y-6">
          <Card className="shadow-md">
            <CardHeader className="pb-3 border-b">
              <CardTitle className="text-lg font-semibold flex items-center justify-between">
                <span>Active Tasks</span>
                <Badge variant="secondary">{pendingTasks.length}</Badge>
              </CardTitle>
            </CardHeader>
            <CardContent className="divide-y p-0">
              {pendingTasks.length === 0 ? (
                <p className="text-sm text-center py-8 text-muted-foreground">All caught up! No active tasks.</p>
              ) : (
                pendingTasks.map((task) => (
                  <div key={task.id} className="p-4 flex items-center justify-between hover:bg-muted/10 transition-colors">
                    <div className="flex items-center space-x-3">
                      <button
                        onClick={() => updateStatus({ id: task.id, status: 'COMPLETED' })}
                        className="text-muted-foreground hover:text-primary transition-colors"
                      >
                        <Square size={18} />
                      </button>
                      <div>
                        <p className="text-sm font-medium">{task.title}</p>
                        <div className="flex items-center space-x-2 mt-1">
                          <Badge variant="outline" className="text-[10px] uppercase font-semibold">
                            {task.category}
                          </Badge>
                          {task.due_date && (
                            <span className="text-[10px] text-muted-foreground flex items-center">
                              <Calendar size={10} className="mr-1" />
                              {format(new Date(task.due_date), 'PPP')}
                            </span>
                          )}
                        </div>
                      </div>
                    </div>
                    <Button variant="ghost" size="icon" onClick={() => deleteTask(task.id)} className="text-muted-foreground hover:text-destructive h-8 w-8">
                      <Trash2 size={14} />
                    </Button>
                  </div>
                ))
              )}
            </CardContent>
          </Card>

          {/* Completed stack */}
          {completedTasks.length > 0 && (
            <Card className="shadow-md opacity-75">
              <CardHeader className="pb-3 border-b">
                <CardTitle className="text-sm font-medium text-muted-foreground flex items-center justify-between">
                  <span>Completed Tasks</span>
                  <Badge variant="outline">{completedTasks.length}</Badge>
                </CardTitle>
              </CardHeader>
              <CardContent className="divide-y p-0">
                {completedTasks.map((task) => (
                  <div key={task.id} className="p-3.5 flex items-center justify-between hover:bg-muted/10 transition-colors">
                    <div className="flex items-center space-x-3">
                      <button
                        onClick={() => updateStatus({ id: task.id, status: 'PENDING' })}
                        className="text-primary hover:text-muted-foreground transition-colors"
                      >
                        <CheckSquare size={18} />
                      </button>
                      <div>
                        <p className="text-sm line-through text-muted-foreground font-medium">{task.title}</p>
                        <Badge variant="outline" className="text-[9px] uppercase mt-1 opacity-70">
                          {task.category}
                        </Badge>
                      </div>
                    </div>
                    <Button variant="ghost" size="icon" onClick={() => deleteTask(task.id)} className="text-muted-foreground hover:text-destructive h-8 w-8">
                      <Trash2 size={14} />
                    </Button>
                  </div>
                ))}
              </CardContent>
            </Card>
          )}
        </div>
      </div>
    </div>
  );
}
