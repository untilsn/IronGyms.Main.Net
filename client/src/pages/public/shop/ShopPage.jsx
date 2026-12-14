import { useDebounce } from "@/hooks/useDebounce";
import { useProductCategories, useProducts } from "@/hooks/useProducts";
import { useEffect, useState } from "react";
import ProductCard from "./components/ProductCard";
import ShopHero from "./components/ShopHero";
import ShopPagination from "./components/ShopPagination";
import ShopSidebar from "./components/ShopSidebar";
import SortDropdown from "./components/SortDropdown";
import ProductSearch from "./components/ProductSearch";

const PAGE_SIZE = 6;
const DEFAULT_PRICE_RANGE = [0, 5_000_000];

export default function ShopPage() {
  const [search, setSearch] = useState("");
  const debouncedSearch = useDebounce(search, 400);
  const [sort, setSort] = useState("newest");
  const [categoryId, setCategoryId] = useState(null);
  const [priceRange, setPriceRange] = useState(DEFAULT_PRICE_RANGE);
  const [page, setPage] = useState(1);

  useEffect(() => {
    setPage(1);
  }, [debouncedSearch]);

  const query = {
    search: debouncedSearch.trim() || undefined,
    sort,
    categoryId: categoryId ?? undefined,
    minPrice:
      priceRange[0] > DEFAULT_PRICE_RANGE[0] ? priceRange[0] : undefined,
    maxPrice:
      priceRange[1] < DEFAULT_PRICE_RANGE[1] ? priceRange[1] : undefined,
    page,
    pageSize: PAGE_SIZE,
  };

  const { data, isLoading, isError } = useProducts(query);
  const { data: categories = [] } = useProductCategories();
  // 3 sản phẩm mới nhất cho sidebar - tách query riêng, không phụ thuộc filter hiện tại
  // của danh sách chính, để "Sản phẩm gần đây" luôn ổn định dù người dùng đang lọc gì.
  const { data: recentData } = useProducts({
    sort: "newest",
    page: 1,
    pageSize: 3,
  });

  const items = data?.items ?? [];
  const totalCount = data?.totalCount ?? 0;
  const from = totalCount === 0 ? 0 : (page - 1) * PAGE_SIZE + 1;
  const to = Math.min(page * PAGE_SIZE, totalCount);
  const totalCategoryCount = categories.reduce(
    (sum, c) => sum + c.productCount,
    0,
  );

  const changeCategory = (id) => {
    setCategoryId(id);
    setPage(1);
  };

  const applyPrice = (range) => {
    setPriceRange(range);
    setPage(1);
  };

  const changeSort = (value) => {
    setSort(value);
    setPage(1);
  };

  return (
    <>
      <ShopHero />

      <div className="wrapper py-16 md:py-24">
        <div className="grid gap-12 lg:grid-cols-[1fr_280px]">
          <div>
            <div className="mb-8 flex flex-wrap items-center gap-4">
              <ProductSearch value={search} onChange={setSearch} />

              <p className="text-sm text-base-content/50">
                {isLoading
                  ? "Đang tải..."
                  : `Hiển thị ${from} – ${to} trên ${totalCount} sản phẩm`}
              </p>

              <div className="ml-auto">
                <SortDropdown value={sort} onChange={changeSort} />
              </div>
            </div>

            {isError && (
              <p className="py-16 text-center text-error">
                Không tải được danh sách sản phẩm, thử lại sau.
              </p>
            )}

            {!isError && !isLoading && items.length === 0 && (
              <p className="py-16 text-center text-base-content/50">
                Không tìm thấy sản phẩm phù hợp.
              </p>
            )}

            {!isError && items.length > 0 && (
              <div className="grid grid-cols-2 gap-6 md:grid-cols-3">
                {items.map((product) => (
                  <ProductCard key={product.id} product={product} />
                ))}
              </div>
            )}

            <ShopPagination
              page={page}
              pageSize={PAGE_SIZE}
              total={totalCount}
              onPageChange={setPage}
            />
          </div>

          <ShopSidebar
            priceRange={priceRange}
            onPriceApply={applyPrice}
            categories={categories}
            activeCategory={categoryId}
            onCategoryChange={changeCategory}
            totalCount={totalCategoryCount}
            recentProducts={recentData?.items}
          />
        </div>
      </div>
    </>
  );
}
