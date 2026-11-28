import { KU_LOGO } from "../page";

export function UniversityBrand() {
    return (
        <div className="flex items-center gap-3 sm:gap-4">
            <img
                src={KU_LOGO}
                alt="Khulna University logo"
                className="h-[68px] w-[58px] object-contain drop-shadow-sm sm:h-[78px] sm:w-[66px]"
            />

            <div className="text-white">
                <p className="text-lg font-semibold sm:text-xl">
                    খুলনা বিশ্ববিদ্যালয়
                </p>
                <h1 className="text-xl font-bold sm:text-2xl">
                    Khulna University
                </h1>
                <p className="mt-1 text-[11px] tracking-wide text-white/90 sm:text-xs">
                    Knowledge <span className="mx-1">|</span> Excellence
                    <span className="mx-1">|</span> Progress
                </p>
            </div>
        </div>
    );
}