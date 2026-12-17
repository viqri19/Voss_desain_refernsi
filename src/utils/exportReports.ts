import {
  calcNights,
  formatShortIdDate,
  getRemainingAmount,
} from '../data/reservations';
import { Reservation } from '../types/reservation';

function escapeXml(value: string): string {
  return value
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&apos;');
}

export function exportScheduleExcel(
  reservations: Reservation[],
  filterSummary: string
): void {
  const headers = [
    'Kode Booking',
    'Nama Tamu',
    'No. HP',
    'Jumlah Tamu',
    'Kavling',
    'Area / Spot',
    'Paket',
    'Add-on',
    'Check-in',
    'Check-out',
    'Malam',
    'Status Reservasi',
    'Status Pembayaran',
    'Total Tagihan (Rp)',
    'Sudah Dibayar (Rp)',
    'Sisa Tagihan (Rp)',
    'Sumber',
    'Catatan',
  ];

  const rowsXml = reservations
    .map((r) => {
      const nights = calcNights(r.checkInDate, r.checkOutDate);
      const remaining = getRemainingAmount(r);
      const cells: { type: 'String' | 'Number'; value: string | number }[] = [
        { type: 'String', value: r.bookingCode },
        { type: 'String', value: r.guestName },
        { type: 'String', value: r.guestPhone },
        { type: 'Number', value: r.guestCount },
        { type: 'String', value: r.kavling },
        { type: 'String', value: r.spotArea },
        { type: 'String', value: r.packageName },
        { type: 'String', value: r.addOn || '-' },
        { type: 'String', value: formatShortIdDate(r.checkInDate, true) },
        { type: 'String', value: formatShortIdDate(r.checkOutDate, true) },
        { type: 'Number', value: nights },
        { type: 'String', value: r.status },
        { type: 'String', value: r.paymentStatus },
        { type: 'Number', value: r.totalAmount },
        { type: 'Number', value: r.paidAmount },
        { type: 'Number', value: remaining },
        { type: 'String', value: r.source },
        { type: 'String', value: r.notes || '-' },
      ];
      return `<Row>${cells
        .map(
          (c) =>
            `<Cell ss:StyleID="Cell"><Data ss:Type="${c.type}">${escapeXml(
              String(c.value)
            )}</Data></Cell>`
        )
        .join('')}</Row>`;
    })
    .join('');

  const xml = `<?xml version="1.0" encoding="UTF-8"?>
<?mso-application progid="Excel.Sheet"?>
<Workbook xmlns="urn:schemas-microsoft-com:office:spreadsheet"
 xmlns:ss="urn:schemas-microsoft-com:office:spreadsheet">
 <Styles>
  <Style ss:ID="Title">
   <Font ss:Bold="1" ss:Size="13" ss:Color="#0B1F4B"/>
  </Style>
  <Style ss:ID="Sub">
   <Font ss:Size="10" ss:Color="#647DA6"/>
  </Style>
  <Style ss:ID="Header">
   <Font ss:Bold="1" ss:Size="10" ss:Color="#FFFFFF"/>
   <Interior ss:Color="#0B235A" ss:Pattern="Solid"/>
  </Style>
  <Style ss:ID="Cell">
   <Font ss:Size="10" ss:Color="#0F1E3D"/>
   <Borders>
    <Border ss:Position="Bottom" ss:LineStyle="Continuous" ss:Weight="1" ss:Color="#E0E9F6"/>
   </Borders>
  </Style>
 </Styles>
 <Worksheet ss:Name="Jadwal Reservasi">
  <Table>
   <Row><Cell ss:StyleID="Title"><Data ss:Type="String">Jadwal Reservasi - Lembayung Pinus Cikole</Data></Cell></Row>
   <Row><Cell ss:StyleID="Sub"><Data ss:Type="String">${escapeXml(
     `Filter: ${filterSummary} | Jumlah: ${reservations.length} reservasi | Tanggal cetak: 16 Jun 2026`
   )}</Data></Cell></Row>
   <Row/>
   <Row>${headers
     .map(
       (h) =>
         `<Cell ss:StyleID="Header"><Data ss:Type="String">${escapeXml(
           h
         )}</Data></Cell>`
     )
     .join('')}</Row>
   ${rowsXml}
  </Table>
 </Worksheet>
</Workbook>`;

  const blob = new Blob([xml], {
    type: 'application/vnd.ms-excel;charset=utf-8;',
  });
  const url = URL.createObjectURL(blob);
  const link = document.createElement('a');
  link.href = url;
  link.setAttribute('download', 'jadwal-reservasi-lembayung-pinus.xls');
  document.body.appendChild(link);
  link.click();
  document.body.removeChild(link);
  URL.revokeObjectURL(url);
}

