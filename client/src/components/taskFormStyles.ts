import { format, formatISO } from "date-fns";

// Shared tokens for the create/edit task forms so both stay visually identical.
export const inputStyles =
    "w-full border border-brand-600/40 bg-brand-100 p-2.5 text-sm text-brand-900 outline-none transition-colors focus:border-brand-900 focus:ring-2 focus:ring-brand-900/15 placeholder:text-brand-700/50";

export const selectStyles =
    "block w-full border border-brand-500 bg-brand-100 px-3 py-2 text-brand-900 focus:border-brand-900 focus:ring-2 focus:ring-brand-900/15 focus:outline-none";

export const dateInputStyles = `${inputStyles} [color-scheme:light] dark:[color-scheme:dark]`;

export const labelStyles =
    "mb-1 block font-mono text-[10px] font-semibold uppercase tracking-[0.1em] text-brand-700";

export const toIsoDate = (value: string) => {
    if (!value) return undefined;

    const date = new Date(value);
    if (isNaN(date.getTime())) return undefined;

    return formatISO(date, { representation: "complete" });
};

export const toIsoDateOrNull = (value: string): string | null => {
    if (!value) return null;

    const date = new Date(value);
    if (isNaN(date.getTime())) return null;

    return formatISO(date, { representation: "complete" });
};

export const toDateInputValue = (value?: string | null): string => {
    if (!value) return "";

    const date = new Date(value);
    return isNaN(date.getTime()) ? "" : format(date, "yyyy-MM-dd");
};
