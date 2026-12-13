import { DollarSign, ShoppingBag, Users, Package, AlertTriangle } from 'lucide-react'
import StatsCard from '../../components/admin/StatsCard'
import { dashboardStats, salesOverTime, ordersByStatus, salesByCategory, topSellingProducts } from '../../data/mockData'
import { LineChart, Line, BarChart, Bar, PieChart, Pie, Cell, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, Legend } from 'recharts'

export default function AdminDashboard() {
  return (
    <div className="space-y-6">
      {/* Stats */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-4">
        <StatsCard title="Total Revenue" value={`₹${(dashboardStats.totalRevenue/100000).toFixed(1)}L`} icon={DollarSign} trend={dashboardStats.revenueGrowth} trendLabel="vs last month" color="emerald" />
        <StatsCard title="Total Orders" value={dashboardStats.totalOrders.toLocaleString()} icon={ShoppingBag} trend={dashboardStats.ordersGrowth} trendLabel="vs last month" color="indigo" />
        <StatsCard title="Total Customers" value={dashboardStats.totalCustomers.toLocaleString()} icon={Users} trend={dashboardStats.customersGrowth} trendLabel="vs last month" color="blue" />
        <StatsCard title="Total Products" value={dashboardStats.totalProducts} icon={Package} trend={dashboardStats.productsGrowth} trendLabel="vs last month" color="violet" />
        <StatsCard title="Low Stock" value={dashboardStats.lowStockProducts} icon={AlertTriangle} trend={-2} trendLabel="needs restock" color="amber" />
      </div>

      <div className="grid lg:grid-cols-3 gap-6">
        {/* Sales over time */}
        <div className="lg:col-span-2 bg-white rounded-2xl border border-gray-100 p-6">
          <h3 className="font-semibold text-gray-900 mb-4">Sales Over Time</h3>
          <ResponsiveContainer width="100%" height={260}>
            <LineChart data={salesOverTime}>
              <CartesianGrid strokeDasharray="3 3" stroke="#f3f4f6" />
              <XAxis dataKey="date" tick={{ fontSize: 12 }} tickFormatter={v => new Date(v).toLocaleDateString('en-IN', { month: 'short'})} />
              <YAxis tick={{ fontSize: 12 }} tickFormatter={v => `₹${v/1000}k`} />
              <Tooltip formatter={(value, name) => [name==='revenue' ? `₹${Number(value).toLocaleString('en-IN')}` : value, name]} />
              <Legend />
              <Line type="monotone" dataKey="revenue" stroke="#6366f1" strokeWidth={3} dot={{ r: 4 }} name="Revenue" />
              <Line type="monotone" dataKey="orders" stroke="#10b981" strokeWidth={2} dot={{ r: 3 }} name="Orders" />
            </LineChart>
          </ResponsiveContainer>
        </div>

        {/* Orders by status */}
        <div className="bg-white rounded-2xl border border-gray-100 p-6">
          <h3 className="font-semibold text-gray-900 mb-4">Orders by Status</h3>
          <ResponsiveContainer width="100%" height={260}>
            <PieChart>
              <Pie data={ordersByStatus} cx="50%" cy="50%" innerRadius={60} outerRadius={90} paddingAngle={3} dataKey="value">
                {ordersByStatus.map((entry, idx) => <Cell key={idx} fill={entry.color} />)}
              </Pie>
              <Tooltip />
              <Legend />
            </PieChart>
          </ResponsiveContainer>
        </div>
      </div>

      <div className="grid lg:grid-cols-2 gap-6">
        {/* Sales by category */}
        <div className="bg-white rounded-2xl border border-gray-100 p-6">
          <h3 className="font-semibold text-gray-900 mb-4">Sales by Category</h3>
          <ResponsiveContainer width="100%" height={260}>
            <BarChart data={salesByCategory} layout="vertical">
              <CartesianGrid strokeDasharray="3 3" stroke="#f3f4f6" />
              <XAxis type="number" tick={{ fontSize: 12 }} tickFormatter={v => `₹${v/1000}k`} />
              <YAxis type="category" dataKey="name" width={100} tick={{ fontSize: 12 }} />
              <Tooltip formatter={v => `₹${Number(v).toLocaleString('en-IN')}`} />
              <Bar dataKey="revenue" radius={[0, 8, 8, 0]}>
                {salesByCategory.map((entry, idx) => <Cell key={idx} fill={entry.fill} />)}
              </Bar>
            </BarChart>
          </ResponsiveContainer>
        </div>

        {/* Top selling */}
        <div className="bg-white rounded-2xl border border-gray-100 p-6">
          <h3 className="font-semibold text-gray-900 mb-4">Top Selling Products</h3>
          <div className="space-y-3">
            {topSellingProducts.map((p, idx) => (
              <div key={p.name} className="flex items-center gap-3 p-3 rounded-xl hover:bg-gray-50 border border-transparent hover:border-gray-100 transition">
                <span className="w-7 h-7 rounded-full bg-gray-900 text-white flex items-center justify-center text-xs font-bold flex-shrink-0">{idx+1}</span>
                <div className="flex-1 min-w-0">
                  <p className="font-medium text-sm text-gray-900 truncate">{p.name}</p>
                  <p className="text-xs text-gray-500">{p.units} units sold</p>
                </div>
                <span className="font-bold text-sm text-gray-900">₹{(p.revenue/100000).toFixed(1)}L</span>
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  )
}
