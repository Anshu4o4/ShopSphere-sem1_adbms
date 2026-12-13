import { useState } from 'react'
import { Search } from 'lucide-react'
import Badge from '../../components/common/Badge'
import { users, orders } from '../../data/mockData'
import { formatPrice, formatDate } from '../../utils/format'

export default function AdminCustomers() {
  const [search, setSearch] = useState('')
  const [statusFilter, setStatusFilter] = useState('all')

  const customers = users.filter(u => u.role === 'customer')

  const getCustomerStats = (userId) => {
    const userOrders = orders.filter(o => o.user_id === userId && o.payment_status==='paid')
    const totalSpent = userOrders.reduce((sum, o) => sum + Number(o.total_amount), 0)
    return { orders: userOrders.length, totalSpent }
  }

  const filtered = customers.filter(u => {
    const matchesSearch = !search || u.full_name.toLowerCase().includes(search.toLowerCase()) || u.email.toLowerCase().includes(search.toLowerCase())
    const matchesStatus = statusFilter==='all' || (statusFilter==='active' ? u.is_active : !u.is_active)
    return matchesSearch && matchesStatus
  })

  return (
    <div className="space-y-4">
      <div>
        <h2 className="text-xl font-bold text-gray-900">Customers</h2>
        <p className="text-sm text-gray-500">Manage customer accounts</p>
      </div>

      <div className="bg-white rounded-2xl border border-gray-100 p-4 flex flex-col sm:flex-row gap-3">
        <div className="relative flex-1">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-400" />
          <input value={search} onChange={e => setSearch(e.target.value)} placeholder="Search customers..." className="w-full pl-10 pr-4 py-2.5 bg-gray-50 border border-gray-200 rounded-xl text-sm focus:outline-none focus:bg-white focus:border-indigo-300" />
        </div>
        <select value={statusFilter} onChange={e => setStatusFilter(e.target.value)} className="px-4 py-2.5 bg-white border border-gray-200 rounded-xl text-sm">
          <option value="all">All Status</option>
          <option value="active">Active</option>
          <option value="inactive">Inactive</option>
        </select>
      </div>

      <div className="bg-white rounded-2xl border border-gray-100 overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-sm">
            <thead className="bg-gray-50 border-b border-gray-100">
              <tr className="text-left text-xs font-semibold text-gray-500 uppercase tracking-wider">
                <th className="px-4 py-3">Customer</th>
                <th className="px-4 py-3">Contact</th>
                <th className="px-4 py-3">Orders</th>
                <th className="px-4 py-3">Total Spent</th>
                <th className="px-4 py-3">Status</th>
                <th className="px-4 py-3">Joined</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-gray-50">
              {filtered.map(u => {
                const stats = getCustomerStats(u.user_id)
                return (
                  <tr key={u.user_id} className="hover:bg-gray-50/50">
                    <td className="px-4 py-3">
                      <div className="flex items-center gap-3">
                        <img src={`https://i.pravatar.cc/100?u=${u.email}`} alt={u.full_name} className="w-9 h-9 rounded-xl object-cover" />
                        <div>
                          <p className="font-medium text-gray-900">{u.full_name}</p>
                          <p className="text-xs text-gray-500">ID: {u.user_id}</p>
                        </div>
                      </div>
                    </td>
                    <td className="px-4 py-3">
                      <p className="text-gray-900">{u.email}</p>
                      <p className="text-xs text-gray-500">{u.phone}</p>
                    </td>
                    <td className="px-4 py-3 font-semibold">{stats.orders}</td>
                    <td className="px-4 py-3 font-bold">{formatPrice(stats.totalSpent)}</td>
                    <td className="px-4 py-3"><Badge variant={u.is_active?'success':'danger'}>{u.is_active?'Active':'Inactive'}</Badge></td>
                    <td className="px-4 py-3 text-gray-600">{formatDate(u.created_at)}</td>
                  </tr>
                )
              })}
            </tbody>
          </table>
        </div>
        {filtered.length===0 && <p className="text-center py-10 text-sm text-gray-500">No customers found.</p>}
      </div>
    </div>
  )
}
