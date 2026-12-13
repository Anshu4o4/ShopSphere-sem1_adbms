import StatsCard from '../../components/admin/StatsCard'
import { DollarSign, ShoppingBag, TrendingUp, Users } from 'lucide-react'
import { dashboardStats, monthlySales, salesByCategory, topSellingProducts, customerSpending, ordersByStatus } from '../../data/mockData'
import { BarChart, Bar, LineChart, Line, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, Legend, PieChart, Pie, Cell } from 'recharts'

export default function AdminReports() {
  const avgOrderValue = Math.round(dashboardStats.totalRevenue / dashboardStats.totalOrders)

  return (
    <div className="space-y-6">
      <div>
        <h2 className="text-xl font-bold text-gray-900">Reports & Analytics</h2>
        <p className="text-sm text-gray-500">Insights into your store performance</p>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        <StatsCard title="Total Revenue" value={`₹${(dashboardStats.totalRevenue/100000).toFixed(1)}L`} icon={DollarSign} trend={12.5} trendLabel="vs last month" color="emerald" />
        <StatsCard title="Total Orders" value={dashboardStats.totalOrders} icon={ShoppingBag} trend={8.3} trendLabel="vs last month" color="indigo" />
        <StatsCard title="Avg Order Value" value={`₹${avgOrderValue.toLocaleString('en-IN')}`} icon={TrendingUp} trend={4.2} trendLabel="vs last month" color="amber" />
        <StatsCard title="Customers" value={dashboardStats.totalCustomers} icon={Users} trend={15.2} trendLabel="vs last month" color="blue" />
      </div>

      <div className="grid lg:grid-cols-2 gap-6">
        <div className="bg-white rounded-2xl border border-gray-100 p-6">
          <h3 className="font-semibold text-gray-900 mb-4">Monthly Sales</h3>
          <ResponsiveContainer width="100%" height={260}>
            <BarChart data={monthlySales}>
              <CartesianGrid strokeDasharray="3 3" stroke="#f3f4f6" />
              <XAxis dataKey="month" tick={{ fontSize: 12 }} />
              <YAxis tick={{ fontSize: 12 }} tickFormatter={v => `₹${v/1000}k`} />
              <Tooltip formatter={v => `₹${Number(v).toLocaleString('en-IN')}`} />
              <Bar dataKey="sales" fill="#6366f1" radius={[8,8,0,0]} />
            </BarChart>
          </ResponsiveContainer>
        </div>

        <div className="bg-white rounded-2xl border border-gray-100 p-6">
          <h3 className="font-semibold text-gray-900 mb-4">Sales by Category</h3>
          <ResponsiveContainer width="100%" height={260}>
            <PieChart>
              <Pie data={salesByCategory} cx="50%" cy="50%" outerRadius={90} dataKey="revenue" label={({ name, percent }) => `${name} ${(percent*100).toFixed(0)}%`}>
                {salesByCategory.map((e, i) => <Cell key={i} fill={e.fill} />)}
              </Pie>
              <Tooltip formatter={v => `₹${Number(v).toLocaleString('en-IN')}`} />
            </PieChart>
          </ResponsiveContainer>
        </div>
      </div>

      <div className="grid lg:grid-cols-2 gap-6">
        <div className="bg-white rounded-2xl border border-gray-100 p-6">
          <h3 className="font-semibold text-gray-900 mb-4">Top Products by Revenue</h3>
          <ResponsiveContainer width="100%" height={260}>
            <BarChart data={topSellingProducts} layout="vertical">
              <CartesianGrid strokeDasharray="3 3" stroke="#f3f4f6" />
              <XAxis type="number" tick={{ fontSize: 12 }} tickFormatter={v => `₹${v/100000}L`} />
              <YAxis type="category" dataKey="name" width={150} tick={{ fontSize: 11 }} />
              <Tooltip formatter={v => `₹${Number(v).toLocaleString('en-IN')}`} />
              <Bar dataKey="revenue" fill="#10b981" radius={[0,8,8,0]} />
            </BarChart>
          </ResponsiveContainer>
        </div>

        <div className="bg-white rounded-2xl border border-gray-100 p-6">
          <h3 className="font-semibold text-gray-900 mb-4">Customer Spending (Top 5)</h3>
          <ResponsiveContainer width="100%" height={260}>
            <BarChart data={customerSpending}>
              <CartesianGrid strokeDasharray="3 3" stroke="#f3f4f6" />
              <XAxis dataKey="name" tick={{ fontSize: 11 }} interval={0} angle={-15} textAnchor="end" height={60} />
              <YAxis tick={{ fontSize: 12 }} tickFormatter={v => `₹${v/1000}k`} />
              <Tooltip formatter={v => `₹${Number(v).toLocaleString('en-IN')}`} />
              <Bar dataKey="spent" fill="#8b5cf6" radius={[8,8,0,0]} />
            </BarChart>
          </ResponsiveContainer>
        </div>
      </div>

      <div className="bg-white rounded-2xl border border-gray-100 p-6">
        <h3 className="font-semibold text-gray-900 mb-4">Orders by Status Distribution</h3>
        <div className="grid sm:grid-cols-3 lg:grid-cols-6 gap-3">
          {ordersByStatus.map(item => (
            <div key={item.name} className="p-4 rounded-2xl border border-gray-100 text-center" style={{ borderTopColor: item.color, borderTopWidth: '3px' }}>
              <p className="text-2xl font-bold text-gray-900">{item.value}</p>
              <p className="text-xs font-medium text-gray-500 mt-1">{item.name}</p>
              <div className="w-full bg-gray-100 rounded-full h-1.5 mt-3">
                <div className="h-1.5 rounded-full" style={{ width: `${(item.value / 156 * 100)}%`, background: item.color }} />
              </div>
            </div>
          ))}
        </div>
      </div>

      <div className="bg-gradient-to-br from-indigo-600 to-violet-600 rounded-2xl p-6 text-white">
        <h3 className="font-bold text-lg">Key Insights</h3>
        <ul className="mt-3 grid sm:grid-cols-2 gap-3 text-sm text-indigo-100">
          <li className="flex gap-2"><span className="text-white">•</span> Electronics drives 45% of total revenue — focus inventory there.</li>
          <li className="flex gap-2"><span className="text-white">•</span> 87 orders delivered with 95% payment success rate.</li>
          <li className="flex gap-2"><span className="text-white">•</span> Average order value is ₹{avgOrderValue.toLocaleString('en-IN')} — incentivize bundles to increase.</li>
          <li className="flex gap-2"><span className="text-white">•</span> Top customer Rahul Sharma contributed ₹1.6L lifetime revenue.</li>
        </ul>
      </div>
    </div>
  )
}
