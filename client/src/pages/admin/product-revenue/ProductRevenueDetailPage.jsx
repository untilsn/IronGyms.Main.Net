import { ArrowLeft, Store, TrendingUp } from "lucide-react";
import { Link, useLocation, useParams } from "react-router-dom";

import AdminCard from "@/components/admin/AdminCard";
import AdminStatTile from "@/components/admin/AdminStatTile";
import Button from "@/components/ui/Button";
import DataTable from "@/components/ui/DataTable";
import NativeSelect from "@/components/ui/NativeSelect";
import Pill from "@/components/ui/Pill";
import {
  useAdminProductRevenueDetail,
  useAdminProductSales,
} from "@/hooks/admin/useAdminProductRevenue";
import { useTableParams } from "@/hooks/useTableParams";
import { formatCurrency } from "@/utils/formatCurrency";
import { getProductStatus, getStockStatus } from "@/utils/productStatus";

import ProductThumb from "./components/ProductThumb";
import { productSalesColumns } from "./components/productSalesColumns";
import RevenueChart from "./components/RevenueChart";
import RevenueRangeFilter from "./components/RevenueRangeFilter";

const DEFAULTS = {
  from: "",
  to: "",
  status: "", // "" | paid | pending | returned
  page: 1,
  pageSize: 10,
};

