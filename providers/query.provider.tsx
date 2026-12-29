
"use client";

import {
  QueryCache,
  QueryClient,
  QueryClientProvider,
} from "@tanstack/react-query";
import { isServer } from "@tanstack/react-query";
import { ReactNode } from "react";

const AUTH_KEY = "auth-user";

function makeQueryClient() {
  const queryClient: QueryClient = new QueryClient({
    // A 401 here means the session could not be renewed, e.g. after "Log out other
    // devices". Checking the user again lets AuthGuard open the login page.
    queryCache: new QueryCache({
      onError: (error, query) => {
        const isLoggedOut = (error as { status?: number }).status === 401;
        if (isLoggedOut && query.queryKey[0] !== AUTH_KEY) {
          void queryClient.invalidateQueries({ queryKey: [AUTH_KEY] });
        }
      },
    }),
    defaultOptions: {
      queries: {
        staleTime: 60 * 1000, // 1 minute
      },
    },
  });

  return queryClient;
}

let browserQueryClient: QueryClient | undefined = undefined;

function getQueryClient() {
  if (isServer) {
    return makeQueryClient();
  }

  if (!browserQueryClient) {
    browserQueryClient = makeQueryClient();
  }

  return browserQueryClient;
}

function QueryProvider({ children }: { children: ReactNode }) {
  const queryClient = getQueryClient();

  return (
    <QueryClientProvider client={queryClient}>
      {children}
    </QueryClientProvider>
  );
}

export default QueryProvider;
