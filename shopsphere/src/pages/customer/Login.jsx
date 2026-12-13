import { useState } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import { Eye, EyeOff, Package, ArrowRight } from 'lucide-react'
import Button from '../../components/common/Button'
import Input from '../../components/common/Input'
import { useAuth } from '../../context/AuthContext'
import { useToast } from '../../components/common/Toast'

export default function Login() {
  const [email, setEmail] = useState('rahul.sharma@gmail.com')
  const [password, setPassword] = useState('password123')
  const [showPass, setShowPass] = useState(false)
  const [loading, setLoading] = useState(false)
  const navigate = useNavigate()
  const { login } = useAuth()
  const { addToast } = useToast()

  const handleSubmit = (e) => {
    e.preventDefault()
    if (!email || !password) { addToast('Please fill all fields','error'); return }
    setLoading(true)
    setTimeout(() => {
      const user = login(email, password)
      addToast(`Welcome back, ${user.full_name}!`, 'success')
      if (user.role === 'admin') navigate('/admin')
      else navigate('/')
      setLoading(false)
    }, 800)
  }

  return (
    <div className="min-h-[80vh] flex">
      <div className="flex-1 flex items-center justify-center px-4 py-10 bg-white">
        <div className="w-full max-w-md">
          <Link to="/" className="inline-flex items-center gap-2 mb-8">
            <div className="w-9 h-9 rounded-xl bg-indigo-600 flex items-center justify-center">
              <Package className="w-5 h-5 text-white" />
            </div>
            <span className="text-xl font-extrabold tracking-tight">ShopSphere</span>
          </Link>

          <h1 className="text-2xl font-bold text-gray-900 tracking-tight" style={{ fontFamily: 'Plus Jakarta Sans, sans-serif'}}>Welcome back</h1>
          <p className="text-sm text-gray-500 mt-1">Sign in to your account to continue shopping.</p>

          <div className="mt-4 p-3 bg-indigo-50 border border-indigo-200 rounded-xl text-xs text-indigo-800">
            <p className="font-semibold">Demo credentials (mock auth):</p>
            <p>Customer: rahul.sharma@gmail.com / password123</p>
            <p>Admin: admin@shopsphere.com / password123</p>
          </div>

          <form onSubmit={handleSubmit} className="mt-6 space-y-4">
            <Input
              label="Email address"
              type="email"
              placeholder="you@example.com"
              value={email}
              onChange={e => setEmail(e.target.value)}
              required
            />
            <div className="relative">
              <Input
                label="Password"
                type={showPass ? 'text' : 'password'}
                placeholder="••••••••"
                value={password}
                onChange={e => setPassword(e.target.value)}
                required
              />
              <button type="button" onClick={() => setShowPass(!showPass)} className="absolute right-3 top-[38px] p-1 hover:bg-gray-50 rounded-lg">
                {showPass ? <EyeOff className="w-4 h-4 text-gray-500" /> : <Eye className="w-4 h-4 text-gray-500" />}
              </button>
            </div>

            <div className="flex items-center justify-between text-sm">
              <label className="flex items-center gap-2 cursor-pointer">
                <input type="checkbox" className="rounded text-indigo-600" defaultChecked />
                <span className="text-gray-600">Remember me</span>
              </label>
              <a href="#" onClick={e => { e.preventDefault(); addToast('Password reset link sent (mock)','info')}} className="font-medium text-indigo-600 hover:text-indigo-700">Forgot password?</a>
            </div>

            <Button type="submit" loading={loading} className="w-full !py-3">
              Sign In <ArrowRight className="w-4 h-4 ml-2" />
            </Button>

            <p className="text-sm text-center text-gray-500">
              Don't have an account? <Link to="/register" className="font-semibold text-indigo-600 hover:text-indigo-700">Create account</Link>
            </p>
          </form>
        </div>
      </div>

      <div className="hidden lg:flex flex-1 bg-gradient-to-br from-indigo-600 via-violet-600 to-indigo-700 p-10 text-white relative overflow-hidden items-center">
        <div className="absolute inset-0 bg-[radial-gradient(circle_at_40%_20%,rgba(255,255,255,0.15),transparent_50%)]" />
        <div className="relative z-10 max-w-md">
          <h2 className="text-4xl font-extrabold leading-tight" style={{ fontFamily: 'Plus Jakarta Sans, sans-serif'}}>Shop smarter, <br /> live better.</h2>
          <p className="text-white/80 mt-4 leading-relaxed">Join thousands of happy shoppers. Exclusive deals, fast delivery and secure checkout await.</p>
          <div className="mt-8 grid grid-cols-3 gap-4">
            {[
              { v: '12k+', k: 'Products' },
              { v: '50k+', k: 'Customers' },
              { v: '4.8★', k: 'Rating' },
            ].map(s => (
              <div key={s.k} className="bg-white/10 backdrop-blur-md border border-white/20 rounded-2xl p-4 text-center">
                <p className="text-xl font-bold">{s.v}</p>
                <p className="text-xs text-white/70">{s.k}</p>
              </div>
            ))}
          </div>
          <img src="https://images.unsplash.com/photo-1441986300917-64674bd600d8?w=600&q=80" alt="" className="mt-8 rounded-2xl object-cover h-56 w-full shadow-2xl" />
        </div>
      </div>
    </div>
  )
}