export default function ProductRevenueDetailPage() {
  const { id } = useParams();
  const location = useLocation();
  const [params, setParams] = useTableParams({ defaults: DEFAULTS });

  // Danh sách truyền sang địa chỉ của chính nó (kèm bộ lọc) để Quay lại về đúng chỗ.
  const backTo = location.state?.backTo ?? "/admin/product-revenue";

  const range = {
    from: params.from || undefined,
    to: params.to || undefined,
  };
  const {
    data: detail,
    isLoading,
    isError,
    refetch,
  } = useAdminProductRevenueDetail(id, range);
  const sales = useAdminProductSales(id, {
    ...range,
    status: params.status || undefined,
    page: params.page,
    pageSize: params.pageSize,
  });

  const topBar = (
    <div className="mb-5 flex flex-wrap items-center justify-between gap-3">
      <Link
        to={backTo}
        className="inline-flex items-center gap-2 text-sm text-base-content/60 transition-colors hover:text-base-content"
      >
        <ArrowLeft size={16} />
        Doanh thu sản phẩm
      </Link>
      {detail && (
        <Button
          to={`/admin/products/${id}`}
          state={{ backTo: `${location.pathname}${location.search}` }}
          size="sm"
          variant="outline"
          fullWidth={false}
          leftIcon={<Store size={14} />}
        >
          Quản lý sản phẩm
        </Button>
      )}
    </div>
  );

  if (isError && !detail) {
    return (
      <>
        {topBar}
        <div className="flex flex-col items-center gap-3 rounded-box border border-error/30 bg-error/5 px-6 py-10 text-center">
          <p className="text-sm text-error">
            Không tải được doanh thu của sản phẩm này (có thể sản phẩm không còn
            tồn tại).
          </p>
          <Button
            size="sm"
            variant="ghost"
            fullWidth={false}
            onClick={() => refetch()}
          >
            Thử lại
          </Button>
        </div>
      </>
    );
  }

  if (isLoading || !detail) {
    return (
      <>
        {topBar}
        <div className="space-y-4">
          <div className="h-28 animate-pulse rounded-box bg-base-200" />
          <div className="h-24 animate-pulse rounded-box bg-base-200" />
          <div className="h-96 animate-pulse rounded-box bg-base-200" />
        </div>
      </>
    );
  }

  const { summary, series } = detail;
  const items = sales.data?.items ?? [];
  const totalCount = sales.data?.totalCount ?? 0;
  const stock = getStockStatus(detail.stockQuantity);

  return (
    <>
      {topBar}

      <div className="space-y-4">
        <section className="flex items-center gap-5 rounded-box border border-base-content/10 bg-base-200 p-5">
          <ProductThumb src={detail.imageUrl} className="size-20 rounded-box" />
          <div className="min-w-0 flex-1">
            <p className="text-xs font-bold tracking-widest text-primary uppercase">
              {detail.categoryName}
            </p>
            <h1 className="mt-1 font-display text-2xl font-bold md:text-3xl">
              {detail.productName}
            </h1>
            <div className="mt-2 flex flex-wrap items-center gap-x-4 gap-y-1.5 text-sm text-base-content/60">
              <span>Giá hiện tại {formatCurrency(detail.currentPrice)}</span>
              <span>
                Tồn kho {detail.stockQuantity.toLocaleString("vi-VN")}
              </span>
              <Pill
                cfg={getProductStatus(detail.isActive)}
                className="px-2 py-0.5 text-[11px]"
              />
              {detail.isActive && detail.stockQuantity <= 10 && (
                <Pill cfg={stock} className="px-2 py-0.5 text-[11px]" />
              )}
            </div>
          </div>
        </section>

        <RevenueRangeFilter
          from={params.from}
          to={params.to}
          onChange={setParams}
        />

        <div className="grid grid-cols-2 gap-3 lg:grid-cols-5">
          <AdminStatTile
            className="col-span-2 lg:col-span-1"
            label="Doanh thu"
            tone="success"
            value={formatCurrency(summary.revenue)}
            valueClassName="text-2xl"
            hint={`${detail.revenueShare.toLocaleString("vi-VN")}% doanh thu mọi sản phẩm`}
          />
          <AdminStatTile
            label="Đã bán"
            tone="primary"
            value={summary.unitsSold.toLocaleString("vi-VN")}
            hint={`${summary.orderCount.toLocaleString("vi-VN")} đơn hàng`}
          />
          <AdminStatTile
            label="Giá bán TB"
            tone="info"
            value={
              summary.unitsSold > 0 ? formatCurrency(detail.averagePrice) : "—"
            }
            valueClassName="text-2xl"
            hint="Theo giá lúc bán"
          />
          <AdminStatTile
            label="Chờ thu"
            tone="warning"
            value={formatCurrency(summary.pendingAmount)}
            valueClassName="text-2xl"
            hint={`${summary.pendingOrders} đơn chưa thanh toán`}
          />
          <AdminStatTile
            label="Hoàn / huỷ"
            tone="error"
            value={formatCurrency(summary.returnedAmount)}
            valueClassName="text-2xl"
            hint={`${summary.returnedOrders} đơn đã thu rồi huỷ/hoàn`}
          />
        </div>

        <AdminCard
          title={`Doanh thu theo ${series.granularity === "month" ? "tháng" : "ngày"}`}
          icon={TrendingUp}
        >
          <RevenueChart series={series} />
        </AdminCard>

        <div className="flex flex-wrap items-center justify-between gap-3 pt-2">
          <h2 className="font-display text-sm font-bold tracking-widest text-primary uppercase">
            Các lần bán
          </h2>
          <NativeSelect
            aria-label="Trạng thái thu tiền"
            value={params.status}
            onChange={(e) => setParams({ status: e.target.value })}
            selectClassName="w-auto"
          >
            <option value="">Mọi trạng thái</option>
            <option value="paid">Đã thu</option>
            <option value="pending">Chờ thu</option>
            <option value="returned">Hoàn / huỷ</option>
          </NativeSelect>
        </div>

        <DataTable
          columns={productSalesColumns}
          data={items}
          getRowId={(l) => `${l.orderId}-${l.at}`}
          loading={sales.isLoading}
          fetching={sales.isFetching}
          emptyText={
            params.status || params.from || params.to
              ? "Không có lần bán phù hợp bộ lọc"
              : "Sản phẩm này chưa có lần bán nào"
          }
          page={params.page}
          pageSize={params.pageSize}
          totalCount={totalCount}
          onPageChange={(page) => setParams({ page })}
          onPageSizeChange={(pageSize) => setParams({ pageSize })}
        />

        <p className="text-xs text-base-content/40">
          Giá lúc bán là giá tại thời điểm đặt hàng nên không đổi khi bạn sửa
          giá sản phẩm. Thời gian là ngày thu tiền (đơn chưa thu thì là ngày
          đặt), theo giờ Việt Nam.
        </p>
      </div>
    </>
  );
}
