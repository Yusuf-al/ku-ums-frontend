import type { ReactNode } from "react";

import AppearanceSettings from "./appearance-settings";
import SecuritySettings from "./security-settings";

/** The same settings for every role. `extra` is a section that only one role has */
export default function SettingsPage({ extra }: { extra?: ReactNode }) {
    return (
        <main className="space-y-6">
            <div>
                <h1 className="text-2xl font-bold tracking-tight text-foreground">Settings</h1>
                <p className="mt-1 text-sm text-muted-foreground">
                    Keep your account secure and choose how the portal looks.
                </p>
            </div>

            <SecuritySettings />
            <AppearanceSettings />
            {extra}
        </main>
    );
}
