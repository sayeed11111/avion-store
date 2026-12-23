// Builds a CSV file (Excel-friendly) and downloads it.
export function downloadCsv(filename, columns, rows) {
  const cell = (v) => {
    const s = v === null || v === undefined ? '' : String(v)
    return /[",\n;]/.test(s) ? `"${s.replace(/"/g, '""')}"` : s
  }
  const lines = [columns.map((c) => cell(c.label)).join(','), ...rows.map((r) => columns.map((c) => cell(c.value(r))).join(','))]
  const blob = new Blob(['﻿' + lines.join('\r\n')], { type: 'text/csv;charset=utf-8' })
  const url = URL.createObjectURL(blob)
  const a = document.createElement('a')
  a.href = url
  a.download = filename
  document.body.appendChild(a)
  a.click()
  a.remove()
  setTimeout(() => URL.revokeObjectURL(url), 1000)
}

export const today = () => new Date().toISOString().slice(0, 10)

export function exportOrders(orders) {
  downloadCsv(
    `avion-orders-${today()}.csv`,
    [
      { label: 'Order', value: (o) => o.id },
      { label: 'Date', value: (o) => o.createdAt?.slice(0, 10) },
      { label: 'Customer', value: (o) => o.customer },
      { label: 'Email', value: (o) => o.email },
      { label: 'Address', value: (o) => o.address },
      { label: 'Pieces', value: (o) => (o.items ?? []).map((it) => `${it.qty}x ${it.name}`).join('; ') },
      { label: 'Subtotal', value: (o) => o.subtotal },
      { label: 'Discount', value: (o) => o.discount },
      { label: 'Promo', value: (o) => o.promo ?? '' },
      { label: 'Total', value: (o) => o.total },
      { label: 'Status', value: (o) => o.status },
    ],
    orders,
  )
}
