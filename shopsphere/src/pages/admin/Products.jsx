import { useState } from 'react'
import { Search, Plus, Edit, Trash2, Eye } from 'lucide-react'
import Button from '../../components/common/Button'
import Badge from '../../components/common/Badge'
import Modal from '../../components/common/Modal'
import Input, { Select, Textarea } from '../../components/common/Input'
import ConfirmDialog from '../../components/common/ConfirmDialog'
import { getEnrichedProducts, categories } from '../../data/mockData'
import { useToast } from '../../components/common/Toast'
import { formatPrice } from '../../utils/format'

export default function AdminProducts() {
  const { addToast } = useToast()
  const [products, setProducts] = useState(getEnrichedProducts())
  const [search, setSearch] = useState('')
  const [categoryFilter, setCategoryFilter] = useState('all')
  const [showModal, setShowModal] = useState(false)
  const [editing, setEditing] = useState(null)
  const [deleteId, setDeleteId] = useState(null)
  const [form, setForm] = useState({ name: '', category_id: 1, base_price: '', sale_price: '', sku: '', description: '' })

  const filtered = products.filter(p => {
    const matchesSearch = !search || p.name.toLowerCase().includes(search.toLowerCase()) || p.sku.toLowerCase().includes(search.toLowerCase())
    const matchesCat = categoryFilter==='all' || String(p.category_id)===String(categoryFilter)
    return matchesSearch && matchesCat
  })

  const openAdd = () => {
    setEditing(null)
    setForm({ name: '', category_id: 1, base_price: '', sale_price: '', sku: `SKU-${Date.now().toString().slice(-6)}`, description: '' })
    setShowModal(true)
  }
  const openEdit = (p) => {
    setEditing(p)
    setForm({ name: p.name, category_id: p.category_id, base_price: p.base_price, sale_price: p.sale_price || '', sku: p.sku, description: p.short_description })
    setShowModal(true)
  }
  const handleSave = () => {
    if (!form.name || !form.base_price) { addToast('Name and price are required','error'); return }
    if (editing) {
      setProducts(prev => prev.map(p => p.product_id===editing.product_id ? { ...p, name: form.name, category_id: Number(form.category_id), base_price: Number(form.base_price), sale_price: form.sale_price ? Number(form.sale_price) : null, sku: form.sku, short_description: form.description, category_name: categories.find(c=>c.category_id===Number(form.category_id))?.name } : p))
      addToast('Product updated successfully','success')
    } else {
      const newProd = {
        product_id: Date.now(),
        name: form.name,
        category_id: Number(form.category_id),
        category_name: categories.find(c=>c.category_id===Number(form.category_id))?.name,
        base_price: Number(form.base_price),
        sale_price: form.sale_price ? Number(form.sale_price) : null,
        sku: form.sku,
        short_description: form.description,
        primary_image: 'https://images.unsplash.com/photo-1523275335684-37898b6baf30?w=800&q=80',
        quantity: 50,
        available_quantity: 45,
        is_active: true,
        is_featured: false,
        rating: 4.5,
        review_count: 0,
      }
      setProducts(prev => [newProd, ...prev])
      addToast('Product added successfully','success')
    }
    setShowModal(false)
  }

  const handleDelete = () => {
    setProducts(prev => prev.filter(p => p.product_id !== deleteId))
    addToast('Product deleted','info')
  }

  return (
    <div className="space-y-4">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
        <div>
          <h2 className="text-xl font-bold text-gray-900">Products</h2>
          <p className="text-sm text-gray-500">Manage your product catalog</p>
        </div>
        <Button onClick={openAdd}><Plus className="w-4 h-4 mr-2" /> Add Product</Button>
      </div>

      <div className="bg-white rounded-2xl border border-gray-100 p-4 flex flex-col sm:flex-row gap-3">
        <div className="relative flex-1">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-400" />
          <input value={search} onChange={e => setSearch(e.target.value)} placeholder="Search by name or SKU..." className="w-full pl-10 pr-4 py-2.5 bg-gray-50 border border-gray-200 rounded-xl text-sm focus:outline-none focus:bg-white focus:border-indigo-300" />
        </div>
        <select value={categoryFilter} onChange={e => setCategoryFilter(e.target.value)} className="px-4 py-2.5 bg-white border border-gray-200 rounded-xl text-sm">
          <option value="all">All Categories</option>
          {categories.map(c => <option key={c.category_id} value={c.category_id}>{c.name}</option>)}
        </select>
      </div>

      <div className="bg-white rounded-2xl border border-gray-100 overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-sm">
            <thead className="bg-gray-50 border-b border-gray-100">
              <tr className="text-left text-xs font-semibold text-gray-500 uppercase tracking-wider">
                <th className="px-4 py-3">Product</th>
                <th className="px-4 py-3">Category</th>
                <th className="px-4 py-3">Price</th>
                <th className="px-4 py-3">Stock</th>
                <th className="px-4 py-3">Status</th>
                <th className="px-4 py-3 text-right">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-gray-50">
              {filtered.map(p => (
                <tr key={p.product_id} className="hover:bg-gray-50/50">
                  <td className="px-4 py-3">
                    <div className="flex items-center gap-3">
                      <img src={p.primary_image} alt={p.name} className="w-10 h-10 rounded-xl object-cover border border-gray-100" />
                      <div className="min-w-0">
                        <p className="font-medium text-gray-900 truncate max-w-[220px]">{p.name}</p>
                        <p className="text-xs text-gray-500 font-mono">{p.sku}</p>
                      </div>
                    </div>
                  </td>
                  <td className="px-4 py-3"><span className="px-2 py-1 bg-gray-100 rounded-full text-xs font-medium">{p.category_name}</span></td>
                  <td className="px-4 py-3">
                    <span className="font-semibold">{formatPrice(p.sale_price ?? p.base_price)}</span>
                    {p.sale_price && <span className="text-xs text-gray-400 line-through ml-1">{formatPrice(p.base_price)}</span>}
                  </td>
                  <td className="px-4 py-3">
                    <span className={`text-xs font-medium px-2 py-1 rounded-full ${p.available_quantity===0?'bg-red-50 text-red-700':p.available_quantity<=5?'bg-amber-50 text-amber-700':'bg-emerald-50 text-emerald-700'}`}>
                      {p.available_quantity} available
                    </span>
                  </td>
                  <td className="px-4 py-3">
                    <Badge variant={p.is_active?'success':'danger'}>{p.is_active?'Active':'Inactive'}</Badge>
                  </td>
                  <td className="px-4 py-3">
                    <div className="flex items-center justify-end gap-1">
                      <button onClick={() => addToast('View product — UI only','info')} className="p-1.5 hover:bg-gray-100 rounded-lg text-gray-500"><Eye className="w-4 h-4" /></button>
                      <button onClick={() => openEdit(p)} className="p-1.5 hover:bg-indigo-50 text-indigo-600 rounded-lg"><Edit className="w-4 h-4" /></button>
                      <button onClick={() => setDeleteId(p.product_id)} className="p-1.5 hover:bg-red-50 text-red-600 rounded-lg"><Trash2 className="w-4 h-4" /></button>
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
        {filtered.length===0 && <p className="text-center py-10 text-sm text-gray-500">No products found.</p>}
        <div className="px-4 py-3 border-t border-gray-100 text-xs text-gray-500 flex items-center justify-between">
          <span>Showing {filtered.length} of {products.length} products</span>
          <span>Pagination UI • Phase 1</span>
        </div>
      </div>

      <Modal open={showModal} onClose={() => setShowModal(false)} title={editing ? 'Edit Product' : 'Add Product'} size="lg">
        <div className="space-y-4">
          <Input label="Product Name *" value={form.name} onChange={e => setForm({...form, name: e.target.value})} placeholder="e.g., Wireless Headphones" />
          <div className="grid sm:grid-cols-2 gap-4">
            <Select label="Category" value={form.category_id} onChange={e => setForm({...form, category_id: e.target.value})}>
              {categories.map(c => <option key={c.category_id} value={c.category_id}>{c.name}</option>)}
            </Select>
            <Input label="SKU" value={form.sku} onChange={e => setForm({...form, sku: e.target.value})} />
          </div>
          <div className="grid sm:grid-cols-2 gap-4">
            <Input label="Base Price *" type="number" value={form.base_price} onChange={e => setForm({...form, base_price: e.target.value})} placeholder="24999" />
            <Input label="Sale Price" type="number" value={form.sale_price} onChange={e => setForm({...form, sale_price: e.target.value})} placeholder="18999 (optional)" />
          </div>
          <Textarea label="Short Description" value={form.description} onChange={e => setForm({...form, description: e.target.value})} placeholder="Brief product description..." rows={3} />
          <div className="flex justify-end gap-3 pt-2">
            <Button variant="secondary" onClick={() => setShowModal(false)}>Cancel</Button>
            <Button onClick={handleSave}>{editing ? 'Update' : 'Add'} Product</Button>
          </div>
        </div>
      </Modal>

      <ConfirmDialog
        open={!!deleteId}
        onClose={() => setDeleteId(null)}
        onConfirm={handleDelete}
        title="Delete Product?"
        description="This will permanently delete the product. This action cannot be undone."
        confirmLabel="Delete"
      />
    </div>
  )
}
