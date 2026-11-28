import PDFDocument from 'pdfkit';

/**
 * Streams a clean Marina Shoes branded PDF invoice to the HTTP response.
 */
export function generateInvoicePdf(res, { order, settings }) {
  const doc = new PDFDocument({ margin: 45, size: 'A4' });
  const shopName = settings?.shopName?.en || 'Marina Shoes';
  const currency = settings?.currency || 'SAR';
  const address = settings?.address?.en || 'Marina Boulevard, Shop 12';
  const phone = settings?.phone || '+966 50 000 0000';

  res.setHeader('Content-Type', 'application/pdf');
  res.setHeader('Content-Disposition', `attachment; filename="invoice-${order.orderNumber}.pdf"`);
  doc.pipe(res);

  // Header Banner
  doc.rect(0, 0, doc.page.width, 95).fill('#2F2D6C');
  doc.fillColor('#FFFFFF').fontSize(22).font('Helvetica-Bold').text(shopName, 45, 28);
  doc.fontSize(10).font('Helvetica').text(`${address}  |  ${phone}`, 45, 58);
  doc.fontSize(16).font('Helvetica-Bold').text('TAX INVOICE', 400, 32, { align: 'right', width: 150 });
  doc.fontSize(10).font('Helvetica').text(`#${order.orderNumber}`, 400, 56, { align: 'right', width: 150 });

  doc.fillColor('#212529');
  let y = 120;

  // Order & Customer Details
  doc.fontSize(10).font('Helvetica-Bold').text('Bill To:', 45, y);
  doc.font('Helvetica').text(order.customer?.name || 'Walk-in Customer', 45, y + 16);
  if (order.customer?.phone) doc.text(`Phone: ${order.customer.phone}`, 45, y + 30);
  if (order.customer?.email) doc.text(`Email: ${order.customer.email}`, 45, y + 44);

  doc.font('Helvetica-Bold').text('Invoice Details:', 340, y);
  doc.font('Helvetica').text(`Date: ${new Date(order.createdAt).toLocaleString('en-US')}`, 340, y + 16);
  doc.text(`Payment Method: ${String(order.paymentMethod || 'cash').toUpperCase()}`, 340, y + 30);
  doc.text(`Status: ${String(order.status || 'completed').toUpperCase()}`, 340, y + 44);

  y += 75;

  // Table Header
  doc.rect(45, y, 505, 24).fill('#006DC2');
  doc.fillColor('#FFFFFF').font('Helvetica-Bold').fontSize(9.5);
  doc.text('Item', 55, y + 7, { width: 195 });
  doc.text('Size / Color', 255, y + 7, { width: 100 });
  doc.text('Qty', 360, y + 7, { width: 45, align: 'right' });
  doc.text('Unit Price', 410, y + 7, { width: 65, align: 'right' });
  doc.text('Total', 480, y + 7, { width: 62, align: 'right' });

  y += 28;
  doc.fillColor('#212529').font('Helvetica').fontSize(9.5);

  for (const item of order.items || []) {
    const itemName = item.productName?.en || item.sku || 'Shoe Item';
    const lineTotal = (Number(item.qty) * Number(item.price)).toFixed(2);

    doc.text(itemName, 55, y, { width: 195 });
    doc.text(`${item.size} / ${item.color}`, 255, y, { width: 100 });
    doc.text(String(item.qty), 360, y, { width: 45, align: 'right' });
    doc.text(`${Number(item.price).toFixed(2)}`, 410, y, { width: 65, align: 'right' });
    doc.text(`${lineTotal}`, 480, y, { width: 62, align: 'right' });

    y += 22;
    doc.moveTo(45, y - 4).lineTo(550, y - 4).strokeColor('#E9ECEF').stroke();
  }

  y += 16;

  // Totals
  const drawTotalRow = (label, value, bold = false) => {
    doc.font(bold ? 'Helvetica-Bold' : 'Helvetica').fontSize(bold ? 11 : 10);
    doc.text(label, 350, y, { width: 120, align: 'right' });
    doc.text(`${Number(value).toFixed(2)} ${currency}`, 475, y, { width: 70, align: 'right' });
    y += 18;
  };

  drawTotalRow('Subtotal:', order.subtotal);
  if (Number(order.discount) > 0) {
    drawTotalRow('Discount:', -Number(order.discount));
  }
  drawTotalRow(`Tax (${settings?.taxRate ?? 15}%):`, order.tax);
  doc.moveTo(360, y).lineTo(550, y).strokeColor('#2F2D6C').stroke();
  y += 8;
  drawTotalRow('Grand Total:', order.total, true);

  // Footer
  doc.fontSize(9).font('Helvetica').fillColor('#777777')
    .text(`Thank you for shopping at ${shopName}!  |  Powered by Marina Shoes ERP`, 45, 760, {
      align: 'center',
      width: 505,
    });

  doc.end();
}
