import { useState } from 'react'
import { Search } from 'lucide-react'
import Badge from '../../components/common/Badge'
import { orders as initialOrders, users, payments } from '../../data/mockData'
import { useToast } from '../../components/common/Toast'
import { formatPrice, formatDate } from '../../utils/format'

const statusOptions = ['pending','confirmed','processing','shipped','delivered','cancelled']

export default function AdminOrders() {
  const { addToast } = useToast()
  const [orders, setOrders] = useState(initialOrders)
  const [search, setSearch] = useState('')
  const [statusFilter, setStatusFilter] = useState('all')

  const filtered = orders.filter(o => {
    const matchesSearch = !search || o.order_number.toLowerCase().includes(search.toLowerCase())
    const matchesStatus = statusFilter==='all' || o.status===statusFilter
    return matchesSearch && matchesStatus
  })

  const updateStatus = (orderId, newStatus) => {
    setOrders(prev => prev.map(o => o.order_id===orderId ? { ...o, status: newStatus } : o))
    addToast(`Order status updated to ${newStatus} (UI only)`, 'success')
  }

  return (
    <div className="space-y-4">
      <div>
        <h2 className="text-xl font-bold text-gray-900">Orders</h2>
        <p className="text-sm text-gray-500">Manage customer orders</p>
      </div>

      <div className="bg-white rounded-2xl border border-gray-100 p-4 flex flex-col sm:flex-row gap-3">
        <div className="relative flex-1">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-400" />
          <input value={search} onChange={e => setSearch(e.target.value)} placeholder="Search order number..." className="w-full pl-10 pr-4 py-2.5 bg-gray-50 border border-gray-200 rounded-xl text-sm focus:outline-none focus:bg-white focus:border-indigo-300" />
        </div>
        <select value={statusFilter} onChange={e => setStatusFilter(e.target.value)} className="px-4 py-2.5 bg-white border border-gray-200 rounded-xl text-sm">
          <option value="all">All Statuses</option>
          {statusOptions.map(s => <option key={s} value={s} className="capitalize">{s}</option>)}
        </select>
      </div>

      <div className="bg-white rounded-2xl border border-gray-100 overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-sm">
            <thead className="bg-gray-50 border-b border-gray-100">
              <tr className="text-left text-xs font-semibold text-gray-500 uppercase tracking-wider">
                <th className="px-4 py-3">Order ID</th>
                <th className="px-4 py-3">Customer</th>
                <th className="px-4 py-3">Date</th>
                <th className="px-4 py-3">Amount</th>
                <th className="px-4 py-3">Payment</th>
                <th className="px-4 py-3">Status</th>
                <th className="px-4 py-3">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-gray-50">
              {filtered.map(o => {
                const user = users.find(u => u.user_id === o.user_id)
                return (
                  <tr key={o.order_id} className="hover:bg-gray-50/50">
                    <td className="px-4 py-3 font-mono font-bold text-gray-900">{o.order_number}</td>
                    <td className="px-4 py-3">
                      <div>
                        <p className="font-medium text-gray-900">{user?.full_name || 'Unknown'}</p>
                        <p className="text-xs text-gray-500">{user?.email}</p>
                      </div>
                    </td>
                    <td className="px-4 py-3 text-gray-600">{formatDate(o.created_at)}</td>
                    <td className="px-4 py-3 font-semibold">{formatPrice(o.total_amount)}</td>
                    <td className="px-4 py-3"><Badge variant={o.payment_status==='paid'?'success':o.payment_status==='refunded'?'danger':'warning'}>{o.payment_status}</Badge></td>
                    <td className="px-4 py-3">
                      <select
                        value={o.status}
                        onChange={e => updateStatus(o.order_id, e.target.value)}
                        className={`px-2 py-1 rounded-full text-xs font-semibold border-0 focus:ring-2 focus:ring-indigo-500 cursor-pointer
                          ${o.status==='delivered'?'bg-emerald-50 text-emerald-700':o.status==='cancelled'?'bg-red-50 text-red-700':o.status==='shipped'?'bg-blue-50 text-blue-700':'bg-amber-50 text-amber-700'}`}
                      >
                        {statusOptions.map(s => <option key={s} value={s}>{s}</option>)}
                      </select>
                    </td>
                    <td className="px-4 py-3">
                      <button onClick={() => addToast('Order details — UI only','info')} className="text-xs font-medium text-indigo-600 hover:text-indigo-700">View</button>
                    </td>
                  </tr>
                )
              })}
            </tbody>
          </table>
        </div>
        {filtered.length===0 && <p className="text-center py-10 text-sm text-gray-500">No orders found.</p>}
      </div>
    </div>
  )
}
