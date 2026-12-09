"use client";

import { Combobox } from "@base-ui/react/combobox";
import { Check, ChevronsUpDown } from "lucide-react";
import { Input } from "./input";

export type ReferenceOption = { value: string; label: string; hint?: string };

type Props = {
  label: string;
  name?: string;
  options: ReferenceOption[];
  placeholder?: string;
  required?: boolean;
  disabled?: boolean;
} & (
  | {
      multiple: true;
      defaultValue?: readonly string[];
    }
  | {
      multiple?: false;
      defaultValue?: string;
      value?: string;
      onChange?: (value: string) => void;
    }
);

const normalize = (text: string) =>
  text.normalize("NFKC").toLowerCase().replace(/ي/g, "ی").replace(/ك/g, "ک");

export function ReferenceSelect(props: Props) {
  const { label, name, options, placeholder, required, disabled } = props;
  const resolve = (value: string) =>
    options.find((option) => option.value === value) ?? { value, label: value };
  const shared = {
    name,
    items: options,
    required,
    openOnInputClick: true,
    disabled,
    itemToStringValue: (option: ReferenceOption) => option.value,
    isItemEqualToValue: (a: ReferenceOption, b: ReferenceOption) =>
      a.value === b.value,
    filter: (option: ReferenceOption, query: string) =>
      normalize(
        `${option.label} ${option.hint ?? ""} ${option.value}`,
      ).includes(normalize(query.trim())),
  };

  if (props.multiple) {
    return (
      <Combobox.Root
        {...shared}
        multiple
        defaultValue={props.defaultValue?.map(resolve) ?? []}
      >
        <ReferencePicker label={label} placeholder={placeholder} multiple />
      </Combobox.Root>
    );
  }

  return (
    <Combobox.Root
      {...shared}
      defaultValue={props.defaultValue ? resolve(props.defaultValue) : null}
      value={
        props.value === undefined
          ? undefined
          : props.value
            ? resolve(props.value)
            : null
      }
      onValueChange={(option) => props.onChange?.(option?.value ?? "")}
    >
      <ReferencePicker
        label={label}
        placeholder={placeholder}
        required={required}
      />
    </Combobox.Root>
  );
}

function ReferencePicker({
  label,
  placeholder = "جست‌وجو و انتخاب…",
  multiple,
  required,
}: {
  label: string;
  placeholder?: string;
  multiple?: boolean;
  required?: boolean;
}) {
  return (
    <div className="grid min-w-0 gap-1">
      <span className="text-sm">{label}</span>
      {multiple && (
        <Combobox.Chips className="flex flex-wrap gap-1 empty:hidden">
          <Combobox.Value>
            {(selected: ReferenceOption[]) =>
              selected.map((option) => (
                <Combobox.Chip
                  key={option.value}
                  className="inline-flex max-w-full items-center gap-1 rounded-lg bg-field px-2 py-1 text-sm"
                >
                  <span className="truncate">{option.label}</span>
                  <Combobox.ChipRemove aria-label={`حذف ${option.label}`}>
                    ×
                  </Combobox.ChipRemove>
                </Combobox.Chip>
              ))
            }
          </Combobox.Value>
        </Combobox.Chips>
      )}
      <Combobox.InputGroup className="relative">
        <Combobox.Input
          render={<Input className="min-h-11 pe-16" />}
          aria-label={label}
          placeholder={placeholder}
          autoComplete="off"
        />
        <div className="absolute inset-y-0 end-3 flex items-center gap-2">
          {!multiple && !required && (
            <Combobox.Clear aria-label={`پاک کردن ${label}`}>×</Combobox.Clear>
          )}
          <Combobox.Trigger aria-label={`گزینه‌های ${label}`}>
            <ChevronsUpDown className="size-4" aria-hidden="true" />
          </Combobox.Trigger>
        </div>
      </Combobox.InputGroup>
      <Combobox.Portal>
        <Combobox.Positioner sideOffset={4} className="z-50">
          <Combobox.Popup className="w-[var(--anchor-width)] min-w-40 rounded-lg border bg-popover p-1 text-popover-foreground shadow-lg">
            <Combobox.Empty className="p-2 text-sm empty:hidden">
              موردی پیدا نشد.
            </Combobox.Empty>
            <Combobox.List className="max-h-64 overflow-y-auto">
              {(option: ReferenceOption) => (
                <Combobox.Item
                  key={option.value}
                  value={option}
                  className="flex cursor-default items-center gap-2 rounded-md p-2 text-sm data-highlighted:bg-hover"
                >
                  <div className="min-w-0 flex-1">
                    <div className="break-words">{option.label}</div>
                    {option.hint && (
                      <div
                        dir="auto"
                        className="text-xs break-all text-muted-foreground"
                      >
                        {option.hint}
                      </div>
                    )}
                  </div>
                  <Combobox.ItemIndicator>
                    <Check className="size-4" aria-hidden="true" />
                  </Combobox.ItemIndicator>
                </Combobox.Item>
              )}
            </Combobox.List>
          </Combobox.Popup>
        </Combobox.Positioner>
      </Combobox.Portal>
    </div>
  );
}
