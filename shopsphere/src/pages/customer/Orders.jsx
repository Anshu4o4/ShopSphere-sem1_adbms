import { Link } from 'react-router-dom'
import { Package, Search, Filter } from 'lucide-react'
import { useState } from 'react'
import Badge from '../../components/common/Badge'
import EmptyState from '../../components/common/EmptyState'
import { orders, orderItems } from '../../data/mockData'
import { formatPrice, formatDate } from '../../utils/format'

const statusVariant = {
  pending: 'warning',
  confirmed: 'info',
  processing: 'purple',
  shipped: 'info',
  delivered: 'success',
  cancelled: 'danger',
  returned: 'danger',
  refunded: 'danger',
}

export default function Orders() {
  const [filter, setFilter] = useState('all')
  const [search, setSearch] = useState('')

  const userOrders = orders.filter(o => o.user_id === 2) // mock current user

  const filtered = userOrders.filter(o => {
    const matchesStatus = filter === 'all' || o.status === filter
    const matchesSearch = !search || o.order_number.toLowerCase().includes(search.toLowerCase())
    return matchesStatus && matchesSearch
  })

  return (
    <div className="max-w-[1280px] mx-auto px-4 py-6">
      <h1 className="text-2xl font-bold text-gray-900 tracking-tight" style={{ fontFamily: 'Plus Jakarta Sans, sans-serif'}}>My Orders</h1>
      <p className="text-sm text-gray-500 mt-1">Track and manage all your orders</p>

      <div className="mt-6 bg-white rounded-2xl border border-gray-100 p-4 flex flex-col sm:flex-row gap-3 items-stretch sm:items-center justify-between">
        <div className="relative flex-1 max-w-md">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-400" />
          <input
            value={search}
            onChange={e => setSearch(e.target.value)}
            placeholder="Search by order ID..."
            className="w-full pl-10 pr-4 py-2.5 bg-gray-50 border border-gray-200 rounded-xl text-sm focus:outline-none focus:bg-white focus:border-indigo-300"
          />
        </div>
        <div className="flex items-center gap-2 overflow-x-auto">
          {['all','pending','confirmed','shipped','delivered','cancelled'].map(s => (
            <button
              key={s}
              onClick={() => setFilter(s)}
              className={`px-4 py-2 rounded-xl text-xs font-semibold capitalize whitespace-nowrap border transition ${filter===s ? 'bg-gray-900 text-white border-gray-900' : 'bg-white text-gray-600 border-gray-200 hover:border-gray-300'}`}
            >
              {s}
            </button>
          ))}
        </div>
      </div>

      <div className="mt-6 space-y-4">
        {filtered.length === 0 ? (
          <EmptyState icon={Package} title="No orders found" description={search || filter!=='all' ? "No orders match your filters." : "You haven't placed any orders yet."} actionLabel="Start Shopping" onAction={() => window.location.href='/products'} />
        ) : (
          filtered.map(order => {
            const items = orderItems.filter(oi => oi.order_id === order.order_id)
            return (
              <div key={order.order_id} className="bg-white rounded-2xl border border-gray-100 p-5 hover:shadow-md transition-shadow">
                <div className="flex flex-wrap items-start justify-between gap-3">
                  <div>
                    <Link to={`/orders/${order.order_id}`} className="font-mono font-bold text-gray-900 hover:text-indigo-600">{order.order_number}</Link>
                    <p className="text-xs text-gray-500 mt-1">
                      Placed on {formatDate(order.created_at)} • {items.length} {items.length===1?'item':'items'} • {formatPrice(order.total_amount)}
                    </p>
                  </div>
                  <div className="flex items-center gap-2">
                    <Badge variant={statusVariant[order.status] || 'default'}>{order.status}</Badge>
                    <Badge variant={order.payment_status==='paid'?'success':order.payment_status==='refunded'?'danger':'warning'}>{order.payment_status}</Badge>
                  </div>
                </div>

                <div className="mt-4 space-y-2">
                  {items.slice(0,2).map(oi => (
                    <div key={oi.order_item_id} className="flex items-center gap-3 text-sm">
                      <div className="w-10 h-10 bg-gray-50 rounded-xl border border-gray-100 flex items-center justify-center text-xs font-medium text-gray-500">
                        {oi.quantity}×
                      </div>
                      <span className="flex-1 text-gray-700 truncate">{oi.product_name_snapshot}</span>
                      <span className="font-medium text-gray-900">{formatPrice(oi.total_price)}</span>
                    </div>
                  ))}
                  {items.length > 2 && <p className="text-xs text-gray-500">+{items.length - 2} more items</p>}
                </div>

                <div className="flex items-center justify-between mt-4 pt-4 border-t border-gray-50">
                  <span className="text-xs text-gray-500">Payment via Card • Total {formatPrice(order.total_amount)}</span>
                  <Link to={`/orders/${order.order_id}`} className="inline-flex items-center gap-1.5 px-4 py-2 bg-gray-900 text-white rounded-xl text-xs font-semibold hover:bg-black transition">
                    View Details
                  </Link>
                </div>
              </div>
            )
          })
        )}
      </div>
    </div>
  )
}
