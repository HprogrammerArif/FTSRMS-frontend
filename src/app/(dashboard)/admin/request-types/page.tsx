'use client';

import { useState } from 'react';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { toast } from 'sonner';
import { Loader2, Plus, Power, PowerOff } from 'lucide-react';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { z } from 'zod';

import { adminService, type RequestTypeAdmin } from '@/services/admin.service';
import { Card, CardHeader, CardTitle, CardDescription, CardContent } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Badge } from '@/components/ui/badge';
import {
  Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger,
} from '@/components/ui/dialog';
import { Label } from '@/components/ui/label';
import { Textarea } from '@/components/ui/textarea';

const schema = z.object({
  name: z.string().min(1, 'Name is required'),
  code: z.string().min(1, 'Code is required').regex(/^[A-Z0-9_]+$/, 'Code must be uppercase alphanumeric'),
  description: z.string().optional(),
});

type FormData = z.infer<typeof schema>;

export default function RequestTypesPage() {
  const qc = useQueryClient();
  const [open, setOpen] = useState(false);

  const { data: types, isLoading } = useQuery({
    queryKey: ['admin-request-types'],
    queryFn: adminService.listRequestTypes,
  });

  const { register, handleSubmit, reset, formState: { errors } } = useForm<FormData>({
    resolver: zodResolver(schema),
  });

  const { mutate: toggle } = useMutation({
    mutationFn: ({ id, is_active }: { id: number; is_active: boolean }) =>
      adminService.toggleRequestType(id, is_active),
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: ['admin-request-types'] });
    },
    onError: (err: any) => toast.error(err.message || 'Failed to update'),
  });

  const { mutate: create, isPending } = useMutation({
    mutationFn: (data: FormData) =>
      adminService.listRequestTypes().then(() =>
        fetch(`${process.env.NEXT_PUBLIC_API_URL}/admin/request-types`, {
          method: 'POST',
          headers: { 'Content-Type': 'application/json', Authorization: `Bearer ${localStorage.getItem('accessToken')}` },
          body: JSON.stringify(data),
        })
      ),
    onSuccess: () => {
      toast.success('Request type created');
      qc.invalidateQueries({ queryKey: ['admin-request-types'] });
      reset();
      setOpen(false);
    },
    onError: (err: any) => toast.error(err.message || 'Failed to create'),
  });

  return (
    <div className="container mx-auto p-6 space-y-6 max-w-5xl">
      <div className="flex items-start justify-between">
        <div>
          <h1 className="text-3xl font-bold tracking-tight">Request Types</h1>
          <p className="text-muted-foreground text-sm">Configure which service request types students can submit.</p>
        </div>
        <Dialog open={open} onOpenChange={setOpen}>
          <DialogTrigger render={<Button className="flex gap-2"><Plus size={14} /> New Type</Button>} />
          <DialogContent>
            <DialogHeader>
              <DialogTitle>Create Request Type</DialogTitle>
            </DialogHeader>
            <form
              onSubmit={handleSubmit((d) => create(d))}
              className="space-y-4 mt-2"
            >
              <div className="space-y-1">
                <Label>Name</Label>
                <Input placeholder="e.g. Transcript Request" {...register('name')} />
                {errors.name && <p className="text-xs text-destructive">{errors.name.message}</p>}
              </div>
              <div className="space-y-1">
                <Label>Code</Label>
                <Input placeholder="e.g. TRANSCRIPT_REQ" {...register('code')} />
                {errors.code && <p className="text-xs text-destructive">{errors.code.message}</p>}
              </div>
              <div className="space-y-1">
                <Label>Description (optional)</Label>
                <Textarea placeholder="Brief description..." rows={3} {...register('description')} />
              </div>
              <div className="flex justify-end gap-2 pt-2">
                <Button variant="outline" type="button" onClick={() => setOpen(false)}>Cancel</Button>
                <Button type="submit" disabled={isPending}>
                  {isPending && <Loader2 size={14} className="animate-spin mr-1" />} Create
                </Button>
              </div>
            </form>
          </DialogContent>
        </Dialog>
      </div>

      {isLoading ? (
        <div className="flex justify-center py-12">
          <Loader2 className="animate-spin text-muted-foreground" size={28} />
        </div>
      ) : !types || types.length === 0 ? (
        <Card>
          <CardContent className="py-12 text-center text-sm text-muted-foreground">
            No request types configured yet.
          </CardContent>
        </Card>
      ) : (
        <div className="grid gap-3">
          {types.map((type) => (
            <Card key={type.id} className="shadow-sm">
              <CardContent className="p-4 flex items-center justify-between">
                <div className="flex items-center gap-4">
                  <Badge variant="outline" className="font-mono text-xs tracking-wide">{type.code}</Badge>
                  <div>
                    <p className="font-semibold text-sm">{type.name}</p>
                    {type.description && (
                      <p className="text-xs text-muted-foreground mt-0.5 max-w-lg">{type.description}</p>
                    )}
                  </div>
                </div>
                <div className="flex items-center gap-3">
                  <Badge
                    variant="secondary"
                    className={type.is_active
                      ? 'bg-emerald-100 text-emerald-800 dark:bg-emerald-900/30 dark:text-emerald-300'
                      : 'bg-zinc-100 text-zinc-500'}
                  >
                    {type.is_active ? 'Active' : 'Disabled'}
                  </Badge>
                  <Button
                    variant="ghost"
                    size="sm"
                    className="h-8 gap-1 text-xs"
                    onClick={() => toggle({ id: type.id, is_active: !type.is_active })}
                  >
                    {type.is_active ? <><PowerOff size={12} /> Disable</> : <><Power size={12} /> Enable</>}
                  </Button>
                </div>
              </CardContent>
            </Card>
          ))}
        </div>
      )}
    </div>
  );
}
