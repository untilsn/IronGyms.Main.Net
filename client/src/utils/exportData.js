// Cột export: { header: "Họ tên", value: (row) => row.fullName }
// Thư viện nặng (xlsx, jspdf) được import động, chỉ tải khi người dùng bấm xuất.

function download(blob, filename) {
  const url = URL.createObjectURL(blob);
  const a = document.createElement("a");
  a.href = url;
  a.download = filename;
  a.click();
  URL.revokeObjectURL(url);
}

// Chống CSV injection: ô bắt đầu bằng = + - @ sẽ bị Excel hiểu là công thức.
function csvCell(value) {
  let s = String(value ?? "");
  if (/^[=+\-@\t\r]/.test(s)) s = `'${s}`;
  return `"${s.replace(/"/g, '""')}"`;
}

function exportCsv({ columns, rows, filename }) {
  const lines = [
    columns.map((c) => csvCell(c.header)).join(","),
    ...rows.map((r) => columns.map((c) => csvCell(c.value(r))).join(",")),
  ];
  // BOM để Excel mở file CSV tiếng Việt không bị lỗi font.
  const blob = new Blob(["\uFEFF" + lines.join("\r\n")], {
    type: "text/csv;charset=utf-8",
  });
  download(blob, `${filename}.csv`);
}

async function exportXlsx({ columns, rows, filename, sheetName = "Dữ liệu" }) {
  const XLSX = await import("xlsx");
  const aoa = [
    columns.map((c) => c.header),
    ...rows.map((r) => columns.map((c) => c.value(r) ?? "")),
  ];
  const ws = XLSX.utils.aoa_to_sheet(aoa);
  ws["!cols"] = columns.map((c, i) => ({
    wch: Math.min(
      40,
      aoa.reduce((max, row) => Math.max(max, String(row[i]).length), 0) + 2,
    ),
  }));
  const wb = XLSX.utils.book_new();
  XLSX.utils.book_append_sheet(wb, ws, sheetName);
  XLSX.writeFile(wb, `${filename}.xlsx`);
}

// Font mặc định của jsPDF không có chữ có dấu -> phải nhúng TTF.
// Đặt file public/fonts/Roboto-Regular.ttf (tải từ Google Fonts).

let fontBase64;

async function loadFont() {
  const url = "/fonts/Roboto-Regular.ttf";

  console.log("[PDF] Đang tải font:", url);

  const response = await fetch(url);
  const contentType = response.headers.get("content-type");
  const buffer = await response.arrayBuffer();

  console.log("[PDF] Status:", response.status);
  console.log("[PDF] Content-Type:", contentType);
  console.log("[PDF] Kích thước:", buffer.byteLength, "bytes");

  if (!response.ok) {
    throw new Error(`Tải font thất bại: HTTP ${response.status}`);
  }

  if (contentType?.includes("text/html")) {
    throw new Error(
      "Server trả về HTML thay vì font. Kiểm tra public/fonts/Roboto-Regular.ttf",
    );
  }

  if (buffer.byteLength === 0) {
    throw new Error("File font rỗng.");
  }

  const bytes = new Uint8Array(buffer);
  let binary = "";

  for (let i = 0; i < bytes.length; i += 0x8000) {
    binary += String.fromCharCode(...bytes.subarray(i, i + 0x8000));
  }

  return btoa(binary);
}

async function exportPdf({
  columns,
  rows,
  filename,
  title,
  orientation = "landscape",
}) {
  const [{ jsPDF }, { default: autoTable }, font] = await Promise.all([
    import("jspdf"),
    import("jspdf-autotable"),
    loadFont(),
  ]);

  const doc = new jsPDF({ orientation });

  doc.addFileToVFS("Roboto-Regular.ttf", font);
  doc.addFont("Roboto-Regular.ttf", "Roboto", "normal");
  doc.setFont("Roboto", "normal");

  if (title) {
    doc.setFontSize(14);
    doc.text(title, 14, 15);
  }

  autoTable(doc, {
    startY: title ? 22 : 14,
    head: [columns.map((column) => column.header)],
    body: rows.map((row) =>
      columns.map((column) => String(column.value(row) ?? "")),
    ),
    styles: {
      font: "Roboto",
      fontStyle: "normal",
      fontSize: 9,
      overflow: "linebreak",
      cellPadding: 3,
    },
    headStyles: {
      font: "Roboto",
      fontStyle: "normal",
      fillColor: [240, 112, 48],
      textColor: 255,
    },
  });

  doc.save(`${filename}.pdf`);
}

const EXPORTERS = { csv: exportCsv, xlsx: exportXlsx, pdf: exportPdf };

export const exportData = (type, options) => EXPORTERS[type](options);

// Gom mọi trang của 1 API phân trang (để export "tất cả kết quả đang lọc").
// fetchPage({ page, pageSize }) phải trả { items, totalCount }.
export async function fetchAllPages(
  fetchPage,
  { pageSize = 100, maxRows = 10000 } = {},
) {
  const rows = [];
  let page = 1;
  let total = Infinity;

  while (rows.length < total && rows.length < maxRows) {
    const res = await fetchPage({ page, pageSize });
    if (res.items.length === 0) break;
    rows.push(...res.items);
    total = res.totalCount;
    page++;
  }
  return rows;
}
