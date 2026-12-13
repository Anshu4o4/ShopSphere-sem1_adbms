import { useParams, Link } from 'react-router-dom'
import { ChevronLeft, MapPin, CreditCard, Package, Truck } from 'lucide-react'
import Badge from '../../components/common/Badge'
import OrderTimeline from '../../components/orders/OrderTimeline'
import { orders, orderItems, payments, shipments, getEnrichedProducts } from '../../data/mockData'
import { formatPrice, formatDateTime } from '../../utils/format'

export default function OrderDetails() {
  const { id } = useParams()
  const order = orders.find(o => String(o.order_id) === String(id))
  if (!order) {
    return (
      <div className="max-w-[1280px] mx-auto px-4 py-16 text-center">
        <h2 className="text-xl font-bold">Order not found</h2>
        <Link to="/orders" className="inline-flex mt-4 px-6 py-3 bg-gray-900 text-white rounded-xl font-semibold">Back to Orders</Link>
      </div>
    )
  }
  const items = orderItems.filter(oi => oi.order_id === order.order_id)
  const payment = payments.find(p => p.order_id === order.order_id)
  const shipment = shipments.find(s => s.order_id === order.order_id)
  const enriched = getEnrichedProducts()

  return (
    <div className="max-w-[1280px] mx-auto px-4 py-6">
      <Link to="/orders" className="inline-flex items-center gap-2 text-sm text-gray-500 hover:text-gray-900 mb-4">
        <ChevronLeft className="w-4 h-4" /> Back to Orders
      </Link>

      <div className="flex flex-wrap items-start justify-between gap-4 mb-6">
        <div>
          <h1 className="text-2xl font-bold text-gray-900 tracking-tight" style={{ fontFamily: 'Plus Jakarta Sans, sans-serif'}}>{order.order_number}</h1>
          <p className="text-sm text-gray-500 mt-1">Placed on {formatDateTime(order.created_at)} • {items.length} items</p>
        </div>
        <div className="flex items-center gap-2">
          <Badge variant={order.status==='delivered'?'success':order.status==='cancelled'?'danger':'info'} size="lg">{order.status}</Badge>
          <Badge variant={order.payment_status==='paid'?'success':'warning'} size="lg">{order.payment_status}</Badge>
        </div>
      </div>

      <div className="bg-white rounded-2xl border border-gray-100 p-6 mb-6">
        <h3 className="font-semibold text-gray-900 mb-4">Order Timeline</h3>
        <OrderTimeline status={order.status} />
      </div>

      <div className="grid lg:grid-cols-3 gap-6">
        <div className="lg:col-span-2 space-y-6">
          {/* Items */}
          <div className="bg-white rounded-2xl border border-gray-100 p-6">
            <h3 className="font-semibold text-gray-900 mb-4 flex items-center gap-2"><Package className="w-4 h-4" /> Items ({items.length})</h3>
            <div className="space-y-4">
              {items.map(oi => {
                const prod = enriched.find(p => p.product_id === oi.product_id)
                return (
                  <div key={oi.order_item_id} className="flex gap-4 pb-4 border-b border-gray-50 last:border-0 last:pb-0">
                    <Link to={`/products/${oi.product_id}`} className="w-20 h-20 bg-gray-50 rounded-xl overflow-hidden border border-gray-100 flex-shrink-0">
                      <img src={prod?.primary_image} alt={oi.product_name_snapshot} className="w-full h-full object-cover" />
                    </Link>
                    <div className="flex-1 min-w-0">
                      <Link to={`/products/${oi.product_id}`} className="font-medium text-sm text-gray-900 hover:text-indigo-600 line-clamp-2">{oi.product_name_snapshot}</Link>
                      <p className="text-xs text-gray-500 mt-1">SKU: {oi.product_sku_snapshot}</p>
                      <p className="text-xs text-gray-500">Qty: {oi.quantity} × {formatPrice(oi.unit_price)}</p>
                    </div>
                    <span className="font-bold text-sm text-gray-900">{formatPrice(oi.total_price)}</span>
                  </div>
                )
              })}
            </div>

            <div className="mt-6 bg-gray-50 rounded-xl p-4 space-y-2 text-sm border border-gray-100">
              <div className="flex justify-between"><span className="text-gray-500">Subtotal</span><span className="font-medium">{formatPrice(order.subtotal)}</span></div>
              <div className="flex justify-between"><span className="text-gray-500">Discount</span><span className="text-emerald-600 font-medium">-{formatPrice(order.discount_amount)}</span></div>
              <div className="flex justify-between"><span className="text-gray-500">Shipping</span><span className="font-medium">{order.shipping_amount===0?'Free':formatPrice(order.shipping_amount)}</span></div>
              <div className="flex justify-between"><span className="text-gray-500">Tax (GST 18%)</span><span className="font-medium">{formatPrice(order.tax_amount)}</span></div>
              <div className="h-px bg-gray-200" />
              <div className="flex justify-between text-base"><span className="font-bold">Total</span><span className="font-extrabold">{formatPrice(order.total_amount)}</span></div>
            </div>
          </div>

          {/* Shipment */}
          {shipment && (
            <div className="bg-white rounded-2xl border border-gray-100 p-6">
              <h3 className="font-semibold text-gray-900 mb-4 flex items-center gap-2"><Truck className="w-4 h-4" /> Shipment</h3>
              <div className="grid sm:grid-cols-2 gap-4 text-sm">
                <div><p className="text-gray-500">Carrier</p><p className="font-medium text-gray-900">{shipment.carrier || '—'}</p></div>
                <div><p className="text-gray-500">Tracking Number</p><p className="font-mono font-medium text-gray-900">{shipment.tracking_number || 'Not yet shipped'}</p></div>
                <div><p className="text-gray-500">Status</p><Badge variant={shipment.status==='delivered'?'success':'info'}>{shipment.status}</Badge></div>
                <div><p className="text-gray-500">Estimated Delivery</p><p className="font-medium">{shipment.estimated_delivery || '—'}</p></div>
              </div>
            </div>
          )}
        </div>

        <div className="space-y-6">
          {/* Shipping Address */}
          <div className="bg-white rounded-2xl border border-gray-100 p-6">
            <h3 className="font-semibold text-gray-900 mb-3 flex items-center gap-2"><MapPin className="w-4 h-4" /> Shipping Address</h3>
            {order.shipping_address_snapshot ? (
              <div className="text-sm text-gray-600 leading-relaxed">
                <p className="font-semibold text-gray-900">{order.shipping_address_snapshot.full_name}</p>
                <p>{order.shipping_address_snapshot.address_line1}</p>
                {order.shipping_address_snapshot.address_line2 && <p>{order.shipping_address_snapshot.address_line2}</p>}
                <p>{order.shipping_address_snapshot.city}, {order.shipping_address_snapshot.state} - {order.shipping_address_snapshot.postal_code}</p>
                <p>{order.shipping_address_snapshot.country}</p>
                <p className="mt-2">{order.shipping_address_snapshot.phone}</p>
              </div>
            ) : <p className="text-sm text-gray-500">No address</p>}
          </div>

          {/* Payment */}
          <div className="bg-white rounded-2xl border border-gray-100 p-6">
            <h3 className="font-semibold text-gray-900 mb-3 flex items-center gap-2"><CreditCard className="w-4 h-4" /> Payment</h3>
            {payment ? (
              <div className="space-y-2 text-sm">
                <div className="flex justify-between"><span className="text-gray-500">Method</span><span className="font-medium capitalize">{payment.payment_method}</span></div>
                <div className="flex justify-between"><span className="text-gray-500">Amount</span><span className="font-medium">{formatPrice(payment.amount)}</span></div>
                <div className="flex justify-between"><span className="text-gray-500">Status</span><Badge variant={payment.status==='completed'?'success':payment.status==='refunded'?'danger':'warning'}>{payment.status}</Badge></div>
                {payment.transaction_id && <div className="flex justify-between"><span className="text-gray-500">Transaction</span><span className="font-mono text-xs">{payment.transaction_id}</span></div>}
                {payment.paid_at && <div className="flex justify-between"><span className="text-gray-500">Paid At</span><span className="text-xs">{formatDateTime(payment.paid_at)}</span></div>}
              </div>
            ) : <p className="text-sm text-gray-500">No payment info</p>}
          </div>

          {/* Help */}
          <div className="bg-indigo-600 rounded-2xl p-6 text-white">
            <h4 className="font-bold">Need help?</h4>
            <p className="text-sm text-indigo-100 mt-1">Contact support for any queries about this order.</p>
            <button className="mt-4 w-full py-2.5 bg-white text-indigo-600 rounded-xl font-semibold text-sm hover:bg-gray-100 transition">Contact Support</button>
          </div>
        </div>
      </div>
    </div>
  )
}
