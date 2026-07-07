'use client';

import { useState } from 'react';
import { useQuery, useMutation } from '@tanstack/react-query';
import { useRouter } from 'next/navigation';
import { useForm } from 'react-hook-form';
import { toast } from 'sonner';
import { Loader2, ArrowLeft } from 'lucide-react';
import Link from 'next/link';

import { requestsService, type RequestType } from '@/services/requests.service';
import { Button, buttonVariants } from '@/components/ui/button';
import { Card, CardHeader, CardTitle, CardDescription, CardContent, CardFooter } from '@/components/ui/card';
import { Input } from '@/components/ui/input';

interface FormValues {
  request_type_id: string;
  priority: 'LOW' | 'NORMAL' | 'HIGH' | 'URGENT';
  dynamic_values: Record<string, any>;
}

export default function NewRequestPage() {
  const router = useRouter();
  const [selectedType, setSelectedType] = useState<RequestType | null>(null);

  const { data: requestTypes, isLoading: isLoadingTypes } = useQuery({
    queryKey: ['request-types'],
    queryFn: requestsService.getTypes,
  });

  const { register, handleSubmit, reset, formState: { errors } } = useForm<FormValues>({
    defaultValues: {
      priority: 'NORMAL',
      dynamic_values: {},
    },
  });

  const { mutate: submitRequest, isPending } = useMutation({
    mutationFn: requestsService.create,
    onSuccess: () => {
      toast.success('Your request was submitted successfully!');
      router.push('/requests');
    },
    onError: (err: any) => {
      toast.error(err.message || 'Failed to submit request.');
    },
  });

  const handleTypeChange = (typeIdStr: string) => {
    if (!requestTypes) return;
    const type = requestTypes.find((t) => t.id === parseInt(typeIdStr, 10)) || null;
    setSelectedType(type);
    reset({
      request_type_id: typeIdStr,
      priority: 'NORMAL',
      dynamic_values: {},
    });
  };

  const onSubmit = (values: FormValues) => {
    if (!selectedType) return;
    submitRequest({
      request_type_id: parseInt(values.request_type_id, 10),
      priority: values.priority,
      dynamic_values: values.dynamic_values,
      attachments: [], // attachments can be linked in subsequent phases
    });
  };

  if (isLoadingTypes) {
    return (
      <div className="flex min-h-screen items-center justify-center">
        <Loader2 className="animate-spin text-muted-foreground" size={32} />
      </div>
    );
  }

  return (
    <div className="container mx-auto p-6 space-y-6 max-w-2xl">
      <Link href="/requests" className={buttonVariants({ variant: 'ghost', size: 'sm' })}>
        <ArrowLeft size={16} className="mr-1.5" /> Back to list
      </Link>

      <Card className="shadow-lg">
        <CardHeader>
          <CardTitle className="text-2xl font-bold">New Academic Request</CardTitle>
          <CardDescription>Select a request template type and complete the required fields.</CardDescription>
        </CardHeader>
        <CardContent>
          <form onSubmit={handleSubmit(onSubmit)} className="space-y-6">
            {/* Template Selector */}
            <div className="space-y-1.5">
              <label htmlFor="request_type_id" className="text-sm font-medium">
                Request Type
              </label>
              <select
                id="request_type_id"
                disabled={isPending}
                className="flex h-9 w-full rounded-md border border-input bg-transparent px-3 py-1 text-sm shadow-sm transition-colors focus-visible:outline-none focus-visible:ring-1 focus-visible:ring-ring disabled:cursor-not-allowed disabled:opacity-50"
                {...register('request_type_id', {
                  required: true,
                  onChange: (e) => handleTypeChange(e.target.value),
                })}
              >
                <option value="">-- Choose request template --</option>
                {requestTypes?.map((t) => (
                  <option key={t.id} value={t.id}>
                    {t.name}
                  </option>
                ))}
              </select>
            </div>

            {selectedType && (
              <>
                {/* Priority Selector */}
                <div className="space-y-1.5">
                  <label htmlFor="priority" className="text-sm font-medium">
                    Priority Level
                  </label>
                  <select
                    id="priority"
                    disabled={isPending}
                    className="flex h-9 w-full rounded-md border border-input bg-transparent px-3 py-1 text-sm shadow-sm transition-colors focus-visible:outline-none focus-visible:ring-1 focus-visible:ring-ring"
                    {...register('priority')}
                  >
                    <option value="LOW">Low</option>
                    <option value="NORMAL">Normal</option>
                    <option value="HIGH">High</option>
                    <option value="URGENT">Urgent</option>
                  </select>
                </div>

                {/* Dynamic Fields */}
                <div className="space-y-4 border-t pt-4">
                  <h3 className="text-sm font-semibold tracking-wide uppercase text-muted-foreground">
                    Required Details
                  </h3>
                  {((selectedType.dynamic_schema as any)?.fields || []).map((field: any) => (
                    <div key={field.name} className="space-y-1.5">
                      <label htmlFor={`field-${field.name}`} className="text-sm font-medium">
                        {field.label} {field.required && <span className="text-destructive">*</span>}
                      </label>
                      <Input
                        id={`field-${field.name}`}
                        type={field.type === 'date' ? 'date' : field.type === 'number' ? 'number' : 'text'}
                        disabled={isPending}
                        placeholder={`Enter ${field.label.toLowerCase()}`}
                        {...register(`dynamic_values.${field.name}`, {
                          required: field.required ? `${field.label} is required` : false,
                        })}
                      />
                    </div>
                  ))}
                </div>
              </>
            )}

            <Button
              id="submit-request-btn"
              type="submit"
              className="w-full"
              disabled={!selectedType || isPending}
            >
              {isPending ? (
                <>
                  <Loader2 size={16} className="mr-2 animate-spin" /> Submitting...
                </>
              ) : (
                'Submit Application'
              )}
            </Button>
          </form>
        </CardContent>
      </Card>
    </div>
  );
}
