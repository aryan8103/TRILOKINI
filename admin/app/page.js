"use client";
import { useState, useEffect } from "react";
import StatCard from "../components/StatCard";
import { PageToolbar } from "../components/ui";
import { Box, ShoppingBag, Users, Image as ImageIcon, ArrowRight, Activity, ListOrdered, Package, Scissors } from "lucide-react";
import Link from "next/link";
import { getCategories, getProducts, getDesigners, getHeroBanners, getOrders, getCustomOrders } from "../api";

export default function AdminHome() {
  const [stats, setStats] = useState({
    products: 0,
    categories: 0,
    orders: 0,
    customOrders: 0,
  });
  const [recentOrders, setRecentOrders] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchStats = async () => {
      try {
        const [prodRes, catRes, desRes, banRes, orderRes, customRes] = await Promise.all([
          getProducts().catch(() => ({ data: [] })),
          getCategories().catch(() => ({ data: [] })),
          getDesigners().catch(() => ({ data: [] })),
          getHeroBanners().catch(() => ({ data: [] })),
          getOrders().catch(() => ({ data: [] })),
          getCustomOrders().catch(() => ({ data: [] })),
        ]);

        const orders = orderRes.data || [];
        setStats({
          products: prodRes.data?.length || 0,
          categories: catRes.data?.length || 0,
          orders: orders.length,
          customOrders: customRes.data?.length || 0,
        });
        setRecentOrders(orders.slice(0, 6));
        void desRes;
        void banRes;
      } catch (error) {
        console.error("Failed to fetch stats", error);
      } finally {
        setLoading(false);
      }
    };

    fetchStats();
  }, []);

  return (
    <div className="space-y-7">
      <PageToolbar title="Overview" description="Your business at a glance." />

      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4">
        <StatCard title="Total products" value={loading ? "…" : stats.products} icon={ShoppingBag} subtitle="In catalog" />
        <StatCard title="Categories" value={loading ? "…" : stats.categories} icon={Box} subtitle="Storefront groups" />
        <StatCard title="Orders" value={loading ? "…" : stats.orders} icon={Package} subtitle="Ready-to-wear purchases" />
        <StatCard title="Custom orders" value={loading ? "…" : stats.customOrders} icon={Scissors} subtitle="Made-to-measure requests" />
      </div>

      <div className="grid grid-cols-1 gap-5 pt-1 xl:grid-cols-[minmax(0,1.05fr)_minmax(360px,.95fr)]">
        <section className="page-card min-h-[360px]">
          <div className="admin-section-heading">
            <Activity size={17} strokeWidth={1.6} />
            <h3>Quick Access</h3>
          </div>
          <div className="admin-quick-access">
            {[
              { title: "Add Product", icon: ShoppingBag, href: "/products" },
              { title: "Manage Categories", icon: Box, href: "/categories" },
              { title: "Hero Banners", icon: ImageIcon, href: "/hero-banners" },
              { title: "Designers", icon: Users, href: "/designers" },
              { title: "Orders", icon: Package, href: "/orders" },
              { title: "Custom Orders", icon: Scissors, href: "/custom-orders" },
            ].map((action) => (
              <Link
                key={action.href}
                href={action.href}
                className="admin-quick-access-row group"
              >
                <div className="admin-quick-access-icon">
                  <action.icon size={17} strokeWidth={1.6} />
                </div>
                <span>{action.title}</span>
                <ArrowRight size={15} className="admin-quick-access-arrow" />
              </Link>
            ))}
          </div>
        </section>

        <section className="page-card flex min-h-[360px] flex-col">
          <div className="admin-section-heading admin-section-heading-spread">
            <div className="flex items-center gap-2.5">
              <ListOrdered size={17} strokeWidth={1.6} />
              <h3>Recent Orders</h3>
            </div>
            <Link href="/orders" className="admin-text-link">View all</Link>
          </div>
          {recentOrders.length === 0 ? (
            <p className="flex flex-1 items-center justify-center text-center text-[var(--text-muted)]">
              {loading ? "Loading…" : "No orders yet"}
            </p>
          ) : (
            <div className="admin-recent-orders">
              {recentOrders.map((order) => (
                <div key={order._id} className="admin-recent-order">
                  <div>
                    <p className="admin-recent-order-number">{order.orderNumber}</p>
                    <p className="admin-recent-order-customer">{order.customerEmail}</p>
                  </div>
                  <p className="admin-recent-order-total">₹{order.total?.toLocaleString("en-IN")}</p>
                </div>
              ))}
            </div>
          )}
        </section>
      </div>
    </div>
  );
}
