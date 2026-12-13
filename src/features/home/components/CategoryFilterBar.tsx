type CategoryItem = {
  id: string;
  name: string;
};

type CategoryFilterBarProps = {
  categories?: CategoryItem[];
  selectedCategoryId?: string;
  isError: boolean;
  onRetry: () => void;
  onSelect: (categoryId: string | undefined) => void;
};

export function CategoryFilterBar({
  categories,
  selectedCategoryId,
  isError,
  onRetry,
  onSelect,
}: CategoryFilterBarProps) {
  return (
    <div
      className="flex min-h-11 flex-wrap items-center gap-x-8 gap-y-2 text-sm leading-5 font-semibold"
      aria-label="Filter by category"
    >
      <button
        type="button"
        aria-pressed={!selectedCategoryId}
        onClick={() => onSelect(undefined)}
        className="min-h-11 cursor-pointer underline-offset-4 aria-pressed:underline"
      >
        All clothing
      </button>
      {categories?.map((category) => (
        <button
          type="button"
          key={category.id}
          aria-pressed={selectedCategoryId === category.id}
          onClick={() => onSelect(category.id)}
          className="min-h-11 cursor-pointer underline-offset-4 aria-pressed:underline"
        >
          {category.name}
        </button>
      ))}
      {isError && (
        <button
          type="button"
          onClick={onRetry}
          className="text-rewear-muted min-h-11 cursor-pointer underline underline-offset-4"
        >
          Retry categories
        </button>
      )}
    </div>
  );
}
