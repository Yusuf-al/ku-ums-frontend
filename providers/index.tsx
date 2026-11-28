"use client";

import { ReactNode } from "react";
import QueryProvider from "./query.provider";
import { AuthProvider } from "@/context/auth.context";



function Providers({ children }: { children: ReactNode }) {
    return (

        <QueryProvider>
            <AuthProvider>
                {children}
            </AuthProvider>
        </QueryProvider>

    );
}

export default Providers;