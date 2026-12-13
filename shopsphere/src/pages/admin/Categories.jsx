import { useState } from 'react'
import { Plus, Edit, Trash2, Search } from 'lucide-react'
import Button from '../../components/common/Button'
import Badge from '../../components/common/Badge'
import Modal from '../../components/common/Modal'
import Input, { Textarea } from '../../components/common/Input'
import ConfirmDialog from '../../components/common/ConfirmDialog'
import { categories as initialCategories, products } from '../../data/mockData'
import { useToast } from '../../components/common/Toast'

export default function AdminCategories() {
  const { addToast } = useToast()
  const [categories, setCategories] = useState(initialCategories)
  const [search, setSearch] = useState('')
  const [showModal, setShowModal] = useState(false)
  const [editing, setEditing] = useState(null)
  const [deleteId, setDeleteId] = useState(null)
  const [form, setForm] = useState({ name: '', description: '', slug: '' })

  const filtered = categories.filter(c => c.name.toLowerCase().includes(search.toLowerCase()))

  const getProductCount = (catId) => products.filter(p => p.category_id === catId).length

  const openAdd = () => {
    setEditing(null)
    setForm({ name: '', description: '', slug: '' })
    setShowModal(true)
  }
  const openEdit = (cat) => {
    setEditing(cat)
    setForm({ name: cat.name, description: cat.description, slug: cat.slug })
    setShowModal(true)
  }
  const handleSave = () => {
    if (!form.name) { addToast('Name is required','error'); return }
    const slug = form.slug || form.name.toLowerCase().replace(/\s+/g,'-')
    if (editing) {
      setCategories(prev => prev.map(c => c.category_id===editing.category_id ? { ...c, name: form.name, slug, description: form.description } : c))
      addToast('Category updated','success')
    } else {
      setCategories(prev => [...prev, { category_id: Date.now(), name: form.name, slug, description: form.description, image_url: 'https://images.unsplash.com/photo-1441986300917-64674bd600d8?w=600&q=80', is_active: true, productCount: 0, display_order: categories.length+1, created_at: new Date().toISOString(), updated_at: new Date().toISOString() }])
      addToast('Category added','success')
    }
    setShowModal(false)
  }

  const handleDelete = () => {
    setCategories(prev => prev.filter(c => c.category_id !== deleteId))
    addToast('Category deleted','info')
  }

  return (
    <div className="space-y-4">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
        <div>
          <h2 className="text-xl font-bold text-gray-900">Categories</h2>
          <p className="text-sm text-gray-500">Organize your product catalog</p>
        </div>
        <Button onClick={openAdd}><Plus className="w-4 h-4 mr-2" /> Add Category</Button>
      </div>

      <div className="bg-white rounded-2xl border border-gray-100 p-4 flex gap-3">
        <div className="relative flex-1 max-w-md">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-400" />
          <input value={search} onChange={e => setSearch(e.target.value)} placeholder="Search categories..." className="w-full pl-10 pr-4 py-2.5 bg-gray-50 border border-gray-200 rounded-xl text-sm focus:outline-none focus:bg-white focus:border-indigo-300" />
        </div>
      </div>

      <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-4">
        {filtered.map(cat => (
          <div key={cat.category_id} className="bg-white rounded-2xl border border-gray-100 overflow-hidden hover:shadow-md transition-shadow">
            <div className="h-28 bg-gray-50 overflow-hidden">
              <img src={cat.image_url} alt={cat.name} className="w-full h-full object-cover" />
            </div>
            <div className="p-4">
              <div className="flex items-start justify-between">
                <div>
                  <h3 className="font-semibold text-gray-900">{cat.name}</h3>
                  <p className="text-xs text-gray-500 font-mono">/{cat.slug}</p>
                </div>
                <Badge variant={cat.is_active?'success':'danger'}>{cat.is_active?'Active':'Inactive'}</Badge>
              </div>
              <p className="text-sm text-gray-600 mt-2 line-clamp-2 leading-relaxed">{cat.description}</p>
              <div className="flex items-center justify-between mt-4">
                <span className="text-xs font-medium text-gray-500">{getProductCount(cat.category_id)} products</span>
                <div className="flex items-center gap-1">
                  <button onClick={() => openEdit(cat)} className="p-1.5 hover:bg-indigo-50 text-indigo-600 rounded-lg"><Edit className="w-4 h-4" /></button>
                  <button onClick={() => setDeleteId(cat.category_id)} className="p-1.5 hover:bg-red-50 text-red-600 rounded-lg"><Trash2 className="w-4 h-4" /></button>
                </div>
              </div>
            </div>
          </div>
        ))}
      </div>
      {filtered.length===0 && <p className="text-center py-10 text-sm text-gray-500">No categories found.</p>}

      <Modal open={showModal} onClose={() => setShowModal(false)} title={editing?'Edit Category':'Add Category'} size="md">
        <div className="space-y-4">
          <Input label="Category Name *" value={form.name} onChange={e => setForm({...form, name: e.target.value})} placeholder="e.g., Electronics" />
          <Input label="Slug" value={form.slug} onChange={e => setForm({...form, slug: e.target.value})} placeholder="electronics (auto-generated if empty)" />
          <Textarea label="Description" value={form.description} onChange={e => setForm({...form, description: e.target.value})} placeholder="Category description..." rows={3} />
          <div className="flex justify-end gap-3 pt-2">
            <Button variant="secondary" onClick={() => setShowModal(false)}>Cancel</Button>
            <Button onClick={handleSave}>{editing?'Update':'Add'} Category</Button>
          </div>
        </div>
      </Modal>

      <ConfirmDialog open={!!deleteId} onClose={() => setDeleteId(null)} onConfirm={handleDelete} title="Delete Category?" description="All products in this category will remain but will lose category association. Continue?" />
    </div>
  )
}
