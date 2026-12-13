import { Link } from 'react-router-dom'
import { Package, Mail, Phone, MapPin, Globe, Camera, Send, Video } from 'lucide-react'

export default function Footer() {
  return (
    <footer className="bg-gray-900 text-gray-300 mt-auto">
      <div className="max-w-[1280px] mx-auto px-4 py-12">
        <div className="grid grid-cols-2 md:grid-cols-5 gap-8">
          <div className="col-span-2">
            <Link to="/" className="flex items-center gap-2 mb-4">
              <div className="w-9 h-9 rounded-xl bg-indigo-600 flex items-center justify-center">
                <Package className="w-5 h-5 text-white" />
              </div>
              <span className="text-xl font-extrabold text-white tracking-tight">ShopSphere</span>
            </Link>
            <p className="text-sm text-gray-400 leading-relaxed max-w-xs">
              Your one-stop destination for electronics, fashion, home essentials and more. Quality products, fast delivery, secure payments.
            </p>
            <div className="flex items-center gap-3 mt-5">
              {[Globe, Camera, Send, Video].map((Icon, i) => (
                <a key={i} href="#" className="w-9 h-9 rounded-xl bg-white/10 flex items-center justify-center hover:bg-indigo-600 transition text-white">
                  <Icon className="w-4 h-4" />
                </a>
              ))}
            </div>
          </div>

          <div>
            <h4 className="font-semibold text-white mb-4 text-sm">Shop</h4>
            <ul className="space-y-2.5 text-sm text-gray-400">
              <li><Link to="/products" className="hover:text-white transition">All Products</Link></li>
              <li><Link to="/products?category=electronics" className="hover:text-white transition">Electronics</Link></li>
              <li><Link to="/products?category=fashion" className="hover:text-white transition">Fashion</Link></li>
              <li><Link to="/products?category=home-living" className="hover:text-white transition">Home & Living</Link></li>
              <li><Link to="/products?category=beauty" className="hover:text-white transition">Beauty</Link></li>
            </ul>
          </div>

          <div>
            <h4 className="font-semibold text-white mb-4 text-sm">Help</h4>
            <ul className="space-y-2.5 text-sm text-gray-400">
              <li><a href="#" className="hover:text-white transition">Track Order</a></li>
              <li><a href="#" className="hover:text-white transition">Returns & Refunds</a></li>
              <li><a href="#" className="hover:text-white transition">Shipping Policy</a></li>
              <li><a href="#" className="hover:text-white transition">FAQs</a></li>
              <li><a href="#" className="hover:text-white transition">Contact Us</a></li>
            </ul>
          </div>

          <div>
            <h4 className="font-semibold text-white mb-4 text-sm">Contact</h4>
            <ul className="space-y-3 text-sm text-gray-400">
              <li className="flex items-start gap-2"><MapPin className="w-4 h-4 mt-0.5 flex-shrink-0" /> Bengaluru, Karnataka, India - 560001</li>
              <li className="flex items-center gap-2"><Phone className="w-4 h-4" /> +91 98765 43210</li>
              <li className="flex items-center gap-2"><Mail className="w-4 h-4" /> support@shopsphere.com</li>
            </ul>
          </div>
        </div>

        <div className="border-t border-white/10 mt-10 pt-6 flex flex-col md:flex-row items-center justify-between gap-4 text-sm text-gray-500">
          <p>© 2024 ShopSphere. All rights reserved. Built for ADBMS College Project.</p>
          <div className="flex items-center gap-4">
            <a href="#" className="hover:text-white transition">Privacy Policy</a>
            <a href="#" className="hover:text-white transition">Terms of Service</a>
            <span className="hidden sm:inline bg-white/10 text-white px-3 py-1 rounded-full text-xs font-medium">Phase 1 — Frontend Only</span>
          </div>
        </div>
      </div>
    </footer>
  )
}
