const PDFDocument = require('pdfkit');

const generatePDF = (data, stream) => {
  const doc = new PDFDocument({ margin: 50 });
  doc.pipe(stream);

  const { user, start_date, end_date, transactions, totalIncome, totalExpenses, netBalance, categoryBreakdown, currency } = data;

  doc.fontSize(20).fillColor('#4f46e5').text('Expense Tracker — Financial Report', { align: 'center' });
  doc.moveDown(0.5);
  doc.fontSize(10).fillColor('#6b7280').text(`Generated for: ${user.first_name} ${user.last_name} (${user.email})`, { align: 'center' });
  doc.text(`Period: ${start_date} to ${end_date}`, { align: 'center' });
  doc.moveDown(1);

  doc.fontSize(14).fillColor('#111827').text('Summary', { underline: true });
  doc.moveDown(0.3);
  doc.fontSize(11).fillColor('#111827');
  doc.text(`Total Income:       ${currency} ${totalIncome.toLocaleString('en-NG', { minimumFractionDigits: 2 })}`);
  doc.text(`Total Expenses:     ${currency} ${totalExpenses.toLocaleString('en-NG', { minimumFractionDigits: 2 })}`);
  doc.text(`Net Balance:        ${currency} ${netBalance.toLocaleString('en-NG', { minimumFractionDigits: 2 })}`);
  doc.moveDown(1);

  doc.fontSize(14).fillColor('#111827').text('Expense Breakdown by Category', { underline: true });
  doc.moveDown(0.3);
  doc.fontSize(10);
  Object.entries(categoryBreakdown).sort((a, b) => b[1] - a[1]).forEach(([cat, amount]) => {
    doc.fillColor('#374151').text(`${cat.padEnd(30)} ${currency} ${amount.toLocaleString('en-NG', { minimumFractionDigits: 2 })}`);
  });
  doc.moveDown(1);

  doc.fontSize(14).fillColor('#111827').text('Transaction History', { underline: true });
  doc.moveDown(0.3);
  doc.fontSize(9).fillColor('#6b7280');
  doc.text('Date        Type       Category              Amount          Description');
  doc.moveTo(50, doc.y).lineTo(560, doc.y).strokeColor('#e5e7eb').stroke();
  doc.moveDown(0.2);

  transactions.forEach((t) => {
    const catName = t.Category ? t.Category.name : '-';
    const line = `${t.date}  ${t.type.padEnd(10)} ${catName.substring(0, 20).padEnd(22)} ${currency} ${parseFloat(t.amount).toFixed(2).padStart(12)}  ${(t.description || '').substring(0, 30)}`;
    doc.fillColor(t.type === 'income' ? '#166534' : '#991b1b').text(line);
  });

  doc.moveDown(1);
  doc.fontSize(8).fillColor('#9ca3af').text(`Report generated on ${new Date().toLocaleString()}`, { align: 'center' });

  doc.end();
};

const generateCSV = (data) => {
  const { transactions, currency } = data;
  const header = 'Date,Type,Category,Amount,Currency,Description';
  const rows = transactions.map((t) => {
    const cat = t.Category ? t.Category.name : '';
    const desc = (t.description || '').replace(/,/g, ';').replace(/"/g, '""');
    return `${t.date},${t.type},${cat},${parseFloat(t.amount).toFixed(2)},${currency},"${desc}"`;
  });
  return [header, ...rows].join('\n');
};

module.exports = { generatePDF, generateCSV };
