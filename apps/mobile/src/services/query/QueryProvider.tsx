import React, { useEffect } from 'react';
import { QueryClientProvider } from '@tanstack/react-query';
import { onAuthSessionExpired } from '../http/refreshManager';
import { appQueryClient } from './queryClient';

interface QueryProviderProps {
  children: React.ReactNode;
}

export function QueryProvider({ children }: QueryProviderProps) {
  useEffect(() => {
    const unsubscribe = onAuthSessionExpired(() => {
      appQueryClient.removeQueries({ queryKey: ['auth'] });
      appQueryClient.removeQueries({ queryKey: ['user'] });
    });
    return unsubscribe;
  }, []);

  return (
    <QueryClientProvider client={appQueryClient}>
      {children}
    </QueryClientProvider>
  );
}
