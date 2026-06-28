import React, { type ReactNode } from 'react';
import type { AppProps } from 'next/app';
import { ApolloProvider } from '@apollo/client';
import client from '@/lib/apollo';
import { AuthProvider } from '@/context/AuthContext';
import { SocketProvider } from '@/context/SocketContext';
import { Layout } from '@/components/layout/Layout';
import { ToastProvider } from '@/components/ui/Toast';
import '@/styles/globals.css';

export default function App({ Component, pageProps }: AppProps) {
  return (
    <ApolloProvider client={client}>
      <AuthProvider>
        <SocketProvider>
          <Layout>
            <ToastProvider />
            <Component {...pageProps} />
          </Layout>
        </SocketProvider>
      </AuthProvider>
    </ApolloProvider>
  );
}
