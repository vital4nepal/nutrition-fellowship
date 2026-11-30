import { useId } from 'react';

// The button of an event that is over. It does nothing and says why on hover, focus or tap.
export default function EndedButton({ label, className }) {
    const tip = useId();
    return (
        <span className="group relative inline-flex">
            <button
                type="button"
                aria-disabled="true"
                aria-describedby={tip}
                className={`${className} cursor-not-allowed opacity-60`}
            >
                {label}
            </button>
            <span
                id={tip}
                role="tooltip"
                className={
                    'pointer-events-none absolute bottom-full left-0 z-10 mb-2 whitespace-nowrap ' +
                    'bg-ink px-3 py-1.5 text-meta text-paper opacity-0 transition-opacity ' +
                    'group-focus-within:opacity-100 group-hover:opacity-100'
                }
            >
                The event has already ended
            </span>
        </span>
    );
}
