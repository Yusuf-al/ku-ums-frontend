import { linkify } from "@/lib/chat.linkify";

/** Renders text with underlined, highlighted, clickable links. Raw URLs are never left unstyled. */
export function LinkifiedText({ text, mine }: { text: string; mine: boolean }) {
  return (
    <>
      {linkify(text).map((part, i) =>
        part.type === "link" ? (
          <a
            key={i}
            href={part.href}
            target="_blank"
            rel="noopener noreferrer nofollow"
            title={part.href}
            onClick={(e) => e.stopPropagation()}
            className={`break-all rounded px-0.5 font-medium underline decoration-2 underline-offset-2 transition ${
              mine
                ? "bg-white/20 text-white decoration-white/70 hover:bg-white/30"
                : "bg-secondary text-primary decoration-brand hover:bg-[#d3f0fb] dark:hover:bg-primary/20"
            }`}
          >
            {part.value}
          </a>
        ) : (
          <span key={i}>{part.value}</span>
        ),
      )}
    </>
  );
}
