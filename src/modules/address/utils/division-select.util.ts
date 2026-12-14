type DivisionQuery = { isPending: boolean; error: unknown };

export function toDivisionOptions<T>(
  items: T[] | undefined,
  getValue: (item: T) => string,
  getLabel: (item: T) => string,
) {
  return (items ?? []).map((item) => ({
    value: getValue(item),
    label: getLabel(item),
  }));
}

export function getDivisionSelectState({
  query,
  parentSelected = true,
  disabled,
  missingParentText,
  loadingText,
  idleText,
}: {
  query: DivisionQuery;
  parentSelected?: boolean;
  disabled: boolean;
  missingParentText?: string;
  loadingText: string;
  idleText: string;
}) {
  const placeholder = !parentSelected
    ? (missingParentText ?? idleText)
    : query.isPending
      ? loadingText
      : idleText;
  return {
    placeholder,
    disabled: disabled || !parentSelected || query.isPending || !!query.error,
  };
}
