import { ASSESSMENT_SECTIONS, getSectionLabel, isSectionExempt } from "@/lib/assesment.utils";
import { AssessmentSection } from "@/types/assesment.types";

interface Props {
    type: string;
    section?: AssessmentSection | null;
}

/** Nothing for exempt types, red when a sectional assessment has no section yet */
export default function SectionBadge({ type, section }: Props) {
    if (isSectionExempt(type)) return null;

    const style =
        ASSESSMENT_SECTIONS.find((item) => item.value === section)?.badge ??
        "border-red-200 bg-red-50 text-red-700";

    return (
        <span
            className={`inline-flex w-fit items-center whitespace-nowrap rounded-full border px-2 py-0.5 text-[11px] font-semibold ${style}`}
        >
            {getSectionLabel(type, section)}
        </span>
    );
}
