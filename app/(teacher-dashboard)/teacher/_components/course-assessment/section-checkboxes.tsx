import { ASSESSMENT_SECTIONS } from "@/lib/assesment.utils";
import { AssessmentSection } from "@/types/assesment.types";

interface Props {
    value: AssessmentSection | "";
    onChange: (value: AssessmentSection | "") => void;
    onBlur: () => void;
}

/** Checkboxes that allow one section only: checking one unchecks the other */
export default function SectionCheckboxes({ value, onChange, onBlur }: Props) {
    return (
        <div role="group" aria-label="Section" className="flex h-10 items-center gap-5">
            {ASSESSMENT_SECTIONS.map((section) => (
                <label key={section.value} className="flex cursor-pointer items-center gap-2">
                    <input
                        type="checkbox"
                        name={section.value}
                        className="size-4 rounded border-slate-300 accent-cyan-700"
                        checked={value === section.value}
                        onBlur={onBlur}
                        onChange={(event) => onChange(event.target.checked ? section.value : "")}
                    />
                    <span className="text-sm font-medium">{section.label}</span>
                </label>
            ))}
        </div>
    );
}
