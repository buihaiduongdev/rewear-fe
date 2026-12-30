'use client';

import * as React from 'react';

import { cn } from 'cn';
import { Check, ChevronDown } from 'lucide-react';

type SelectOptionItem = {
  value: string;
  label: React.ReactNode;
  disabled?: boolean;
};

function parseOptions(children: React.ReactNode): SelectOptionItem[] {
  const items: SelectOptionItem[] = [];
  React.Children.forEach(children, (child) => {
    if (!React.isValidElement(child)) return;
    if (child.type === React.Fragment) {
      const fragProps = child.props as { children?: React.ReactNode };
      items.push(...parseOptions(fragProps.children));
      return;
    }
    if (child.type === 'option') {
      const optProps = child.props as {
        value?: string | number;
        disabled?: boolean;
        children?: React.ReactNode;
      };
      items.push({
        value: optProps.value !== undefined ? String(optProps.value) : '',
        label: optProps.children,
        disabled: optProps.disabled,
      });
    }
  });
  return items;
}

function Select({
  className,
  wrapperClassName,
  icon,
  children,
  value,
  defaultValue,
  onChange,
  onBlur,
  name,
  disabled,
  required,
  id,
  'aria-label': ariaLabel,
  ref,
}: React.ComponentProps<'select'> & {
  wrapperClassName?: string;
  icon?: React.ReactNode;
}) {
  const options = React.useMemo(() => parseOptions(children), [children]);
  const isControlled = value !== undefined;
  const [internalValue, setInternalValue] = React.useState<string>(() => {
    if (defaultValue !== undefined) return String(defaultValue);
    return options[0]?.value ?? '';
  });
  const [open, setOpen] = React.useState(false);
  const containerRef = React.useRef<HTMLDivElement | null>(null);

  const currentValue = isControlled ? String(value) : internalValue;
  const currentValueRef = React.useRef(currentValue);
  const listboxId = React.useId();

  React.useEffect(() => {
    currentValueRef.current = currentValue;
  }, [currentValue]);

  React.useImperativeHandle(
    ref,
    () =>
      ({
        name: name ?? '',
        type: 'select-one',
        get value() {
          return currentValueRef.current;
        },
        set value(next: string) {
          const normalized = next ?? '';
          currentValueRef.current = normalized;
          if (!isControlled) {
            setInternalValue(normalized);
          }
        },
      }) as unknown as HTMLSelectElement,
    [name, isControlled],
  );

  React.useEffect(() => {
    if (!open) return;
    const handlePointerDown = (event: MouseEvent) => {
      if (
        containerRef.current &&
        !containerRef.current.contains(event.target as Node)
      ) {
        setOpen(false);
      }
    };
    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'Escape') {
        setOpen(false);
      }
    };
    document.addEventListener('mousedown', handlePointerDown);
    document.addEventListener('keydown', handleKeyDown);
    return () => {
      document.removeEventListener('mousedown', handlePointerDown);
      document.removeEventListener('keydown', handleKeyDown);
    };
  }, [open]);

  const selectedOption =
    options.find((opt) => opt.value === currentValue) ?? options[0];

  const handleSelect = (nextValue: string) => {
    setOpen(false);
    currentValueRef.current = nextValue;
    if (!isControlled) {
      setInternalValue(nextValue);
    }
    if (onChange) {
      const target = {
        name: name ?? '',
        type: 'select-one',
        value: nextValue,
      };
      const syntheticEvent = {
        target,
        currentTarget: target,
      } as unknown as React.ChangeEvent<HTMLSelectElement>;
      onChange(syntheticEvent);
    }
  };

  return (
    <div ref={containerRef} className={cn('relative w-full', wrapperClassName)}>
      <button
        type="button"
        id={id}
        role="combobox"
        aria-controls={listboxId}
        aria-expanded={open}
        aria-haspopup="listbox"
        aria-label={ariaLabel}
        aria-required={required}
        disabled={disabled}
        onClick={() => !disabled && setOpen((prev) => !prev)}
        onBlur={onBlur as unknown as React.FocusEventHandler<HTMLButtonElement>}
        data-slot="select"
        className={cn(
          'border-rewear-border bg-rewear-soft text-rewear-text focus-visible:border-rewear-text focus-visible:bg-rewear-surface flex min-h-11 w-full cursor-pointer items-center justify-between gap-2 border px-3.5 text-left text-sm transition outline-none disabled:cursor-not-allowed disabled:opacity-50',
          className,
        )}
      >
        <span className="flex min-w-0 flex-1 items-center gap-2">
          {icon && <span className="text-rewear-muted shrink-0">{icon}</span>}
          <span className="truncate">
            {selectedOption ? selectedOption.label : ''}
          </span>
        </span>
        <ChevronDown
          size={14}
          aria-hidden="true"
          className={cn(
            'text-rewear-muted shrink-0 transition-transform',
            open && 'rotate-180',
          )}
        />
      </button>

      {open && (
        <div
          id={listboxId}
          role="listbox"
          onClick={(event) => event.stopPropagation()}
          className="border-rewear-border bg-rewear-surface text-rewear-text absolute top-full left-0 z-50 mt-1 max-h-64 w-full min-w-[180px] space-y-0.5 overflow-y-auto border p-1 shadow-lg"
        >
          {options.map((opt) => {
            const isSelected = opt.value === currentValue;
            return (
              <button
                key={opt.value}
                type="button"
                role="option"
                aria-selected={isSelected}
                disabled={opt.disabled}
                onClick={(event) => {
                  event.stopPropagation();
                  event.preventDefault();
                  handleSelect(opt.value);
                }}
                className={cn(
                  'text-rewear-text hover:bg-rewear-soft flex w-full cursor-pointer items-center justify-between gap-3 px-3 py-2 text-left text-sm transition outline-none disabled:cursor-not-allowed disabled:opacity-40',
                  isSelected && 'bg-rewear-soft/70 font-semibold',
                )}
              >
                <span className="truncate">{opt.label}</span>
                {isSelected && (
                  <Check
                    size={14}
                    aria-hidden="true"
                    className="text-rewear-text shrink-0"
                  />
                )}
              </button>
            );
          })}
        </div>
      )}
    </div>
  );
}

export { Select };
