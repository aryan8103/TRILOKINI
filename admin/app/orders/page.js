"use client";
import { useState, useEffect } from "react";
import { getOrders, updateOrderStatus } from "../../api";
import DataTable from "../../components/DataTable";
import { PageToolbar, Pill } from "../../components/ui";
import { X, Package, User, CreditCard } from "lucide-react";

const STATUS_OPTIONS = ["pending", "confirmed", "processing", "shipped", "delivered", "cancelled"];

function StatusBadge({ value }) {
  return (
    <span className="admin-badge admin-badge-info">
      {value}
    </span>
  );
}

function PaymentBadge({ value }) {
  return (
    <span className={`admin-badge ${value === "paid" ? "admin-badge-yes" : value === "failed" ? "admin-badge-no" : "admin-badge-warn"}`}>
      {value}
    </span>
  );
}


export default function OrdersPage() {
  const [orders, setOrders] = useState([]);
  const [selected, setSelected] = useState(null);

  useEffect(() => { fetchOrders(); }, []);

  const fetchOrders = async () => {
    try { setOrders((await getOrders()).data || []); } catch (error) { console.error(error); }
  };

  const handleStatusChange = async (id, status) => {
    try {
      await updateOrderStatus(id, { status, note: `Status updated to ${status}` });
      const res = await getOrders();
      setOrders(res.data || []);
      setSelected((res.data || []).find((o) => o._id === id) || null);
    } catch (error) { console.error(error); }
  };

  const columns = [
    { key: "orderNumber", label: "Order #", render: (val) => <span className="font-medium text-[var(--foreground)]">{val}</span> },
    { key: "customerEmail", label: "Customer", render: (val, row) => <div><p>{val}</p><p className="text-xs text-[var(--text-muted)]">{row.customerMobile}</p></div> },
    { key: "total", label: "Total", render: (val) => `₹${val?.toLocaleString("en-IN")}` },
    { key: "status", label: "Status", render: (val) => <StatusBadge value={val} /> },
    { key: "paymentStatus", label: "Payment", render: (val) => <PaymentBadge value={val} /> },
    { key: "createdAt", label: "Date", render: (val) => new Date(val).toLocaleDateString("en-IN") },
  ];

  return (
    <div className="space-y-6">
      <PageToolbar title="Orders" description="Ready-to-wear purchases and fulfilment." />
      <DataTable columns={columns} data={orders} onEdit={(row) => setSelected(row)} />

      {selected && (
        <div
          className="order-detail-modal"
          onClick={() => setSelected(null)}
        >
          <div
            className="order-detail-panel"
            onClick={(e) => e.stopPropagation()}
          >
            {/* Header */}
            <div className="order-detail-header">
              <div className="flex items-start justify-between gap-3">
                <div>
                  <p className="mb-1 text-[10px] font-semibold uppercase tracking-[0.14em] text-[var(--text-subtle)]">Order detail</p>
                  <h2 className="admin-detail-title">{selected.orderNumber}</h2>
                  <div className="flex flex-wrap gap-2">
                    <StatusBadge value={selected.status} />
                    <PaymentBadge value={selected.paymentStatus} />
                  </div>
                </div>
                <button
                  onClick={() => setSelected(null)}
                  className="flex h-9 w-9 shrink-0 items-center justify-center rounded-lg border border-[var(--border-color)] text-[var(--text-muted)] hover:text-[var(--foreground)]"
                  aria-label="Close order"
                >
                  <X size={16} />
                </button>
              </div>
            </div>

            {/* Body */}
            <div className="order-detail-body">

              {/* Info Grid */}
              <div className="order-detail-grid">
                {/* Customer */}
                <div className="order-detail-card">
                  <div className="order-detail-heading">
                    <span className="order-detail-icon">
                      <User size={14} />
                    </span>
                    <span>Customer</span>
                  </div>
                  <div className="order-detail-stack">
                    <p className="text-sm font-semibold text-[var(--foreground)]">{selected.customerName || "Guest"}</p>
                    <p className="order-detail-meta">{selected.customerEmail}</p>
                    <p className="order-detail-meta">{selected.customerMobile}</p>
                  </div>
                </div>

                {/* Order Info */}
                <div className="order-detail-card">
                  <div className="order-detail-heading">
                    <span className="order-detail-icon">
                      <CreditCard size={14} />
                    </span>
                    <span>Payment</span>
                  </div>
                  <div className="order-detail-stack">
                    <p className="order-detail-meta">{new Date(selected.createdAt).toLocaleString("en-IN", { dateStyle: "medium", timeStyle: "short" })}</p>
                    {selected.razorpayPaymentId && <p className="order-detail-meta font-mono">{selected.razorpayPaymentId}</p>}
                    {selected.trackingNumber && <p className="text-xs text-[#806B45]">Tracking: {selected.trackingNumber}</p>}
                  </div>
                </div>
              </div>

              {/* Items */}
              <div>
                <div className="order-detail-heading">
                  <span className="order-detail-icon">
                    <Package size={14} />
                  </span>
                  <span>Items ({selected.items?.length})</span>
                </div>
                <div className="flex flex-col gap-3">
                  {selected.items?.map((item, i) => (
                    <div key={i} className="order-item-row">
                      <div className="flex items-start justify-between gap-4">
                        <div className="min-w-0 flex-1">
                          <p className="text-sm font-semibold text-[var(--foreground)]">{item.productTitle}</p>
                          {item.designerName && <p className="mt-1 text-xs text-[var(--text-muted)]">by {item.designerName}</p>}

                          <div className="mt-3 flex flex-wrap gap-1.5">
                            {item.size && <span className="order-detail-tag">Size: <strong>{item.size}</strong></span>}
                            {item.bottomSize && <span className="order-detail-tag">Bottom: <strong>{item.bottomSize}</strong></span>}
                            {item.color && <span className="order-detail-tag">Color: <strong>{item.color}</strong></span>}
                          </div>

                          {item.addons?.length > 0 && (
                            <div className="mt-3">
                              <p className="order-detail-section-label">Add-ons</p>
                              <div className="flex flex-col gap-1">
                                {item.addons.map((addon, j) => (
                                  <div key={j} className="order-detail-line !border-0 !py-0 text-xs">
                                    <span>{addon.name} {addon.size ? `(${addon.size})` : ""}</span>
                                    <span>+₹{addon.price?.toLocaleString("en-IN")}</span>
                                  </div>
                                ))}
                              </div>
                            </div>
                          )}

                          {item.bespokeCustomizations?.length > 0 && (
                            <div className="mt-3">
                              <p className="order-detail-section-label">Bespoke choices</p>
                              <div className="flex flex-col gap-1">
                                {item.bespokeCustomizations.map((choice, j) => (
                                  <div key={`${choice.groupId}-${j}`} className="order-detail-line !border-0 !py-0 text-xs">
                                    <span>{choice.section} / {choice.title}: {choice.choice}</span>
                                    <span>{choice.price ? `+₹${choice.price.toLocaleString("en-IN")}` : "Included"}</span>
                                  </div>
                                ))}
                              </div>
                            </div>
                          )}
                        </div>
                        <div className="shrink-0 text-right">
                          <p className="text-sm font-semibold text-[var(--foreground)]">₹{item.lineTotal?.toLocaleString("en-IN")}</p>
                          <p className="mt-1 text-xs text-[var(--text-subtle)]">Qty {item.quantity}</p>
                        </div>
                      </div>
                    </div>
                  ))}
                </div>
              </div>

              {/* Price Summary */}
              <div className="order-summary">
                <div className="flex flex-col">
                  <div className="order-detail-line">
                    <span>Subtotal</span>
                    <span className="text-[var(--foreground)]">₹{selected.subtotal?.toLocaleString("en-IN")}</span>
                  </div>
                  <div className="order-detail-line">
                    <span>Shipping</span>
                    <span className="text-[var(--foreground)]">{selected.shipping === 0 ? "Free" : `₹${selected.shipping?.toLocaleString("en-IN")}`}</span>
                  </div>
                  {selected.discount > 0 && (
                    <div className="order-detail-line text-[var(--success)]">
                      <span>Discount</span>
                      <span>-₹{selected.discount?.toLocaleString("en-IN")}</span>
                    </div>
                  )}
                  <div className="flex items-center justify-between gap-3 pt-3">
                    <span className="text-sm font-semibold text-[var(--foreground)]">Total</span>
                    <span className="font-[var(--font-editorial)] text-[24px] font-medium text-[var(--foreground)]">₹{selected.total?.toLocaleString("en-IN")}</span>
                  </div>
                </div>
              </div>

              {/* Update Status */}
              <div className="order-detail-card">
                <p className="mb-3 text-[10px] font-semibold uppercase tracking-[0.12em] text-[var(--text-subtle)]">Update order status</p>
                <div className="order-detail-actions">
                  {STATUS_OPTIONS.filter(s => s !== "pending").map((s) => {
                    const isActive = selected.status === s;
                    return (
                      <button
                        key={s}
                        onClick={() => handleStatusChange(selected._id, s)}
                        className={`order-status-button ${isActive ? "active" : ""}`}
                      >
                        {isActive && "✓ "}{s}
                      </button>
                    );
                  })}
                </div>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
