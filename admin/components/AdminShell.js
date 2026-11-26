"use client";
import { useState } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { 
  LayoutDashboard, Box, ShoppingBag, ImageIcon, Package, Scissors, 
  Users, Star, Heart, Bookmark, Layers, Images, Gift, Menu, LogOut, ChevronRight
} from "lucide-react";

const navGroups = [
  {
    label: "MAIN",
    items: [
      { name: "Dashboard", href: "/", icon: LayoutDashboard },
      { name: "Categories", href: "/categories", icon: Box },
      { name: "Products", href: "/products", icon: ShoppingBag },
      { name: "Hero Banners", href: "/hero-banners", icon: ImageIcon },
    ]
  },
  {
    label: "ORDERS",
    items: [
      { name: "Orders", href: "/orders", icon: Package },
      { name: "Custom Orders", href: "/custom-orders", icon: Scissors },
    ]
  },
  {
    label: "CONTENT",
    items: [
      { name: "Designers", href: "/designers", icon: Users },
      { name: "Celebrities", href: "/celebrities", icon: Star },
      { name: "Wedding Studio", href: "/wedding", icon: Heart },
      { name: "Favourites", href: "/favourites", icon: Bookmark },
      { name: "Collections", href: "/collections", icon: Layers },
      { name: "Bespoke Collections", href: "/bespoke-collections", icon: Scissors },
      { name: "Gift Cards", href: "/gift-cards", icon: Gift },
      { name: "Collection Images", href: "/collection-images", icon: Images },
    ]
  }
];

function SidebarContent({ pathname, onNavigate }) {
  return (
    <div className="flex h-full w-[250px] flex-col border-r border-[var(--border-color)] bg-[var(--sidebar-bg)]">
      <div className="flex h-[78px] shrink-0 flex-col justify-center border-b border-[var(--border-color)] px-6">
        <h1 className="admin-wordmark">TRILOKINI</h1>
        <p className="mt-0.5 text-[9px] font-medium uppercase tracking-[0.2em] text-[var(--text-muted)]">Administration</p>
      </div>
      <nav className="custom-scrollbar flex-1 overflow-y-auto px-3 py-3" aria-label="Admin navigation">
        {navGroups.map((group) => (
          <div key={group.label} className="border-b border-[var(--border-color)] px-1 py-3 last:border-b-0">
            <p className="mb-2 px-2 text-[9px] font-semibold uppercase tracking-[0.17em] text-[var(--text-subtle)]">
              {group.label}
            </p>
            <div className="space-y-0.5">
              {group.items.map((item) => {
                const isActive = item.href === "/" ? pathname === "/" : pathname.startsWith(item.href);
                return (
                  <Link
                    key={item.name}
                    href={item.href}
                    onClick={onNavigate}
                    className={`sidebar-item ${isActive ? "sidebar-item-active" : ""}`}
                  >
                    <item.icon size={18} />
                    {item.name}
                  </Link>
                );
              })}
            </div>
          </div>
        ))}
      </nav>
    </div>
  );
}

export default function AdminShell({ children }) {
  const pathname = usePathname();
  const [mobileOpen, setMobileOpen] = useState(false);

  const getPageTitle = () => {
    const titles = {
      "/": "Overview",
      "/hero-banners": "Hero Banners",
      "/custom-orders": "Custom Orders",
      "/wedding": "Wedding Studio",
      "/bespoke-collections": "Bespoke Collections",
      "/collection-images": "Collection Images",
      "/gift-cards": "Gift Cards",
    };
    if (titles[pathname]) return titles[pathname];
    const path = pathname.split("/")[1];
    return path ? path.replace(/-/g, " ").replace(/\b\w/g, (letter) => letter.toUpperCase()) : "Overview";
  };

  return (
    <div className="admin-shell-layout flex overflow-hidden bg-[var(--background)]">
      {/* Desktop Sidebar */}
      <div className="hidden lg:block">
        <SidebarContent pathname={pathname} onNavigate={() => setMobileOpen(false)} />
      </div>

      {/* Mobile Overlay */}
      {mobileOpen && (
        <div
          className="fixed inset-0 z-40 bg-[rgba(37,35,31,0.28)] lg:hidden"
          onClick={() => setMobileOpen(false)}
        />
      )}

      {/* Mobile Sidebar */}
      <div className={`fixed inset-y-0 left-0 z-50 transform transition-transform duration-300 lg:hidden ${mobileOpen ? "translate-x-0" : "-translate-x-full"}`}>
        <SidebarContent pathname={pathname} onNavigate={() => setMobileOpen(false)} />
      </div>

      {/* Main Content Area */}
      <div className="flex flex-col flex-1 overflow-hidden">
        {/* Top Header */}
        <header className="admin-header flex shrink-0 items-center justify-between border-b border-[var(--border-color)] bg-white px-4 md:px-7">
          <div className="flex min-w-0 items-center gap-3">
            <button className="admin-nav-toggle lg:hidden" onClick={() => setMobileOpen(true)} aria-label="Open navigation">
              <Menu size={20} />
            </button>
            <div className="hidden min-w-0 lg:block">
              <nav className="admin-breadcrumb" aria-label="Breadcrumb">
                <Link href="/">Administration</Link>
                <ChevronRight size={13} aria-hidden="true" />
                <span aria-current="page">{getPageTitle()}</span>
              </nav>
              <h2 className="admin-header-title">{getPageTitle()}</h2>
            </div>
            <h2 className="admin-wordmark admin-wordmark-mobile lg:hidden">TRILOKINI</h2>
          </div>
          <div className="flex items-center gap-2">
            <div className="admin-profile-label hidden sm:flex">
              <span>Administrator</span>
            </div>
            <button className="admin-logout-button" aria-label="Log out" title="Log out">
              <LogOut size={18} />
            </button>
          </div>
        </header>

        {/* Page Content */}
        <main className="custom-scrollbar flex-1 overflow-y-auto bg-[var(--background)]">
          <div className="admin-content mx-auto w-full px-4 py-6 sm:px-6 lg:px-8 lg:py-8">
            {children}
          </div>
        </main>
      </div>
    </div>
  );
}
