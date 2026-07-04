'use client';

import { useEffect, useState } from 'react';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { Bell, Check, Loader2 } from 'lucide-react';
import { io, Socket } from 'socket.io-client';

import { useAuthStore } from '@/stores/auth.store';
import { notificationsService } from '@/services/notifications.service';
import { Button } from '@/components/ui/button';
import { Card, CardHeader, CardTitle, CardContent } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { format } from 'date-fns';

export default function NotificationBell() {
  const queryClient = useQueryClient();
  const accessToken = useAuthStore((s) => s.accessToken);
  const [isOpen, setIsOpen] = useState(false);

  // 1. Query notifications
  const { data: notifications, isLoading } = useQuery({
    queryKey: ['notifications-recent'],
    queryFn: () => notificationsService.list({ limit: 5 }),
    enabled: !!accessToken,
  });

  const { data: unreadCount = 0 } = useQuery({
    queryKey: ['notifications-unread-count'],
    queryFn: () => notificationsService.unreadCount(),
    enabled: !!accessToken,
  });

  const { mutate: markRead } = useMutation({
    mutationFn: (id: string) => notificationsService.markRead(id),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['notifications-recent'] });
      queryClient.invalidateQueries({ queryKey: ['notifications-unread-count'] });
    },
  });

  const { mutate: markAllRead } = useMutation({
    mutationFn: () => notificationsService.markAllRead(),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['notifications-recent'] });
      queryClient.invalidateQueries({ queryKey: ['notifications-unread-count'] });
    },
  });

  // 2. Hook up real-time Socket.io
  useEffect(() => {
    if (!accessToken) return;

    // Connect to WebSocket API Server
    const socket = io('http://localhost:5001', {
      auth: { token: accessToken },
    });

    socket.on('connect', () => {
      console.log('connected to notification socket');
    });

    socket.on('notification:new', (notif) => {
      // Invalidate queries to fetch fresh notifications
      queryClient.invalidateQueries({ queryKey: ['notifications-recent'] });
      queryClient.invalidateQueries({ queryKey: ['notifications-unread-count'] });
    });

    return () => {
      socket.disconnect();
    };
  }, [accessToken, queryClient]);

  return (
    <div className="relative">
      <Button
        variant="ghost"
        size="icon"
        onClick={() => setIsOpen((prev) => !prev)}
        className="relative rounded-full"
      >
        <Bell size={20} />
        {unreadCount > 0 && (
          <Badge className="absolute -top-1 -right-1 h-5 w-5 rounded-full bg-red-600 hover:bg-red-700 text-white flex items-center justify-center p-0 text-[10px] border-2 border-background">
            {unreadCount}
          </Badge>
        )}
      </Button>

      {isOpen && (
        <Card className="absolute right-0 mt-2 w-80 shadow-xl border z-50">
          <CardHeader className="flex flex-row items-center justify-between pb-2 border-b space-y-0">
            <CardTitle className="text-sm font-bold">Notifications</CardTitle>
            {unreadCount > 0 && (
              <Button
                variant="ghost"
                size="sm"
                onClick={() => markAllRead()}
                className="text-xs h-7 text-primary hover:text-primary/95"
              >
                Mark all read
              </Button>
            )}
          </CardHeader>
          <CardContent className="p-0">
            {isLoading ? (
              <div className="flex justify-center items-center py-8">
                <Loader2 className="animate-spin text-muted-foreground" size={20} />
              </div>
            ) : !notifications || notifications.data.length === 0 ? (
              <p className="text-sm text-center py-8 text-muted-foreground">You have no notifications.</p>
            ) : (
              <div className="divide-y max-h-72 overflow-y-auto">
                {notifications.data.map((notif) => (
                  <div
                    key={notif.id}
                    className={`p-3 text-xs flex justify-between gap-2 transition-colors ${
                      notif.is_read ? 'bg-background' : 'bg-muted/40 font-medium'
                    }`}
                  >
                    <div className="space-y-1">
                      <p className="text-foreground">{notif.message}</p>
                      <span className="text-[10px] text-muted-foreground">
                        {format(new Date(notif.created_at), 'Pp')}
                      </span>
                    </div>
                    {!notif.is_read && (
                      <Button
                        size="icon"
                        variant="ghost"
                        onClick={() => markRead(notif.id)}
                        className="h-6 w-6 rounded-full flex-shrink-0 text-muted-foreground hover:text-primary"
                      >
                        <Check size={12} />
                      </Button>
                    )}
                  </div>
                ))}
              </div>
            )}
          </CardContent>
        </Card>
      )}
    </div>
  );
}
