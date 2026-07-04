'use client';

import { Suspense } from 'react';
import { useSearchParams } from 'next/navigation';
import { useQuery } from '@tanstack/react-query';
import { Loader2, Search, ArrowRight, Calendar, User, CornerRightDown } from 'lucide-react';
import Link from 'next/link';
import { format } from 'date-fns';

import { requestsService } from '@/services/requests.service';
import { Card, CardHeader, CardTitle, CardContent } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { buttonVariants } from '@/components/ui/button';

const STATUS_COLORS: Record<string, string> = {
  SUBMITTED:          'bg-blue-100 text-blue-800 dark:bg-blue-900/30 dark:text-blue-300',
  UNDER_REVIEW:       'bg-amber-100 text-amber-800 dark:bg-amber-900/30 dark:text-amber-300',
  FORWARDED:          'bg-indigo-100 text-indigo-800 dark:bg-indigo-900/30 dark:text-indigo-300',
  WAITING_FOR_STUDENT:'bg-red-100 text-red-800 dark:bg-red-900/30 dark:text-red-300',
  APPROVED:           'bg-emerald-100 text-emerald-800 dark:bg-emerald-900/30 dark:text-emerald-300',
  REJECTED:           'bg-rose-100 text-rose-800 dark:bg-rose-900/30 dark:text-rose-300',
  COMPLETED:          'bg-green-100 text-green-800 dark:bg-green-900/30 dark:text-green-300',
  ARCHIVED:           'bg-zinc-100 text-zinc-800 dark:bg-zinc-800 dark:text-zinc-300',
};

const PRIORITY_COLORS: Record<string, string> = {
  LOW:    'bg-zinc-100 text-zinc-800',
  NORMAL: 'bg-blue-100 text-blue-800',
  HIGH:   'bg-orange-100 text-orange-800',
  URGENT: 'bg-red-100 text-red-800',
};

function SearchResultsContent() {
  const searchParams = useSearchParams();
  const query = searchParams.get('q') || '';

  const { data: results, isLoading } = useQuery({
    queryKey: ['requests-search', query],
    queryFn: () => requestsService.search(query),
    enabled: !!query,
  });

  if (!query) {
    return (
      <div className="flex flex-col items-center justify-center py-20 space-y-4">
        <Search className="text-muted-foreground animate-bounce" size={48} />
        <p className="text-muted-foreground text-sm font-medium">Please enter a search query in the header bar.</p>
      </div>
    );
  }

  if (isLoading) {
    return (
      <div className="flex justify-center py-24">
        <div className="flex flex-col items-center space-y-3">
          <Loader2 className="animate-spin text-muted-foreground" size={32} />
          <span className="text-xs text-muted-foreground">Scanning database...</span>
        </div>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between pb-2 border-b">
        <h2 className="text-sm font-semibold text-muted-foreground">
          Showing {results?.length || 0} result(s) for "{query}"
        </h2>
      </div>

      {!results || results.length === 0 ? (
        <Card className="shadow-md py-16 text-center">
          <CardContent className="space-y-3">
            <Search className="mx-auto text-muted-foreground/60" size={36} />
            <p className="text-sm font-semibold">No requests found</p>
            <p className="text-xs text-muted-foreground max-w-sm mx-auto">
              We couldn't find any request ID, status, priority, request type, or student matching your query.
            </p>
          </CardContent>
        </Card>
      ) : (
        <div className="grid gap-4">
          {results.map((request: any) => (
            <Card key={request.id} className="shadow-sm border border-muted hover:border-primary/30 transition-all">
              <CardContent className="p-5 flex flex-col md:flex-row items-start md:items-center justify-between gap-4">
                <div className="space-y-1.5 flex-1">
                  <div className="flex flex-wrap items-center gap-2">
                    <span className="font-mono text-sm font-bold tracking-tight text-primary">
                      {request.request_id}
                    </span>
                    <Badge variant="secondary" className={`${STATUS_COLORS[request.status] ?? ''} text-[10px] font-semibold uppercase`}>
                      {request.status.replace(/_/g, ' ')}
                    </Badge>
                    <Badge variant="secondary" className={`${PRIORITY_COLORS[request.priority] ?? ''} text-[10px] font-semibold uppercase`}>
                      {request.priority}
                    </Badge>
                  </div>

                  <p className="font-semibold text-sm">{request.request_type.name}</p>

                  <div className="flex flex-wrap items-center gap-x-4 gap-y-1 text-xs text-muted-foreground">
                    <span className="flex items-center gap-1">
                      <User size={13} />
                      {request.student.user.first_name} {request.student.user.last_name} ({request.student.student_id})
                    </span>
                    <span className="flex items-center gap-1">
                      <Calendar size={13} />
                      {format(new Date(request.created_at), 'PPP')}
                    </span>
                  </div>
                </div>

                <div className="flex items-center">
                  <Link
                    href={`/requests/${request.id}`}
                    className={buttonVariants({ variant: 'ghost', size: 'sm', className: 'text-xs font-semibold gap-1.5' })}
                  >
                    View Details <ArrowRight size={13} />
                  </Link>
                </div>
              </CardContent>
            </Card>
          ))}
        </div>
      )}
    </div>
  );
}

export default function SearchPage() {
  return (
    <div className="container mx-auto p-6 space-y-6 max-w-5xl">
      <div>
        <h1 className="text-3xl font-bold tracking-tight">Search Results</h1>
        <p className="text-muted-foreground text-sm">Semantic & keyword database search across all requests.</p>
      </div>

      <Suspense fallback={
        <div className="flex justify-center py-24">
          <Loader2 className="animate-spin text-muted-foreground" size={32} />
        </div>
      }>
        <SearchResultsContent />
      </Suspense>
    </div>
  );
}
