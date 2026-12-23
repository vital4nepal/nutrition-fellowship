import * as Select from '@radix-ui/react-select';
import { Check, ChevronDown } from 'lucide-react';

// `options` are [value, text, dot color class] rows. A small box keeps a 44px touch area.
export default function Dropdown({ value, onChange, label, options, small, className = '' }) {
    return (
        <Select.Root value={value} onValueChange={onChange}>
            <Select.Trigger
                aria-label={label}
                className={
                    'inline-flex shrink-0 items-center justify-between border border-green bg-surface font-semibold text-green outline-none hover:bg-paper focus-visible:ring-2 focus-visible:ring-green ' +
                    (small
                        ? "relative h-8 min-w-24 gap-2 px-2.5 text-sm after:absolute after:-inset-y-1.5 after:inset-x-0 after:content-[''] "
                        : 'min-h-11 min-w-36 gap-3 px-4 ') +
                    className
                }
            >
                <Select.Value />
                <Select.Icon>
                    <ChevronDown size={16} aria-hidden="true" />
                </Select.Icon>
            </Select.Trigger>
            <Select.Portal>
                <Select.Content
                    position="popper"
                    align={small ? 'end' : 'start'}
                    sideOffset={4}
                    className="z-50 min-w-[var(--radix-select-trigger-width)] border border-green bg-surface"
                >
                    <Select.Viewport>
                        {options.map(([option, text, dot]) => (
                            <Select.Item
                                key={option}
                                value={option}
                                className="relative flex min-h-11 cursor-pointer items-center gap-2 pl-9 pr-4 outline-none data-[highlighted]:bg-paper data-[state=checked]:font-semibold data-[state=checked]:text-green"
                            >
                                <Select.ItemIndicator className="absolute left-3">
                                    <Check size={16} aria-hidden="true" />
                                </Select.ItemIndicator>
                                {dot && <span className={'w-2 h-2 rounded-full ' + dot} />}
                                <Select.ItemText>{text}</Select.ItemText>
                            </Select.Item>
                        ))}
                    </Select.Viewport>
                </Select.Content>
            </Select.Portal>
        </Select.Root>
    );
}
