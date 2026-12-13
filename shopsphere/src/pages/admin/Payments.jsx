import { useState } from 'react'
import { Search } from 'lucide-react'
import Badge from '../../components/common/Badge'
import { payments, orders, users } from '../../data/mockData'
import { formatPrice, formatDateTime } from '../../utils/format'

export default function AdminPayments() {
  const [search, setSearch] = useState('')
  const [statusFilter, setStatusFilter] = useState('all')
  const [methodFilter, setMethodFilter] = useState('all')

  const filtered = payments.filter(p => {
    const order = orders.find(o => o.order_id === p.order_id)
    const matchesSearch = !search || (p.transaction_id && p.transaction_id.toLowerCase().includes(search.toLowerCase())) || (order && order.order_number.toLowerCase().includes(search.toLowerCase()))
    const matchesStatus = statusFilter==='all' || p.status===statusFilter
    const matchesMethod = methodFilter==='all' || p.payment_method===methodFilter
    return matchesSearch && matchesStatus && matchesMethod
  })

  return (
    <div className="space-y-4">
      <div>
        <h2 className="text-xl font-bold text-gray-900">Payments</h2>
        <p className="text-sm text-gray-500">Track and manage transactions</p>
      </div>

      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        {[
          { label: 'Total Collected', value: `₹${(payments.filter(p=>p.status==='completed').reduce((s,p)=>s+p.amount,0)/100000).toFixed(1)}L`, color: 'emerald' },
          { label: 'Pending', value: payments.filter(p=>p.status==='pending').length, color: 'amber' },
          { label: 'Refunded', value: `₹${payments.filter(p=>p.status==='refunded').reduce((s,p)=>s+p.refund_amount,0).toLocaleString('en-IN')}`, color: 'red' },
          { label: 'Success Rate', value: `${Math.round(payments.filter(p=>p.status==='completed').length / payments.length * 100)}%`, color: 'indigo' },
        ].map(s => (
          <div key={s.label} className="bg-white rounded-2xl border border-gray-100 p-4 text-center">
            <p className="text-xl font-bold text-gray-900">{s.value}</p>
            <p className="text-xs font-medium text-gray-500 uppercase tracking-wider">{s.label}</p>
          </div>
        ))}
      </div>

      <div className="bg-white rounded-2xl border border-gray-100 p-4 flex flex-col lg:flex-row gap-3">
        <div className="relative flex-1">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-400" />
          <input value={search} onChange={e => setSearch(e.target.value)} placeholder="Search transaction or order..." className="w-full pl-10 pr-4 py-2.5 bg-gray-50 border border-gray-200 rounded-xl text-sm focus:outline-none focus:bg-white focus:border-indigo-300" />
        </div>
        <select value={statusFilter} onChange={e => setStatusFilter(e.target.value)} className="px-4 py-2.5 bg-white border border-gray-200 rounded-xl text-sm">
          <option value="all">All Statuses</option>
          <option value="completed">Completed</option>
          <option value="pending">Pending</option>
          <option value="failed">Failed</option>
          <option value="refunded">Refunded</option>
        </select>
        <select value={methodFilter} onChange={e => setMethodFilter(e.target.value)} className="px-4 py-2.5 bg-white border border-gray-200 rounded-xl text-sm">
          <option value="all">All Methods</option>
          <option value="card">Card</option>
          <option value="upi">UPI</option>
          <option value="cod">COD</option>
          <option value="netbanking">Net Banking</option>
        </select>
      </div>

      <div className="bg-white rounded-2xl border border-gray-100 overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-sm">
            <thead className="bg-gray-50 border-b border-gray-100">
              <tr className="text-left text-xs font-semibold text-gray-500 uppercase tracking-wider">
                <th className="px-4 py-3">Payment ID</th>
                <th className="px-4 py-3">Order ID</th>
                <th className="px-4 py-3">Customer</th>
                <th className="px-4 py-3">Amount</th>
                <th className="px-4 py-3">Method</th>
                <th className="px-4 py-3">Status</th>
                <th className="px-4 py-3">Date</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-gray-50">
              {filtered.map(p => {
                const order = orders.find(o=>o.order_id===p.order_id)
                const user = users.find(u=>u.user_id===order?.user_id)
                return (
                  <tr key={p.payment_id} className="hover:bg-gray-50/50">
                    <td className="px-4 py-3 font-mono text-xs font-bold">PAY-{p.payment_id}</td>
                    <td className="px-4 py-3 font-mono text-xs">{order?.order_number || `ORD-${p.order_id}`}</td>
                    <td className="px-4 py-3">
                      <p className="font-medium text-gray-900 truncate max-w-[160px]">{user?.full_name || 'Unknown'}</p>
                      <p className="text-xs text-gray-500 truncate max-w-[160px]">{user?.email}</p>
                    </td>
                    <td className="px-4 py-3 font-bold">{formatPrice(p.amount)}</td>
                    <td className="px-4 py-3"><span className="capitalize px-2 py-1 bg-gray-100 rounded-full text-xs font-medium">{p.payment_method}</span></td>
                    <td className="px-4 py-3"><Badge variant={p.status==='completed'?'success':p.status==='refunded'?'danger':p.status==='pending'?'warning':'danger'}>{p.status}</Badge></td>
                    <td className="px-4 py-3 text-xs text-gray-600">{formatDateTime(p.created_at)}</td>
                  </tr>
                )
              })}
            </tbody>
          </table>
        </div>
        {filtered.length===0 && <p className="text-center py-10 text-sm text-gray-500">No payments found.</p>}
      </div>
    </div>
  )
}
