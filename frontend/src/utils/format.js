export const currency = (value) => new Intl.NumberFormat('en-IN', { style: 'currency', currency: 'INR', maximumFractionDigits: 0 }).format(value)
export const nightsBetween = (start, end) => start && end ? Math.max(1, Math.round((new Date(end) - new Date(start)) / 86400000)) : 1
export const today = new Date().toISOString().split('T')[0]
export const formatDate = (iso) => {
  if (!iso) return '—'
  const [y, m, d] = iso.split('-')
  return `${d}-${m}-${y}`
}
