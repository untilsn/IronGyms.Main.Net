import PriceRangeFilter from "./PriceRangeFilter";
import CategoryFilter from "./CategoryFilter";
import RecentProducts from "./RecentProducts";

export default function ShopSidebar({
  priceRange,
  onPriceApply,
  categories,
  activeCategory,
  onCategoryChange,
  totalCount,
  recentProducts,
}) {
  return (
    <aside className="space-y-8 divide-y divide-base-content/10 [&>*+*]:pt-8">
      <PriceRangeFilter
        min={0}
        max={5_000_000}
        value={priceRange}
        onApply={onPriceApply}
      />
      <CategoryFilter
        categories={categories}
        activeId={activeCategory}
        onSelect={onCategoryChange}
        totalCount={totalCount}
      />
      {recentProducts?.length > 0 && (
        <RecentProducts products={recentProducts} />
      )}
    </aside>
  );
}
