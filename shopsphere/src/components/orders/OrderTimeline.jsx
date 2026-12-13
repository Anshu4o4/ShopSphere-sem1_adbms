import { Check, Clock, Package, Truck, Home, XCircle } from 'lucide-react'

const steps = [
  { key: 'pending', label: 'Order Placed', icon: Clock },
  { key: 'confirmed', label: 'Confirmed', icon: Check },
  { key: 'processing', label: 'Packed', icon: Package },
  { key: 'shipped', label: 'Shipped', icon: Truck },
  { key: 'out_for_delivery', label: 'Out for Delivery', icon: Truck },
  { key: 'delivered', label: 'Delivered', icon: Home },
]

const statusOrder = ['pending','confirmed','processing','shipped','out_for_delivery','delivered']

export default function OrderTimeline({ status }) {
  if (status === 'cancelled') {
    return (
      <div className="flex items-center gap-3 p-4 bg-red-50 border border-red-200 rounded-2xl">
        <div className="w-9 h-9 rounded-xl bg-red-100 flex items-center justify-center">
          <XCircle className="w-5 h-5 text-red-600" />
        </div>
        <div>
          <p className="font-semibold text-red-700">Order Cancelled</p>
          <p className="text-xs text-red-600">This order was cancelled and refund processed.</p>
        </div>
      </div>
    )
  }

  const currentIndex = statusOrder.indexOf(status)

  return (
    <div className="relative">
      <div className="flex justify-between">
        {steps.map((step, idx) => {
          const Icon = step.icon
          const isCompleted = idx <= currentIndex
          const isCurrent = idx === currentIndex
          return (
            <div key={step.key} className="flex flex-col items-center flex-1 relative">
              {/* line */}
              {idx < steps.length - 1 && (
                <div className={`absolute top-[18px] left-[50%] w-full h-[2px] ${idx < currentIndex ? 'bg-emerald-500' : 'bg-gray-200'}`} />
              )}
              <div className={`relative z-10 w-9 h-9 rounded-xl flex items-center justify-center border-2 transition ${isCompleted ? 'bg-emerald-500 border-emerald-500 text-white' : 'bg-white border-gray-200 text-gray-400'} ${isCurrent ? 'ring-4 ring-emerald-100 scale-105' : ''}`}>
                <Icon className="w-4 h-4" />
              </div>
              <p className={`mt-2 text-xs font-medium text-center leading-tight ${isCompleted ? 'text-gray-900' : 'text-gray-400'}`}>{step.label}</p>
              {isCurrent && <span className="mt-1 text-[10px] font-bold tracking-wider uppercase text-emerald-600 bg-emerald-50 px-2 py-0.5 rounded-full">Current</span>}
            </div>
          )
        })}
      </div>
    </div>
  )
}
