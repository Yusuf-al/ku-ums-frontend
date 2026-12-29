"use client";

import { useState, type ReactNode } from "react";
import { Moon, Palette, Sun } from "lucide-react";
import { useTheme } from "next-themes";

import SectionCard from "@/components/shared/profile/section-card";
import { getTextSize, setTextSize, TEXT_SIZES, type TextSize } from "@/lib/textSize";

const THEMES = [
    { value: "light", label: "Light", icon: Sun },
    { value: "dark", label: "Dark", icon: Moon },
] as const;

interface ChoiceProps {
    name: string;
    checked: boolean;
    onSelect: () => void;
    label: string;
    children: ReactNode;
}

function Choice({ name, checked, onSelect, label, children }: ChoiceProps) {
    return (
        <label className="flex cursor-pointer flex-col items-center gap-2 rounded-lg border border-border px-3 py-4 text-muted-foreground transition-colors hover:border-primary/40 has-checked:border-primary has-checked:bg-secondary has-checked:text-primary has-focus-visible:ring-[3px] has-focus-visible:ring-ring/40">
            <input
                type="radio"
                name={name}
                checked={checked}
                onChange={onSelect}
                className="sr-only"
            />
            <span className="flex h-7 items-center" aria-hidden>
                {children}
            </span>
            <span className="text-center text-sm font-medium">{label}</span>
        </label>
    );
}

export default function AppearanceSettings() {
    // Settings are shown only after the login check in the browser, so the saved
    // values are known on the first render
    const { theme, setTheme } = useTheme();
    const [size, setSize] = useState<TextSize>(getTextSize);

    return (
        <SectionCard
            icon={Palette}
            title="Appearance"
            description="Saved on this device and applied right away"
        >
            <div className="space-y-6">
                <fieldset>
                    <legend className="mb-3 text-sm font-semibold text-foreground">Mode</legend>
                    <div className="grid max-w-md grid-cols-2 gap-3">
                        {THEMES.map(({ value, label, icon: Icon }) => (
                            <Choice
                                key={value}
                                name="theme"
                                label={label}
                                checked={theme === value}
                                onSelect={() => setTheme(value)}
                            >
                                <Icon className="size-5" />
                            </Choice>
                        ))}
                    </div>
                </fieldset>

                <fieldset>
                    <legend className="mb-3 text-sm font-semibold text-foreground">Text size</legend>
                    <div className="grid grid-cols-2 gap-3 sm:grid-cols-4">
                        {TEXT_SIZES.map(({ value, label, sample }) => (
                            <Choice
                                key={value}
                                name="text-size"
                                label={label}
                                checked={size === value}
                                onSelect={() => {
                                    setTextSize(value);
                                    setSize(value);
                                }}
                            >
                                <span className={`font-semibold ${sample}`}>Aa</span>
                            </Choice>
                        ))}
                    </div>
                </fieldset>
            </div>
        </SectionCard>
    );
}
