import type { Cell, Row } from 'write-excel-file/browser'
import { decimalAmount, months, type Category, type Expense, type ExpenseFilters } from './expenses'

export type ExportFormat = 'xlsx' | 'pdf'

function amountCell(cents: bigint): Cell {
  // Excel retains 15 significant digits. Preserve larger centavo amounts as exact text.
  if (cents > 999_999_999_999_999n) return decimalAmount(cents)
  return { value: Number(cents) / 100, format: '#,##0.00' }
}

export async function exportExpenses(format: ExportFormat, { year, month, categoryId }: ExpenseFilters, expenses: Expense[], categories: Category[]) {
  const names = new Map(categories.map(c => [c.id, c.name]))
  const scope = names.get(categoryId) ?? 'All categories'
  const monthLabel = months.find(m => m.value === month)?.label ?? 'All months'
  const period = monthLabel + ' · ' + (year || 'All years')
  const filename = `expenses-${year || 'all-years'}-${month || 'all-months'}.${format}`
  const headers = ['Date', 'Description', 'Category', 'Amount (PHP)']
  const total = expenses.reduce((sum, e) => sum + e.cents, 0n)

  if (format === 'xlsx') {
    const { default: writeWorkbook } = await import('write-excel-file/browser')
    const rows: Row[] = [
      headers.map(value => ({ value, fontWeight: 'bold', backgroundColor: '#dcf6f3' })),
      ...expenses.map(e => [e.date, e.description, names.get(e.categoryId), amountCell(e.cents)]),
      [{ value: 'Total', fontWeight: 'bold' }, null, null, amountCell(total)],
    ]
    await writeWorkbook(rows, { sheet: 'Expenses', columns: [16, 48, 24, 24].map(width => ({ width })) }).toFile(filename)
    return filename
  }

  const [{ default: pdfMake }, { default: fonts }] = await Promise.all([
    import('pdfmake/build/pdfmake'), import('pdfmake/build/vfs_fonts'),
  ])
  pdfMake.addVirtualFileSystem(fonts)
  await pdfMake.createPdf({
    info: { title: 'Expense report — ' + period },
    defaultStyle: { fontSize: 10, color: '#231f21' },
    content: [
      { text: 'Expense report', fontSize: 21, bold: true },
      { text: period + ' · ' + scope, margin: [0, 5, 0, 16] },
      { table: {
        headerRows: 1, widths: [66, '*', 106, 116],
        body: [
          headers.map(text => ({ text, bold: true, fillColor: '#dcf6f3' })),
          ...expenses.map(e => [e.date, e.description, names.get(e.categoryId) ?? '', { text: decimalAmount(e.cents), alignment: 'right' as const }]),
          [{ text: 'Total', bold: true }, '', '', { text: decimalAmount(total), alignment: 'right', bold: true }],
        ],
      }, layout: 'lightHorizontalLines' },
    ],
  }).download(filename)
  return filename
}
