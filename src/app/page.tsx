import Link from 'next/link';
import { buttonVariants } from '@/components/ui/button';
import { Card, CardHeader, CardTitle, CardDescription, CardContent } from '@/components/ui/card';

export default function Home() {
  return (
    <div className="flex min-h-screen flex-col items-center justify-center p-6 bg-muted/30">
      <Card className="w-full max-w-xl shadow-xl">
        <CardHeader className="space-y-1 text-center">
          <CardTitle className="text-3xl font-bold tracking-tight">FTSRMS</CardTitle>
          <CardDescription className="text-base">
            Faculty Task & Student Request Management System
          </CardDescription>
        </CardHeader>
        <CardContent className="grid gap-6">
          <p className="text-center text-muted-foreground text-sm">
            Welcome to the unified portal for managing student academic requests, tracking faculty workflows, and administrative compliance.
          </p>
          <div className="grid grid-cols-2 gap-4">
            <Link
              href="/login"
              className={buttonVariants({ size: 'lg', className: 'w-full text-center' })}
            >
              Login Portal
            </Link>
            <a
              href="/docs/README.md"
              target="_blank"
              rel="noopener noreferrer"
              className={buttonVariants({
                variant: 'outline',
                size: 'lg',
                className: 'w-full text-center',
              })}
            >
              Documentation
            </a>
          </div>
        </CardContent>
      </Card>
    </div>
  );
}
