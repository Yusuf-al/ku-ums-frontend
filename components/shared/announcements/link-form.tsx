"use client";

import { useState } from "react";
import type { ChainedCommands, Editor } from "@tiptap/react";

import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";

const SCHEME = /^(https?:|mailto:|tel:)/i;

/** "ku.ac.bd" -> "https://ku.ac.bd", null when it is not an address */
const toUrl = (value: string) => {
    const text = value.trim();
    const url = SCHEME.test(text) ? text : `https://${text}`;
    return text && !/\s/.test(text) && URL.canParse(url) ? url : null;
};

interface Props {
    editor: Editor;
    /** Starts a change in the text */
    run: () => ChainedCommands;
    onDone: () => void;
}

/** Adds, changes or removes the link at the cursor */
export default function LinkForm({ editor, run, onDone }: Props) {
    const current = (editor.getAttributes("link").href as string | undefined) ?? "";
    const [value, setValue] = useState(current);
    const url = toUrl(value);

    const save = () => {
        if (!url) return;
        const chain = run().extendMarkRange("link");

        if (editor.state.selection.empty && !current) {
            // Nothing is selected, so the address becomes the text
            chain
                .insertContent({ type: "text", text: value.trim(), marks: [{ type: "link", attrs: { href: url } }] })
                .run();
        } else {
            chain.setLink({ href: url }).run();
        }
        onDone();
    };

    return (
        <form
            className="space-y-3"
            onSubmit={(event) => {
                event.preventDefault();
                save();
            }}
        >
            <label className="block text-sm font-medium">
                Web address
                <Input
                    autoFocus
                    value={value}
                    onChange={(event) => setValue(event.target.value)}
                    placeholder="https://ku.ac.bd"
                    className="mt-1.5 font-normal"
                />
            </label>
            <div className="flex justify-end gap-2">
                {current && (
                    <Button
                        variant="danger"
                        size="sm"
                        onClick={() => {
                            run().extendMarkRange("link").unsetLink().run();
                            onDone();
                        }}
                    >
                        Remove
                    </Button>
                )}
                <Button type="submit" size="sm" isDisabled={!url}>
                    {current ? "Change" : "Add link"}
                </Button>
            </div>
        </form>
    );
}
