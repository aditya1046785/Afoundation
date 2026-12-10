type TaxBenefitChoiceProps = {
    id: string;
    value: boolean | undefined;
    onChange: (value: boolean) => void;
};

export function TaxBenefitChoice({ id, value, onChange }: TaxBenefitChoiceProps) {
    return (
        <fieldset className="rounded-xl border border-brand-neutral-200 p-4">
            <legend className="px-1 text-sm font-semibold text-brand-neutral-800">Do you want the 80G tax benefit?</legend>
            <div className="mt-2 flex flex-wrap gap-5 text-sm text-brand-neutral-700">
                <label className="flex cursor-pointer items-center gap-2">
                    <input type="radio" name={`${id}-80g`} checked={value === true} onChange={() => onChange(true)} />
                    Yes, I want an 80G receipt
                </label>
                <label className="flex cursor-pointer items-center gap-2">
                    <input type="radio" name={`${id}-80g`} checked={value === false} onChange={() => onChange(false)} />
                    No, a regular receipt is fine
                </label>
            </div>
        </fieldset>
    );
}
