import { Paginator } from "primereact/paginator";

const paginatorPt = {
  root: { className: "mt-12 flex justify-center bg-transparent" },
  pages: { className: "flex gap-2" },
  pageButton: ({ context }) => ({
    className: `flex size-9 items-center justify-center rounded-full text-sm transition-colors ${
      context.active
        ? "bg-primary text-primary-content"
        : "text-base-content/60 hover:bg-base-300"
    }`,
  }),
  prevPageButton: {
    className:
      "flex size-9 items-center justify-center rounded-full text-base-content/60 hover:bg-base-300",
  },
  nextPageButton: {
    className:
      "flex size-9 items-center justify-center rounded-full text-base-content/60 hover:bg-base-300",
  },
};

export default function ShopPagination({
  page,
  pageSize,
  total,
  onPageChange,
}) {
  if (total <= pageSize) return null;

  return (
    <Paginator
      first={(page - 1) * pageSize}
      rows={pageSize}
      totalRecords={total}
      onPageChange={(e) => onPageChange(e.page + 1)}
      pt={paginatorPt}
    />
  );
}
