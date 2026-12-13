export const formatPrice = (amount) => `₹${Number(amount).toLocaleString('en-IN')}`
export const formatDate = (iso) => new Date(iso).toLocaleDateString('en-IN', { year: 'numeric', month: 'short', day: 'numeric' })
export const formatDateTime = (iso) => new Date(iso).toLocaleString('en-IN', { year: 'numeric', month: 'short', day: 'numeric', hour: '2-digit', minute: '2-digit' })