export interface PdfLine {
  text: string;
  size?: number;
  bold?: boolean;
  mono?: boolean;
  gapAfter?: number;
}

function sanitizePdfText(raw: string): string {
  return raw
    .replace(/→/g, '->')
    .replace(/[•·]/g, '-')
    .replace(/[–—]/g, '-')
    .replace(/[^\x20-\x7E]/g, ' ')
    .replace(/\\/g, '\\\\')
    .replace(/\(/g, '\\(')
    .replace(/\)/g, '\\)');
}

export function downloadPdfDocument(options: {
  filename: string;
  pageSize: 'a4' | 'thermal';
  lines: PdfLine[];
}): void {
  const { filename, pageSize, lines } = options;
  const pageWidth = pageSize === 'thermal' ? 226 : 595;
  const marginX = pageSize === 'thermal' ? 14 : 44;

  const estimatedHeight =
    pageSize === 'thermal'
      ? Math.max(
          340,
          44 +
            lines.reduce(
              (acc, l) => acc + (l.size ?? 9) + 5 + (l.gapAfter ?? 2),
              0
            )
        )
      : 842;

  let cursorY = estimatedHeight - (pageSize === 'thermal' ? 24 : 48);
  const streamChunks: string[] = [];

  for (const line of lines) {
    const fontSize = line.size ?? (pageSize === 'thermal' ? 9 : 11);
    const fontKey = line.mono
      ? line.bold
        ? '/F4'
        : '/F3'
      : line.bold
      ? '/F2'
      : '/F1';

    streamChunks.push(
      `BT ${fontKey} ${fontSize} Tf ${marginX} ${cursorY.toFixed(
        1
      )} Td (${sanitizePdfText(line.text)}) Tj ET`
    );

    cursorY -= fontSize + 5 + (line.gapAfter ?? 2);
    if (cursorY < 20) break;
  }

  const contentStream = streamChunks.join('\n');
  const encoder = new TextEncoder();
  const streamByteLen = encoder.encode(contentStream).length;

  const objects: string[] = [
    '1 0 obj\n<< /Type /Catalog /Pages 2 0 R >>\nendobj\n',
    '2 0 obj\n<< /Type /Pages /Kids [3 0 R] /Count 1 >>\nendobj\n',
    `3 0 obj\n<< /Type /Page /Parent 2 0 R /MediaBox [0 0 ${pageWidth} ${estimatedHeight}] /Resources << /Font << /F1 4 0 R /F2 5 0 R /F3 6 0 R /F4 7 0 R >> >> /Contents 8 0 R >>\nendobj\n`,
    '4 0 obj\n<< /Type /Font /Subtype /Type1 /BaseFont /Helvetica >>\nendobj\n',
    '5 0 obj\n<< /Type /Font /Subtype /Type1 /BaseFont /Helvetica-Bold >>\nendobj\n',
    '6 0 obj\n<< /Type /Font /Subtype /Type1 /BaseFont /Courier >>\nendobj\n',
    '7 0 obj\n<< /Type /Font /Subtype /Type1 /BaseFont /Courier-Bold >>\nendobj\n',
    `8 0 obj\n<< /Length ${streamByteLen} >>\nstream\n${contentStream}\nendstream\nendobj\n`,
  ];

  const header = '%PDF-1.4\n';
  let body = '';
  const offsets: number[] = [];
  let runningBytes = encoder.encode(header).length;

  for (const obj of objects) {
    offsets.push(runningBytes);
    body += obj;
    runningBytes += encoder.encode(obj).length;
  }

  const xrefOffset = runningBytes;
  const xrefLines = [
    `xref\n0 ${objects.length + 1}\n`,
    '0000000000 65535 f \n',
    ...offsets.map((off) => `${String(off).padStart(10, '0')} 00000 n \n`),
  ];
  const trailer = `trailer\n<< /Size ${objects.length + 1} /Root 1 0 R >>\nstartxref\n${xrefOffset}\n%%EOF`;

  const fullPdf = header + body + xrefLines.join('') + trailer;
  const blob = new Blob([fullPdf], { type: 'application/pdf' });
  const url = URL.createObjectURL(blob);
  const link = document.createElement('a');
  link.href = url;
  link.setAttribute('download', filename);
  document.body.appendChild(link);
  link.click();
  document.body.removeChild(link);
  URL.revokeObjectURL(url);
}
