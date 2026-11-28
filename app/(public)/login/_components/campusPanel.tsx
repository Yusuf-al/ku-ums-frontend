import { useEffect, useState } from "react";
import { FEATURES, SLIDES } from "../page";
import { UniversityBrand } from "./universityBrand";

export default function CampusPanel() {
    const [active, setActive] = useState(0);
    const [paused, setPaused] = useState(false);
    const slide = SLIDES[active];
    const FactIcon = slide.icon;

    useEffect(() => {
        if (paused) return;

        const timer = window.setInterval(() => {
            setActive((current) => (current + 1) % SLIDES.length);
        }, 6000);

        return () => window.clearInterval(timer);
    }, [paused]);

    return (
        <section
            aria-label="Khulna University campus highlights"
            className="relative isolate hidden min-h-screen overflow-hidden rounded-r-[7rem] bg-[#075477] lg:flex lg:w-[60%] lg:shrink-0"
            onMouseEnter={() => setPaused(true)}
            onMouseLeave={() => setPaused(false)}
            onFocusCapture={() => setPaused(true)}
            onBlurCapture={(event) => {
                if (!event.currentTarget.contains(event.relatedTarget as Node | null)) {
                    setPaused(false);
                }
            }}
        >
            {/* Layered backgrounds keep the panel stable while images load */}
            <div className="absolute inset-0 -z-30 bg-[#075477]" />

            {SLIDES.map((item, index) => (
                <div
                    key={item.image}
                    aria-hidden="true"
                    className={`absolute inset-0 -z-20 bg-cover bg-center transition-opacity duration-1000 ${active === index ? "opacity-100" : "opacity-0"
                        }`}
                    style={{ backgroundImage: `url("${item.image}")` }}
                />
            ))}

            <div className="absolute inset-0 -z-10 bg-gradient-to-b from-[#003451]/65 via-[#004e75]/20 to-[#002b3b]/85" />

            <div className="flex min-h-screen w-full flex-col justify-between px-8 py-9 xl:px-12 xl:py-12">
                <UniversityBrand />

                <div className="max-w-2xl py-8 text-white">
                    <p
                        key={`eyebrow-${active}`}
                        className="animate-in fade-in slide-in-from-bottom-2 duration-500 text-xl font-light sm:text-2xl"
                    >
                        {slide.eyebrow}
                    </p>

                    <h2
                        key={`title-${active}`}
                        className="animate-in fade-in slide-in-from-bottom-2 duration-500 mt-2 max-w-xl text-4xl font-bold leading-tight xl:text-5xl"
                    >
                        {slide.title}
                    </h2>

                    <p
                        key={`slogan-${active}`}
                        className="animate-in fade-in duration-700 mt-4 max-w-lg text-base leading-7 text-white/90 sm:text-lg"
                    >
                        {slide.slogan}
                    </p>

                    <div className="mt-5 h-1 w-16 rounded-full bg-[#F58220]" />

                    {/* University fact changes with every slide */}
                    <div
                        key={`fact-${active}`}
                        className="animate-in fade-in slide-in-from-bottom-3 duration-700 mt-7 max-w-lg rounded-2xl border border-white/20 bg-[#073c57]/55 p-4 shadow-lg backdrop-blur-md sm:p-5"
                    >
                        <div className="flex gap-4">
                            <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-[#F58220]/15">
                                <FactIcon className="h-6 w-6 text-[#ff9a32]" />
                            </div>

                            <div>
                                <p className="text-xs font-semibold uppercase tracking-[0.12em] text-[#ffb66e]">
                                    University highlight
                                </p>
                                <h3 className="mt-1 text-base font-bold sm:text-lg">
                                    {slide.factTitle}
                                </h3>
                                <p className="mt-1 text-sm leading-6 text-white/85">
                                    {slide.fact}
                                </p>
                                <a
                                    href={slide.source}
                                    target="_blank"
                                    rel="noreferrer"
                                    className="mt-2 inline-block text-xs font-semibold text-white underline decoration-white/50 underline-offset-4 hover:text-[#ffbd7c]"
                                >
                                    Explore on KU website ↗
                                </a>
                            </div>
                        </div>
                    </div>

                    <div className="mt-8 grid max-w-xl grid-cols-4 gap-2 sm:gap-4">
                        {FEATURES.map(({ icon: Icon, label, second }) => (
                            <div
                                key={label}
                                className="border-r border-white/30 pr-2 last:border-0"
                            >
                                <Icon className="mb-2 h-6 w-6 text-[#ff9a32] sm:h-7 sm:w-7" />
                                <p className="text-xs font-semibold sm:text-sm">{label}</p>
                                <p className="text-xs text-white/80">{second}</p>
                            </div>
                        ))}
                    </div>
                </div>

                <div className="flex items-center justify-between gap-4">
                    <p className="text-xs text-white/80">
                        Knowledge. Excellence. Progress.
                    </p>

                    <div className="flex items-center gap-2">
                        <span className="mr-1 text-xs text-white/80">
                            {String(active + 1).padStart(2, "0")} /{" "}
                            {String(SLIDES.length).padStart(2, "0")}
                        </span>

                        {SLIDES.map((item, index) => (
                            <button
                                key={item.image}
                                type="button"
                                aria-label={`Show slide ${index + 1}: ${item.title}`}
                                aria-pressed={active === index}
                                onClick={() => setActive(index)}
                                className={`h-2 rounded-full transition-all duration-300 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-white ${active === index
                                    ? "w-7 bg-[#F58220]"
                                    : "w-2 bg-white/60 hover:bg-white"
                                    }`}
                            />
                        ))}

                        <button
                            type="button"
                            aria-label={paused ? "Resume slideshow" : "Pause slideshow"}
                            aria-pressed={paused}
                            onClick={() => setPaused((value) => !value)}
                            className="ml-1 rounded-md border border-white/40 px-2 py-1 text-xs text-white hover:bg-white/15"
                        >
                            {paused ? "Play" : "Pause"}
                        </button>
                    </div>
                </div>
            </div>

            {/* Original blue and orange decorative edge */}
            <div className="pointer-events-none absolute bottom-0 left-0 h-2 w-full bg-[#00AEEF]" />
            <div className="pointer-events-none absolute bottom-2 left-0 h-1 w-1/3 bg-[#F58220]" />
        </section>
    );
}