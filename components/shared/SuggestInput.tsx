"use client";

import { useContext, type ComponentProps } from "react";
import { ComboBoxStateContext } from "react-aria-components";
import {
    Combobox,
    ComboboxContent,
    ComboboxInput,
    ComboboxItem,
    ComboboxList,
} from "@/components/ui/combobox";
import { matchName } from "@/lib/bd-address";

/** Opens the whole list on every click, like a normal dropdown */
function ClickToOpenInput(props: ComponentProps<typeof ComboboxInput>) {
    const state = useContext(ComboBoxStateContext);

    return (
        <ComboboxInput {...props} onClick={() => state?.open(null, "manual")} />
    );
}

/** Select from the list, or type a name, also one that is not in the list */
export default function SuggestInput({
    id,
    label,
    placeholder,
    options,
    value,
    onChange,
    onBlur,
    disabled,
    invalid,
}: {
    id: string;
    label: string;
    placeholder: string;
    options: string[];
    value: string;
    onChange: (value: string) => void;
    onBlur: () => void;
    disabled?: boolean;
    invalid?: boolean;
}) {
    const change = (next: string) => {
        if (next !== value) onChange(next);
    };

    return (
        <Combobox
            aria-label={label}
            allowsCustomValue
            inputValue={value}
            onInputChange={change}
            onBlur={() => {
                change(matchName(value, options));
                onBlur();
            }}
            isDisabled={disabled}
            isInvalid={invalid}
        >
            <ClickToOpenInput
                id={id}
                placeholder={placeholder}
                autoComplete="off"
                disabled={disabled}
                className="w-full"
            />
            <ComboboxContent>
                <ComboboxList className="max-h-72">
                    {options.map((option) => (
                        <ComboboxItem key={option} id={option}>
                            {option}
                        </ComboboxItem>
                    ))}
                </ComboboxList>
            </ComboboxContent>
        </Combobox>
    );
}
