import AppearanceSettings from "./appearance-settings";
import SecuritySettings from "./security-settings";

/** The same settings for every role */
export default function SettingsPage() {
    return (
        <main className="mx-auto max-w-4xl space-y-6 px-4 py-6 sm:px-6 lg:px-8">
            <div>
                <h1 className="text-2xl font-bold tracking-tight text-foreground">Settings</h1>
                <p className="mt-1 text-sm text-muted-foreground">
                    Keep your account secure and choose how the portal looks.
                </p>
            </div>

            <SecuritySettings />
            <AppearanceSettings />
        </main>
    );
}
