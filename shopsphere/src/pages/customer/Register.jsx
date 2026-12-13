import { useState } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import { Package, ArrowRight, Eye, EyeOff } from 'lucide-react'
import Button from '../../components/common/Button'
import Input from '../../components/common/Input'
import { useAuth } from '../../context/AuthContext'
import { useToast } from '../../components/common/Toast'

export default function Register() {
  const [form, setForm] = useState({ full_name: '', email: '', phone: '', password: '', confirm: '' })
  const [showPass, setShowPass] = useState(false)
  const [loading, setLoading] = useState(false)
  const navigate = useNavigate()
  const { register } = useAuth()
  const { addToast } = useToast()

  const handleSubmit = (e) => {
    e.preventDefault()
    if (!form.full_name || !form.email || !form.password) { addToast('Please fill required fields','error'); return }
    if (form.password !== form.confirm) { addToast('Passwords do not match','error'); return }
    if (form.password.length < 6) { addToast('Password must be at least 6 characters','error'); return }
    setLoading(true)
    setTimeout(() => {
      register(form)
      addToast('Account created successfully! Welcome to ShopSphere.', 'success')
      navigate('/')
      setLoading(false)
    }, 800)
  }

  return (
    <div className="min-h-[80vh] flex">
      <div className="flex-1 flex items-center justify-center px-4 py-10 bg-white overflow-auto">
        <div className="w-full max-w-md">
          <Link to="/" className="inline-flex items-center gap-2 mb-8">
            <div className="w-9 h-9 rounded-xl bg-indigo-600 flex items-center justify-center">
              <Package className="w-5 h-5 text-white" />
            </div>
            <span className="text-xl font-extrabold tracking-tight">ShopSphere</span>
          </Link>

          <h1 className="text-2xl font-bold text-gray-900 tracking-tight" style={{ fontFamily: 'Plus Jakarta Sans, sans-serif'}}>Create account</h1>
          <p className="text-sm text-gray-500 mt-1">Join ShopSphere and start shopping today.</p>

          <form onSubmit={handleSubmit} className="mt-6 space-y-4">
            <Input label="Full name *" placeholder="Rahul Sharma" value={form.full_name} onChange={e => setForm({...form, full_name: e.target.value})} required />
            <Input label="Email address *" type="email" placeholder="you@example.com" value={form.email} onChange={e => setForm({...form, email: e.target.value})} required />
            <Input label="Phone" placeholder="+91 98765 43210" value={form.phone} onChange={e => setForm({...form, phone: e.target.value})} />
            <div className="relative">
              <Input label="Password *" type={showPass ? 'text' : 'password'} placeholder="••••••••" value={form.password} onChange={e => setForm({...form, password: e.target.value})} required />
              <button type="button" onClick={() => setShowPass(!showPass)} className="absolute right-3 top-[38px] p-1 hover:bg-gray-50 rounded-lg">
                {showPass ? <EyeOff className="w-4 h-4 text-gray-500" /> : <Eye className="w-4 h-4 text-gray-500" />}
              </button>
            </div>
            <Input label="Confirm password *" type={showPass ? 'text' : 'password'} placeholder="••••••••" value={form.confirm} onChange={e => setForm({...form, confirm: e.target.value})} required />

            <label className="flex items-start gap-2 text-xs text-gray-600">
              <input type="checkbox" required className="mt-0.5 rounded text-indigo-600" />
              <span>I agree to the <a href="#" className="font-medium text-indigo-600">Terms</a> and <a href="#" className="font-medium text-indigo-600">Privacy Policy</a></span>
            </label>

            <Button type="submit" loading={loading} className="w-full !py-3">
              Create Account <ArrowRight className="w-4 h-4 ml-2" />
            </Button>

            <p className="text-sm text-center text-gray-500">
              Already have an account? <Link to="/login" className="font-semibold text-indigo-600 hover:text-indigo-700">Sign in</Link>
            </p>
          </form>
        </div>
      </div>

      <div className="hidden lg:flex flex-1 bg-gray-900 p-10 text-white relative overflow-hidden items-center">
        <div className="absolute inset-0 bg-gradient-to-br from-violet-600/20 to-indigo-600/20" />
        <div className="relative z-10 max-w-md">
          <h2 className="text-4xl font-extrabold leading-tight" style={{ fontFamily: 'Plus Jakarta Sans, sans-serif'}}>One account, <br /> endless choices.</h2>
          <p className="text-gray-400 mt-4 leading-relaxed">Create your ShopSphere account and enjoy personalized recommendations, faster checkout and exclusive member deals.</p>
          <ul className="mt-8 space-y-3 text-sm">
            {['Fast & secure checkout','Track orders in real time','Exclusive member discounts'].map(t => (
              <li key={t} className="flex items-center gap-3">
                <span className="w-6 h-6 rounded-full bg-emerald-500 flex items-center justify-center text-white text-xs">✓</span>
                {t}
              </li>
            ))}
          </ul>
          <img src="https://images.unsplash.com/photo-1556742049-0cfed4f6a45d?w=600&q=80" alt="" className="mt-8 rounded-2xl object-cover h-56 w-full opacity-80" />
        </div>
      </div>
    </div>
  )
}
