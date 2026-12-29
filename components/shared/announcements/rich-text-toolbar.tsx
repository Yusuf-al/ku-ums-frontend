"use client";

import { useRef, type ComponentProps, type ReactNode } from "react";
import { useEditorState, type Editor } from "@tiptap/react";
import {
    AlignCenter,
    AlignJustify,
    AlignLeft,
    AlignRight,
    Bold,
    ChevronDown,
    Code,
    IndentDecrease,
    IndentIncrease,
    Italic,
    Link2,
    List,
    ListOrdered,
    Omega,
    Table2,
    Underline,
} from "lucide-react";
import { Button as AriaButton, Dialog as AriaDialog } from "react-aria-components";

import {
    DropdownMenu,
    DropdownMenuItem,
    DropdownMenuSeparator,
    DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { Popover, PopoverTrigger } from "@/components/ui/popover";
import { IMAGE_ACCEPT, PDF_ACCEPT, WORD_ACCEPT } from "@/lib/announcement.upload";
import LinkForm from "./link-form";

const COLORS = [
    { name: "Dark blue", value: "#17364d" },
    { name: "Blue", value: "#007fae" },
    { name: "Green", value: "#15803d" },
    { name: "Orange", value: "#a94d08" },
    { name: "Red", value: "#dc2626" },
    { name: "Purple", value: "#7e22ce" },
    { name: "Grey", value: "#5a6e7e" },
];

const SPECIAL_CHARACTERS = Array.from("৳€£¥©®™§¶°±×÷≤≥≠≈∞√∑πΩμαβθλ→←↑↓•…–—“”‘’½¼¾²³");

const buttonClass =
    "inline-flex h-9 min-w-9 cursor-pointer items-center justify-center gap-1.5 px-2.5 text-muted-foreground transition-colors outline-none hover:bg-secondary hover:text-secondary-foreground focus-visible:z-10 focus-visible:ring-2 focus-visible:ring-ring disabled:pointer-events-none disabled:opacity-40 aria-expanded:bg-secondary aria-pressed:bg-secondary aria-pressed:text-primary [&_svg]:size-4 [&_svg]:shrink-0";

/** Buttons that belong together share one frame, like in the design */
function Group({ children }: { children: ReactNode }) {
    return (
        <div className="flex divide-x divide-border border border-b-2 border-border bg-card">{children}</div>
    );
}

interface ToolProps {
    label: string;
    isActive?: boolean;
    isDisabled?: boolean;
    onPress: () => void;
    children: ReactNode;
}

function Tool({ label, isActive, isDisabled, onPress, children }: ToolProps) {
    return (
        <button
            type="button"
            title={label}
            aria-label={label}
            aria-pressed={isActive}
            disabled={isDisabled}
            // Keeps the cursor and the selection in the text
            onMouseDown={(event) => event.preventDefault()}
            onClick={onPress}
            className={buttonClass}
        >
            {children}
        </button>
    );
}

/** Opens a menu or a popover */
function MenuButton({ children, ...props }: ComponentProps<typeof AriaButton> & { children: ReactNode }) {
    return (
        <AriaButton {...props} className={`${buttonClass} text-sm italic`}>
            {children}
            <ChevronDown className="!size-3" />
        </AriaButton>
    );
}

interface Props {
    editor: Editor;
    /** The HTML itself is shown instead of the text */
    isCodeView: boolean;
    onToggleCodeView: () => void;
    isUploading: boolean;
    onFiles: (files: File[]) => void;
    onImages: (files: File[]) => void;
}

export default function RichTextToolbar({
    editor,
    isCodeView,
    onToggleCodeView,
    isUploading,
    onFiles,
    onImages,
}: Props) {
    const fileInput = useRef<HTMLInputElement>(null);
    const imageInput = useRef<HTMLInputElement>(null);

    const state = useEditorState({
        editor,
        selector: ({ editor: current }) => ({
            bold: current.isActive("bold"),
            italic: current.isActive("italic"),
            underline: current.isActive("underline"),
            bulletList: current.isActive("bulletList"),
            orderedList: current.isActive("orderedList"),
            link: current.isActive("link"),
            table: current.isActive("table"),
            align: ["center", "right", "justify"].find((value) => current.isActive({ textAlign: value })) ?? "left",
            color: current.getAttributes("textStyle").color as string | undefined,
            canUndo: current.can().undo(),
            canRedo: current.can().redo(),
            canIndent: current.can().sinkListItem("listItem"),
            canOutdent: current.can().liftListItem("listItem"),
        }),
    });

    /**
     * A menu gives the focus back to its button when it closes. After an action
     * it belongs in the text, otherwise the next letters are lost.
     */
    const lastAction = useRef(0);
    const returnToText = () => {
        if (Date.now() - lastAction.current > 500) return;
        lastAction.current = 0;
        // After the button has finished handling its own focus event
        setTimeout(() => editor.commands.focus());
    };

    const run = () => {
        lastAction.current = Date.now();
        return editor.chain().focus();
    };
    const locked = isCodeView;

    const chooseFiles = (accept: string) => {
        if (!fileInput.current) return;
        fileInput.current.accept = accept;
        fileInput.current.click();
    };

    const fileInputProps = (onChoose: (files: File[]) => void) => ({
        type: "file",
        multiple: true,
        hidden: true,
        onChange: (event: React.ChangeEvent<HTMLInputElement>) => {
            const files = Array.from(event.target.files ?? []);
            event.target.value = ""; // the same file can be chosen again
            if (files.length) onChoose(files);
        },
    });

    const formats: Record<string, () => void> = {
        Paragraph: () => run().setParagraph().run(),
        "Heading 1": () => run().toggleHeading({ level: 2 }).run(),
        "Heading 2": () => run().toggleHeading({ level: 3 }).run(),
        "Heading 3": () => run().toggleHeading({ level: 4 }).run(),
        Quote: () => run().toggleBlockquote().run(),
        "Code block": () => run().toggleCodeBlock().run(),
    };

    const tableActions: Record<string, () => void> = {
        "Add row below": () => run().addRowAfter().run(),
        "Add column after": () => run().addColumnAfter().run(),
        "Delete row": () => run().deleteRow().run(),
        "Delete column": () => run().deleteColumn().run(),
        "Header row on or off": () => run().toggleHeaderRow().run(),
        "Delete table": () => run().deleteTable().run(),
    };

    return (
        <div
            role="toolbar"
            aria-label="Text formatting"
            className="flex flex-wrap gap-2 border-b border-border bg-muted p-2"
        >
            <Group>
                <DropdownMenuTrigger>
                    <MenuButton onFocus={returnToText} isDisabled={locked}>Formats</MenuButton>
                    <DropdownMenu>
                        {Object.entries(formats).map(([label, action]) => (
                            <DropdownMenuItem key={label} onAction={action}>
                                {label}
                            </DropdownMenuItem>
                        ))}
                    </DropdownMenu>
                </DropdownMenuTrigger>
            </Group>

            <Group>
                {(
                    [
                        ["left", "Align left", AlignLeft],
                        ["center", "Align center", AlignCenter],
                        ["right", "Align right", AlignRight],
                        ["justify", "Justify", AlignJustify],
                    ] as const
                ).map(([value, label, Icon]) => (
                    <Tool
                        key={value}
                        label={label}
                        isActive={state.align === value}
                        isDisabled={locked}
                        onPress={() => run().setTextAlign(value).run()}
                    >
                        <Icon />
                    </Tool>
                ))}
            </Group>

            <Group>
                <Tool label="Bold" isActive={state.bold} isDisabled={locked} onPress={() => run().toggleBold().run()}>
                    <Bold />
                </Tool>
                <Tool label="Italic" isActive={state.italic} isDisabled={locked} onPress={() => run().toggleItalic().run()}>
                    <Italic />
                </Tool>
                <Tool
                    label="Underline"
                    isActive={state.underline}
                    isDisabled={locked}
                    onPress={() => run().toggleUnderline().run()}
                >
                    <Underline />
                </Tool>
            </Group>

            <Group>
                <PopoverTrigger>
                    <MenuButton onFocus={returnToText} isDisabled={locked} aria-label="Text color">
                        <span
                            className="border-b-[3px] px-0.5 leading-none font-bold not-italic"
                            style={{ borderColor: state.color ?? "currentColor" }}
                        >
                            A
                        </span>
                    </MenuButton>
                    <Popover className="w-auto">
                        <AriaDialog aria-label="Text color" className="outline-none">
                            {({ close }) => (
                                <div className="flex items-center gap-2">
                                    {COLORS.map(({ name, value }) => (
                                        <button
                                            key={value}
                                            type="button"
                                            title={name}
                                            aria-label={name}
                                            aria-pressed={state.color === value}
                                            onClick={() => {
                                                run().setColor(value).run();
                                                close();
                                            }}
                                            style={{ backgroundColor: value }}
                                            className="size-7 cursor-pointer rounded-full outline-none ring-offset-2 ring-offset-popover focus-visible:ring-2 focus-visible:ring-ring aria-pressed:ring-2 aria-pressed:ring-foreground"
                                        />
                                    ))}
                                    <button
                                        type="button"
                                        onClick={() => {
                                            run().unsetColor().run();
                                            close();
                                        }}
                                        className="cursor-pointer px-2 text-xs font-semibold text-primary"
                                    >
                                        Default
                                    </button>
                                </div>
                            )}
                        </AriaDialog>
                    </Popover>
                </PopoverTrigger>
            </Group>

            <Group>
                <DropdownMenuTrigger>
                    <MenuButton onFocus={returnToText} isDisabled={locked}>Edit</MenuButton>
                    <DropdownMenu>
                        <DropdownMenuItem isDisabled={!state.canUndo} onAction={() => run().undo().run()}>
                            Undo
                        </DropdownMenuItem>
                        <DropdownMenuItem isDisabled={!state.canRedo} onAction={() => run().redo().run()}>
                            Redo
                        </DropdownMenuItem>
                        <DropdownMenuSeparator />
                        <DropdownMenuItem onAction={() => run().selectAll().run()}>Select all</DropdownMenuItem>
                        <DropdownMenuItem onAction={() => run().unsetAllMarks().clearNodes().run()}>
                            Clear formatting
                        </DropdownMenuItem>
                    </DropdownMenu>
                </DropdownMenuTrigger>
            </Group>

            <Group>
                <DropdownMenuTrigger>
                    <MenuButton onFocus={returnToText} isDisabled={locked} aria-label="Table">
                        <Table2 />
                    </MenuButton>
                    <DropdownMenu>
                        <DropdownMenuItem
                            isDisabled={state.table}
                            onAction={() => run().insertTable({ rows: 3, cols: 3, withHeaderRow: true }).run()}
                        >
                            Insert table (3 × 3)
                        </DropdownMenuItem>
                        <DropdownMenuSeparator />
                        {Object.entries(tableActions).map(([label, action]) => (
                            <DropdownMenuItem key={label} isDisabled={!state.table} onAction={action}>
                                {label}
                            </DropdownMenuItem>
                        ))}
                    </DropdownMenu>
                </DropdownMenuTrigger>
            </Group>

            <Group>
                <PopoverTrigger>
                    <AriaButton
                        onFocus={returnToText}
                        aria-label="Link"
                        aria-pressed={state.link}
                        isDisabled={locked}
                        className={buttonClass}
                    >
                        <Link2 />
                    </AriaButton>
                    <Popover className="w-80">
                        <AriaDialog aria-label="Link" className="outline-none">
                            {({ close }) => <LinkForm editor={editor} run={run} onDone={close} />}
                        </AriaDialog>
                    </Popover>
                </PopoverTrigger>
            </Group>

            <Group>
                <PopoverTrigger>
                    <AriaButton
                        onFocus={returnToText}
                        aria-label="Special characters"
                        isDisabled={locked}
                        className={buttonClass}
                    >
                        <Omega />
                    </AriaButton>
                    <Popover className="w-80">
                        <AriaDialog aria-label="Special characters" className="outline-none">
                            {({ close }) => (
                                <div className="grid grid-cols-8 gap-1">
                                    {SPECIAL_CHARACTERS.map((character) => (
                                        <button
                                            key={character}
                                            type="button"
                                            onClick={() => {
                                                run().insertContent(character).run();
                                                close();
                                            }}
                                            className="size-8 cursor-pointer rounded-md text-base outline-none hover:bg-secondary focus-visible:ring-2 focus-visible:ring-ring"
                                        >
                                            {character}
                                        </button>
                                    ))}
                                </div>
                            )}
                        </AriaDialog>
                    </Popover>
                </PopoverTrigger>
            </Group>

            <Group>
                <Tool
                    label="Bulleted list"
                    isActive={state.bulletList}
                    isDisabled={locked}
                    onPress={() => run().toggleBulletList().run()}
                >
                    <List />
                </Tool>
                <Tool
                    label="Numbered list"
                    isActive={state.orderedList}
                    isDisabled={locked}
                    onPress={() => run().toggleOrderedList().run()}
                >
                    <ListOrdered />
                </Tool>
            </Group>

            <Group>
                <Tool
                    label="Indent list item"
                    isDisabled={locked || !state.canIndent}
                    onPress={() => run().sinkListItem("listItem").run()}
                >
                    <IndentIncrease />
                </Tool>
                <Tool
                    label="Outdent list item"
                    isDisabled={locked || !state.canOutdent}
                    onPress={() => run().liftListItem("listItem").run()}
                >
                    <IndentDecrease />
                </Tool>
            </Group>

            <Group>
                <Tool label="Code view" isActive={isCodeView} onPress={onToggleCodeView}>
                    <Code />
                </Tool>
            </Group>

            <Group>
                <DropdownMenuTrigger>
                    <MenuButton isDisabled={isUploading}>Insert Files</MenuButton>
                    <DropdownMenu>
                        <DropdownMenuItem onAction={() => chooseFiles(PDF_ACCEPT)}>PDF (.pdf)</DropdownMenuItem>
                        <DropdownMenuItem onAction={() => chooseFiles(WORD_ACCEPT)}>
                            Word (.doc, .docx)
                        </DropdownMenuItem>
                    </DropdownMenu>
                </DropdownMenuTrigger>
            </Group>

            <Group>
                <button
                    type="button"
                    disabled={locked || isUploading}
                    onClick={() => imageInput.current?.click()}
                    className={`${buttonClass} text-sm italic`}
                >
                    Insert Images
                </button>
            </Group>

            <input ref={fileInput} aria-label="Files to attach" {...fileInputProps(onFiles)} />
            <input
                ref={imageInput}
                aria-label="Images to insert"
                accept={IMAGE_ACCEPT}
                {...fileInputProps(onImages)}
            />
        </div>
    );
}
