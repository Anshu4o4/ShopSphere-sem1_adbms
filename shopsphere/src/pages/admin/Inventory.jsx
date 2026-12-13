import { useState } from 'react'
import { Search, AlertTriangle } from 'lucide-react'
import Badge from '../../components/common/Badge'
import { getEnrichedProducts, inventory } from '../../data/mockData'
import { useToast } from '../../components/common/Toast'

export default function AdminInventory() {
  const { addToast } = useToast()
  const [search, setSearch] = useState('')
  const [filter, setFilter] = useState('all')

  const enriched = getEnrichedProducts()

  const data = enriched.map(p => {
    const inv = inventory.find(i => i.product_id === p.product_id)
    return { ...p, ...inv }
  }).filter(p => {
    const matchesSearch = !search || p.name.toLowerCase().includes(search.toLowerCase()) || p.sku.toLowerCase().includes(search.toLowerCase())
    let matchesFilter = true
    if (filter === 'low') matchesFilter = p.available_quantity <= p.low_stock_threshold && p.available_quantity > 0
    else if (filter === 'out') matchesFilter = p.available_quantity === 0
    else if (filter === 'in') matchesFilter = p.available_quantity > p.low_stock_threshold
    return matchesSearch && matchesFilter
  })

  const updateStock = (productId, newQty) => {
    addToast('Inventory update is UI-only in Phase 1','info')
  }

  return (
    <div className="space-y-4">
      <div>
        <h2 className="text-xl font-bold text-gray-900">Inventory</h2>
        <p className="text-sm text-gray-500">Track and manage stock levels</p>
      </div>

      <div className="grid grid-cols-3 gap-4">
        {[
          { label: 'In Stock', count: enriched.filter(p => p.available_quantity > p.low_stock_threshold).length, color: 'emerald' },
          { label: 'Low Stock', count: enriched.filter(p => p.available_quantity > 0 && p.available_quantity <= p.low_stock_threshold).length, color: 'amber' },
          { label: 'Out of Stock', count: enriched.filter(p => p.available_quantity === 0).length, color: 'red' },
        ].map(s => (
          <div key={s.label} className="bg-white rounded-2xl border border-gray-100 p-4 text-center">
            <p className="text-2xl font-bold text-gray-900">{s.count}</p>
            <p className="text-xs font-medium text-gray-500 uppercase tracking-wider">{s.label}</p>
          </div>
        ))}
      </div>

      <div className="bg-white rounded-2xl border border-gray-100 p-4 flex flex-col sm:flex-row gap-3">
        <div className="relative flex-1">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-400" />
          <input value={search} onChange={e => setSearch(e.target.value)} placeholder="Search products or SKU..." className="w-full pl-10 pr-4 py-2.5 bg-gray-50 border border-gray-200 rounded-xl text-sm focus:outline-none focus:bg-white focus:border-indigo-300" />
        </div>
        <div className="flex gap-2">
          {[
            { id: 'all', label: 'All' },
            { id: 'in', label: 'In Stock' },
            { id: 'low', label: 'Low Stock' },
            { id: 'out', label: 'Out of Stock' },
          ].map(f => (
            <button key={f.id} onClick={() => setFilter(f.id)} className={`px-4 py-2 rounded-xl text-xs font-semibold border whitespace-nowrap ${filter===f.id ? 'bg-gray-900 text-white border-gray-900' : 'bg-white text-gray-600 border-gray-200'}`}>{f.label}</button>
          ))}
        </div>
      </div>

      <div className="bg-white rounded-2xl border border-gray-100 overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-sm">
            <thead className="bg-gray-50 border-b border-gray-100">
              <tr className="text-left text-xs font-semibold text-gray-500 uppercase tracking-wider">
                <th className="px-4 py-3">Product</th>
                <th className="px-4 py-3">Current</th>
                <th className="px-4 py-3">Reserved</th>
                <th className="px-4 py-3">Available</th>
                <th className="px-4 py-3">Threshold</th>
                <th className="px-4 py-3">Status</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-gray-50">
              {data.map(p => (
                <tr key={p.product_id} className="hover:bg-gray-50/50">
                  <td className="px-4 py-3">
                    <div className="flex items-center gap-3">
                      <img src={p.primary_image} alt={p.name} className="w-9 h-9 rounded-xl object-cover border border-gray-100" />
                      <div>
                        <p className="font-medium text-gray-900 truncate max-w-[200px]">{p.name}</p>
                        <p className="text-xs text-gray-500 font-mono">{p.sku}</p>
                      </div>
                    </div>
                  </td>
                  <td className="px-4 py-3 font-semibold">{p.quantity}</td>
                  <td className="px-4 py-3 text-gray-600">{p.reserved_quantity}</td>
                  <td className="px-4 py-3 font-bold">{p.available_quantity}</td>
                  <td className="px-4 py-3">{p.low_stock_threshold}</td>
                  <td className="px-4 py-3">
                    {p.available_quantity === 0 ? <Badge variant="danger">Out of Stock</Badge> :
                     p.available_quantity <= p.low_stock_threshold ? <Badge variant="warning" className="gap-1"><AlertTriangle className="w-3 h-3" /> Low Stock</Badge> :
                     <Badge variant="success">In Stock</Badge>}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
        {data.length===0 && <p className="text-center py-10 text-sm text-gray-500">No inventory records.</p>}
      </div>
    </div>
  )
}
