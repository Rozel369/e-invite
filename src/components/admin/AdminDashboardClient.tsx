"use client";

import { useState, useEffect, useCallback } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import {
  LogOut,
  ExternalLink,
  ClipboardList,
  LayoutGrid,
  CreditCard,
  Settings,
  MailOpen,
  UserCheck,
  Plus,
  Pencil,
  Trash2,
  Search,
  RefreshCw,
  Loader2,
  Phone,
  Calendar,
  AlertCircle,
  CheckCircle2,
  Save,
  Sparkles,
  MessageSquarePlus,
  ChevronRight,
  ChevronDown,
} from "lucide-react";
import { getAdminSessionAction } from "@/app/actions/auth";
import { updateOrderStatusAction } from "@/app/actions/invitations";
import { BRAND } from "@/lib/brand";
import { createBrowserSupabaseClient } from "@/lib/supabase/client";
import { isSupabaseConfigured } from "@/lib/supabase/config";
import {
  DEFAULT_PRICING_PACKAGES,
  DEFAULT_SITE_SETTINGS,
  DEFAULT_TEMPLATE_ROWS,
  formatPackagePrice,
  normalizeFeaturesArray,
  sortTemplatesDeterministically,
  type InvitationRow,
  type OrderRsvpRow,
  type OrderStatus,
  type PricingPackageRow,
  type RsvpRow,
  type SiteSettingsRow,
  type TemplateRow,
} from "@/lib/supabase/types";
import { TemplateEditorModal } from "./TemplateEditorModal";
import { PricingEditorModal } from "./PricingEditorModal";
import { ImageDropzone } from "./ImageDropzone";
import { InvitationsRsvpAdminPanel } from "./InvitationsRsvpAdminPanel";

type AdminTab =
  | "orders"
  | "invitations"
  | "rsvps"
  | "templates"
  | "pricing"
  | "settings";

const ORDER_STATUSES: { value: OrderStatus; label: string; style: string }[] = [
  {
    value: "pending",
    label: "Pending",
    style: "bg-amber-100 text-amber-900 border-amber-300",
  },
  {
    value: "contacted",
    label: "Contacted",
    style: "bg-sky-100 text-sky-900 border-sky-300",
  },
  {
    value: "in_progress",
    label: "In Progress",
    style: "bg-purple-100 text-purple-900 border-purple-300",
  },
  {
    value: "completed",
    label: "Completed",
    style: "bg-emerald-100 text-emerald-900 border-emerald-300",
  },
  {
    value: "cancelled",
    label: "Cancelled",
    style: "bg-stone-200 text-stone-700 border-stone-300",
  },
];

export function AdminDashboardClient({
  initialAdminEmail = null,
}: {
  initialAdminEmail?: string | null;
}) {
  const router = useRouter();
  const configured = isSupabaseConfigured();

  const [checkingAuth, setCheckingAuth] = useState(
    configured && !initialAdminEmail
  );
  const [adminEmail, setAdminEmail] = useState<string | null>(initialAdminEmail);
  const [activeTab, setActiveTab] = useState<AdminTab>("orders");

  // Data state
  const [orders, setOrders] = useState<OrderRsvpRow[]>([]);
  const [invitations, setInvitations] = useState<InvitationRow[]>([]);
  const [rsvps, setRsvps] = useState<RsvpRow[]>([]);
  const [templates, setTemplates] = useState<TemplateRow[]>(
    DEFAULT_TEMPLATE_ROWS
  );
  const [pricingPackages, setPricingPackages] = useState<PricingPackageRow[]>(
    DEFAULT_PRICING_PACKAGES
  );
  const [siteSettings, setSiteSettings] = useState<SiteSettingsRow>(
    DEFAULT_SITE_SETTINGS
  );
  const [loadingData, setLoadingData] = useState(false);

  // Orders filter & search
  const [orderSearch, setOrderSearch] = useState("");
  const [statusFilter, setStatusFilter] = useState<OrderStatus | "all">("all");
  const [updatingOrderId, setUpdatingOrderId] = useState<string | null>(null);
  const [expandedOrderId, setExpandedOrderId] = useState<string | null>(null);
  const [orderNoteDraft, setOrderNoteDraft] = useState<Record<string, string>>({});
  const [orderActionError, setOrderActionError] = useState<string | null>(null);
  const [orderActionWarning, setOrderActionWarning] = useState<{
    orderId: string;
    message: string;
  } | null>(null);

  // Modals
  const [templateModalOpen, setTemplateModalOpen] = useState(false);
  const [editingTemplate, setEditingTemplate] = useState<TemplateRow | null>(
    null
  );
  const [pricingModalOpen, setPricingModalOpen] = useState(false);
  const [editingPackage, setEditingPackage] =
    useState<PricingPackageRow | null>(null);

  // Settings form state
  const [settingsSaving, setSettingsSaving] = useState(false);
  const [settingsSavedMsg, setSettingsSavedMsg] = useState<string | null>(null);
  const [settingsError, setSettingsError] = useState<string | null>(null);

  const loadAllData = useCallback(async () => {
    const supabase = createBrowserSupabaseClient();
    if (!supabase) return;

    setLoadingData(true);
    try {
      const [
        ordersRes,
        invitationsRes,
        rsvpsRes,
        templatesRes,
        pricingRes,
        settingsRes,
      ] = await Promise.all([
        supabase
          .from("orders_rsvps")
          .select("*")
          .order("created_at", { ascending: false }),
        supabase
          .from("invitations")
          .select("*")
          .order("created_at", { ascending: false }),
        supabase
          .from("rsvps")
          .select("*")
          .order("created_at", { ascending: false }),
        supabase
          .from("templates")
          .select("*")
          .order("slug", { ascending: true }),
        supabase
          .from("pricing_packages")
          .select("*")
          .order("sort_order", { ascending: true }),
        supabase.from("site_settings").select("*").eq("id", 1).maybeSingle(),
      ]);

      if (!ordersRes.error && ordersRes.data) {
        setOrders(ordersRes.data as OrderRsvpRow[]);
      }
      if (!invitationsRes.error && invitationsRes.data) {
        setInvitations(invitationsRes.data as InvitationRow[]);
      }
      if (!rsvpsRes.error && rsvpsRes.data) {
        setRsvps(rsvpsRes.data as RsvpRow[]);
      }
      if (!templatesRes.error && templatesRes.data) {
        setTemplates(
          sortTemplatesDeterministically(templatesRes.data as TemplateRow[])
        );
      }
      if (!pricingRes.error && pricingRes.data) {
        setPricingPackages(
          (pricingRes.data as PricingPackageRow[]).map((pkg) => ({
            ...pkg,
            price: Number(pkg.price),
            features_array: normalizeFeaturesArray(pkg.features_array),
          }))
        );
      }
      if (!settingsRes.error && settingsRes.data) {
        setSiteSettings(settingsRes.data as SiteSettingsRow);
      }
    } finally {
      setLoadingData(false);
    }
  }, []);

  useEffect(() => {
    let active = true;

    if (!configured) {
      return;
    }

    const supabase = createBrowserSupabaseClient();
    if (!supabase) {
      return;
    }

    void getAdminSessionAction().then((session) => {
      if (!active) return;
      if (!session.isAdmin) {
        router.replace("/login?next=/admin");
        return;
      }
      setAdminEmail(session.email);
      setCheckingAuth(false);
      void loadAllData();
    });

    return () => {
      active = false;
    };
  }, [configured, router, loadAllData]);

  const handleSignOut = async () => {
    const supabase = createBrowserSupabaseClient();
    if (supabase) {
      await supabase.auth.signOut();
    }
    router.replace("/login");
  };

  const handleOrderStatusChange = async (
    orderId: string,
    newStatus: OrderStatus,
    options?: { noteText?: string; forceComplete?: boolean }
  ) => {
    setOrderActionError(null);
    setOrderActionWarning(null);
    setUpdatingOrderId(orderId);

    const res = await updateOrderStatusAction({
      orderId,
      newStatus,
      noteText: options?.noteText,
      forceComplete: options?.forceComplete,
    });
    setUpdatingOrderId(null);

    if (!res.ok) {
      if (res.warning) {
        setOrderActionWarning({ orderId, message: res.warning });
      } else {
        setOrderActionError(res.error || "Failed to update order status.");
      }
      return;
    }

    if (res.warning) {
      setOrderActionWarning({ orderId, message: res.warning });
    }

    if (res.data) {
      setOrders((prev) =>
        prev.map((row) => (row.id === orderId ? res.data! : row))
      );
      if (options?.noteText) {
        setOrderNoteDraft((prev) => ({ ...prev, [orderId]: "" }));
      }
    }
  };

  const handleAddOrderNote = async (orderId: string) => {
    const text = (orderNoteDraft[orderId] ?? "").trim();
    if (!text) return;
    setOrderActionError(null);
    setUpdatingOrderId(orderId);
    const res = await updateOrderStatusAction({ orderId, noteText: text });
    setUpdatingOrderId(null);
    if (!res.ok || !res.data) {
      setOrderActionError(res.error || "Failed to save note.");
      return;
    }
    if (res.warning) {
      setOrderActionWarning({ orderId, message: res.warning });
    }
    setOrders((prev) =>
      prev.map((row) => (row.id === orderId ? res.data! : row))
    );
    setOrderNoteDraft((prev) => ({ ...prev, [orderId]: "" }));
  };

  const handleDeleteOrder = async (orderId: string) => {
    if (!window.confirm("Delete this order record?")) return;
    const supabase = createBrowserSupabaseClient();
    if (!supabase) return;

    const { error } = await supabase
      .from("orders_rsvps")
      .delete()
      .eq("id", orderId);
    if (!error) {
      setOrders((prev) => prev.filter((row) => row.id !== orderId));
    }
  };

  const handleDeleteTemplate = async (row: TemplateRow) => {
    if (!window.confirm(`Delete template "${row.title}"?`)) return;
    const supabase = createBrowserSupabaseClient();
    if (!supabase) return;

    const { error } = await supabase
      .from("templates")
      .delete()
      .eq("id", row.id);
    if (!error) {
      setTemplates((prev) => prev.filter((t) => t.id !== row.id));
    }
  };

  const handleDeletePackage = async (pkg: PricingPackageRow) => {
    if (!window.confirm(`Delete pricing package "${pkg.name_en}"?`)) return;
    const supabase = createBrowserSupabaseClient();
    if (!supabase) return;

    const { error } = await supabase
      .from("pricing_packages")
      .delete()
      .eq("id", pkg.id);
    if (!error) {
      setPricingPackages((prev) => prev.filter((p) => p.id !== pkg.id));
    }
  };

  const handleSaveSettings = async (e: React.FormEvent) => {
    e.preventDefault();
    setSettingsError(null);
    setSettingsSavedMsg(null);

    const supabase = createBrowserSupabaseClient();
    if (!supabase) {
      setSettingsError("Supabase is not configured.");
      return;
    }

    setSettingsSaving(true);
    try {
      const payload: SiteSettingsRow = {
        ...siteSettings,
        id: 1,
        telegram_username: siteSettings.telegram_username.replace(/^@/, ""),
      };
      const { data, error } = await supabase
        .from("site_settings")
        .upsert(payload, { onConflict: "id" })
        .select()
        .single();

      if (error) throw error;
      setSiteSettings(data as SiteSettingsRow);
      setSettingsSavedMsg("Site settings saved successfully.");
    } catch (err) {
      setSettingsError(
        err instanceof Error ? err.message : "Failed to save settings."
      );
    } finally {
      setSettingsSaving(false);
    }
  };

  const filteredOrders = orders.filter((order) => {
    const matchesStatus =
      statusFilter === "all" || order.status === statusFilter;
    const q = orderSearch.trim().toLowerCase();
    const matchesQuery =
      !q ||
      order.customer_name.toLowerCase().includes(q) ||
      order.phone.toLowerCase().includes(q) ||
      order.selected_template.toLowerCase().includes(q) ||
      order.selected_package.toLowerCase().includes(q);
    return matchesStatus && matchesQuery;
  });

  const pendingOrdersCount = orders.filter((o) => o.status === "pending").length;
  const featuredTemplatesCount = templates.filter((t) => t.is_featured).length;

  if (checkingAuth) {
    return (
      <div className="min-h-screen bg-cream flex flex-col items-center justify-center gap-3 text-muted">
        <Loader2 className="h-7 w-7 animate-spin text-gold-dark" />
        <p className="text-sm font-medium">Verifying Admin session...</p>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-cream text-charcoal">
      {/* Top Admin Header */}
      <header className="sticky top-0 z-40 border-b border-gold/25 bg-ivory/95 backdrop-blur-xl">
        <div className="max-w-7xl mx-auto px-5 sm:px-8 h-16 flex items-center justify-between gap-4">
          <div className="flex items-center gap-3">
            <Link
              href="/"
              aria-label={`${BRAND.name} Home`}
              className="flex items-center justify-center shrink-0"
            >
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img
                src={BRAND.assets.iconTransparent}
                alt={BRAND.name}
                width={38}
                height={36}
                className="h-8 w-auto object-contain"
              />
            </Link>
            <div>
              <h1 className="font-serif text-lg font-semibold leading-none text-emerald">
                {BRAND.name} Admin Studio
              </h1>
              <p className="text-[11px] text-muted mt-0.5">
                {adminEmail ?? "Demo Preview (Connect Supabase)"}
              </p>
            </div>
          </div>

          <div className="flex items-center gap-2.5">
            <Link
              href="/?edit=1"
              className="inline-flex items-center gap-1.5 rounded-full bg-gradient-to-r from-gold-dark via-gold to-gold-light px-4 py-2 text-xs font-semibold text-charcoal shadow-xs hover:brightness-105"
            >
              <ExternalLink className="h-3.5 w-3.5" />
              <span className="hidden sm:inline">Open Live Edit Mode</span>
              <span className="sm:hidden">Edit Site</span>
            </Link>

            <button
              type="button"
              onClick={() => void loadAllData()}
              disabled={loadingData || !configured}
              title="Refresh data"
              className="inline-flex h-9 w-9 items-center justify-center rounded-full border border-gold/30 bg-cream text-charcoal hover:border-gold disabled:opacity-50"
            >
              <RefreshCw
                className={`h-4 w-4 ${loadingData ? "animate-spin" : ""}`}
              />
            </button>

            <button
              type="button"
              onClick={handleSignOut}
              className="inline-flex items-center gap-1.5 rounded-full border border-charcoal/15 bg-ivory px-3.5 py-2 text-xs font-semibold text-charcoal hover:bg-charcoal hover:text-ivory transition-colors"
            >
              <LogOut className="h-3.5 w-3.5 text-gold-dark" />
              <span className="hidden sm:inline">Sign Out</span>
            </button>
          </div>
        </div>
      </header>

      <main className="max-w-7xl mx-auto px-5 sm:px-8 py-8 space-y-8">
        {!configured && (
          <div className="rounded-2xl border border-amber-400/50 bg-amber-50 p-4 text-xs text-amber-950 flex items-start gap-3">
            <AlertCircle className="h-5 w-5 text-amber-700 shrink-0 mt-0.5" />
            <div>
              <p className="font-semibold">
                Supabase environment variables are not configured yet.
              </p>
              <p className="mt-1 text-amber-900/85">
                Copy <code className="font-mono">.env.example</code> to{" "}
                <code className="font-mono">.env.local</code>, add your project
                URL and anon key, and run{" "}
                <code className="font-mono">supabase/schema.sql</code> in the
                Supabase SQL Editor to enable live Auth, Database, and Storage
                uploads.
              </p>
            </div>
          </div>
        )}

        {/* KPI Cards */}
        <section className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
          <div className="rounded-3xl border border-gold/25 bg-ivory p-5 shadow-xs">
            <p className="text-xs font-semibold uppercase tracking-wider text-muted">
              Orders &amp; Inquiries
            </p>
            <div className="mt-2 flex items-baseline justify-between">
              <span className="font-serif text-3xl font-semibold text-charcoal">
                {orders.length}
              </span>
              <span className="rounded-full bg-amber-100 px-2.5 py-0.5 text-[11px] font-semibold text-amber-900">
                {pendingOrdersCount} pending
              </span>
            </div>
          </div>

          <div className="rounded-3xl border border-gold/25 bg-ivory p-5 shadow-xs">
            <p className="text-xs font-semibold uppercase tracking-wider text-muted">
              Templates
            </p>
            <div className="mt-2 flex items-baseline justify-between">
              <span className="font-serif text-3xl font-semibold text-charcoal">
                {templates.length}
              </span>
              <span className="rounded-full bg-gold/20 px-2.5 py-0.5 text-[11px] font-semibold text-gold-dark">
                {featuredTemplatesCount} featured
              </span>
            </div>
          </div>

          <div className="rounded-3xl border border-gold/25 bg-ivory p-5 shadow-xs">
            <p className="text-xs font-semibold uppercase tracking-wider text-muted">
              Pricing Packages
            </p>
            <div className="mt-2 flex items-baseline justify-between">
              <span className="font-serif text-3xl font-semibold text-charcoal">
                {pricingPackages.length}
              </span>
              <span className="text-xs text-muted">Active tiers</span>
            </div>
          </div>

          <div className="rounded-3xl border border-gold/25 bg-ivory p-5 shadow-xs">
            <p className="text-xs font-semibold uppercase tracking-wider text-muted">
              Concierge Telegram
            </p>
            <div className="mt-2 flex items-baseline justify-between">
              <span className="font-serif text-xl font-semibold text-charcoal truncate">
                @{siteSettings.telegram_username}
              </span>
              <span className="text-xs text-gold-dark font-medium">Live</span>
            </div>
          </div>
        </section>

        {/* Tabs Navigation */}
        <div className="flex flex-wrap items-center gap-2 border-b border-gold/20 pb-4">
          {[
            {
              id: "orders" as const,
              label: "Orders & Inquiries",
              icon: ClipboardList,
              count: orders.length,
            },
            {
              id: "invitations" as const,
              label: "Live Invitations",
              icon: MailOpen,
              count: invitations.length,
            },
            {
              id: "rsvps" as const,
              label: "Guest RSVPs",
              icon: UserCheck,
              count: rsvps.length,
            },
            {
              id: "templates" as const,
              label: "Templates",
              icon: LayoutGrid,
              count: templates.length,
            },
            {
              id: "pricing" as const,
              label: "Pricing Packages",
              icon: CreditCard,
              count: pricingPackages.length,
            },
            {
              id: "settings" as const,
              label: "Hero & Site Settings",
              icon: Settings,
            },
          ].map((tab) => {
            const Icon = tab.icon;
            const active = activeTab === tab.id;
            return (
              <button
                key={tab.id}
                type="button"
                onClick={() => setActiveTab(tab.id)}
                className={`inline-flex items-center gap-2 rounded-full px-4 py-2.5 text-xs sm:text-sm font-semibold transition-all ${
                  active
                    ? "bg-charcoal text-gold-light shadow-sm"
                    : "bg-ivory border border-gold/25 text-charcoal/80 hover:border-gold"
                }`}
              >
                <Icon className="h-4 w-4 text-gold" />
                <span>{tab.label}</span>
                {typeof tab.count === "number" && (
                  <span
                    className={`rounded-full px-2 py-0.5 text-[10px] ${
                      active
                        ? "bg-white/15 text-ivory"
                        : "bg-cream-dark text-muted"
                    }`}
                  >
                    {tab.count}
                  </span>
                )}
              </button>
            );
          })}
        </div>

        {/* TAB 1: ORDERS & INQUIRIES MANAGEMENT TABLE */}
        {activeTab === "orders" && (
          <section className="rounded-[28px] border border-gold/25 bg-ivory p-5 sm:p-7 shadow-xs">
            <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
              <div>
                <h2 className="font-serif text-2xl font-semibold text-charcoal">
                  Customer Orders &amp; Inquiries
                </h2>
                <p className="text-xs text-muted mt-0.5">
                  Track incoming wedding e-invitation orders, contact details,
                  and fulfillment status.
                </p>
              </div>

              <div className="flex flex-wrap items-center gap-2.5">
                <div className="relative">
                  <Search className="pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 h-3.5 w-3.5 text-muted" />
                  <input
                    type="text"
                    value={orderSearch}
                    onChange={(e) => setOrderSearch(e.target.value)}
                    placeholder="Search name, phone, template..."
                    className="rounded-full border border-gold/30 bg-cream pl-9 pr-4 py-2 text-xs text-charcoal focus:border-gold focus:outline-none w-56"
                  />
                </div>

                <select
                  value={statusFilter}
                  onChange={(e) =>
                    setStatusFilter(e.target.value as OrderStatus | "all")
                  }
                  className="rounded-full border border-gold/30 bg-cream px-3.5 py-2 text-xs font-medium text-charcoal focus:border-gold focus:outline-none"
                >
                  <option value="all">All Statuses</option>
                  {ORDER_STATUSES.map((s) => (
                    <option key={s.value} value={s.value}>
                      {s.label}
                    </option>
                  ))}
                </select>
              </div>
            </div>

            {orderActionError && (
              <div className="mt-4 flex items-center gap-2 rounded-2xl border border-red-300 bg-red-50 px-4 py-2.5 text-xs text-red-900">
                <AlertCircle className="h-4 w-4 text-red-600 shrink-0" />
                <span>{orderActionError}</span>
              </div>
            )}

            {orderActionWarning && (
              <div className="mt-4 flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-amber-300 bg-amber-50 px-4 py-3 text-xs text-amber-950">
                <div className="flex items-start gap-2">
                  <AlertCircle className="h-4 w-4 text-amber-700 shrink-0 mt-0.5" />
                  <span>{orderActionWarning.message}</span>
                </div>
                <div className="flex items-center gap-2">
                  <button
                    type="button"
                    onClick={() =>
                      void handleOrderStatusChange(
                        orderActionWarning.orderId,
                        "completed",
                        { forceComplete: true }
                      )
                    }
                    className="rounded-full bg-amber-800 px-3 py-1 text-[11px] font-semibold text-white hover:bg-amber-900"
                  >
                    Mark Completed Anyway
                  </button>
                  <button
                    type="button"
                    onClick={() => setOrderActionWarning(null)}
                    className="text-[11px] font-medium text-amber-900 hover:underline"
                  >
                    Dismiss
                  </button>
                </div>
              </div>
            )}

            <div className="mt-6 space-y-3">
              {filteredOrders.length === 0 ? (
                <div className="py-12 text-center text-sm text-muted">
                  No customer orders or inquiries match your filter yet.
                </div>
              ) : (
                filteredOrders.map((order) => {
                  const statusMeta =
                    ORDER_STATUSES.find((s) => s.value === order.status) ??
                    ORDER_STATUSES[0];
                  const linkedInv = order.invitation_id
                    ? invitations.find((i) => i.id === order.invitation_id)
                    : undefined;
                  const isExpanded = expandedOrderId === order.id;
                  const notesList = Array.isArray(order.status_notes_json)
                    ? order.status_notes_json
                    : [];

                  const nextStep: { status: OrderStatus; label: string } | null =
                    order.status === "pending"
                      ? { status: "contacted", label: "Mark Contacted" }
                      : order.status === "contacted"
                      ? { status: "in_progress", label: "Start Progress" }
                      : order.status === "in_progress"
                      ? { status: "completed", label: "Mark Completed" }
                      : null;

                  return (
                    <div
                      key={order.id}
                      className="rounded-2xl border border-gold/25 bg-cream/65 p-4 space-y-3"
                    >
                      <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-3">
                        <div className="min-w-0 space-y-1">
                          <div className="flex flex-wrap items-center gap-2">
                            <p className="font-serif text-lg font-semibold text-charcoal">
                              {order.customer_name}
                            </p>
                            <span
                              className={`rounded-full border px-2.5 py-0.5 text-[10px] font-semibold ${statusMeta.style}`}
                            >
                              {statusMeta.label}
                            </span>
                            <span className="rounded-full border border-gold/30 bg-ivory px-2.5 py-0.5 text-[10px] font-semibold text-charcoal">
                              {order.selected_package}
                            </span>
                          </div>
                          <div className="flex flex-wrap items-center gap-3 text-xs text-muted">
                            <a
                              href={`tel:${order.phone}`}
                              className="inline-flex items-center gap-1 font-medium text-charcoal/85 hover:text-gold-dark"
                            >
                              <Phone className="h-3.5 w-3.5 text-gold-dark" />
                              <span>{order.phone}</span>
                            </a>
                            <span className="inline-flex items-center gap-1">
                              <Calendar className="h-3.5 w-3.5 text-gold-dark" />
                              {order.wedding_date}
                            </span>
                            <span>{order.selected_template}</span>
                          </div>
                          {order.special_notes && (
                            <p className="text-[11px] text-muted line-clamp-2">
                              Customer note: {order.special_notes}
                            </p>
                          )}
                        </div>

                        <div className="flex flex-wrap items-center gap-2 shrink-0">
                          {linkedInv ? (
                            <Link
                              href={`/admin/invitations/${linkedInv.id}`}
                              className="inline-flex items-center gap-1.5 rounded-full bg-emerald px-3.5 py-1.5 text-[11px] font-semibold text-ivory hover:bg-emerald-soft"
                            >
                              <MailOpen className="h-3.5 w-3.5 text-gold-light" />
                              <span>
                                Edit /i/{linkedInv.slug} (
                                {linkedInv.is_published ? "Live" : "Draft"})
                              </span>
                            </Link>
                          ) : (
                            <Link
                              href={`/admin/invitations/new?orderId=${order.id}`}
                              className="inline-flex items-center gap-1.5 rounded-full bg-emerald px-3.5 py-1.5 text-[11px] font-semibold text-ivory hover:bg-emerald-soft shadow-xs"
                            >
                              <Sparkles className="h-3.5 w-3.5 text-gold-light" />
                              <span>Create invitation from this order</span>
                            </Link>
                          )}

                          {nextStep && (
                            <button
                              type="button"
                              disabled={updatingOrderId === order.id}
                              onClick={() =>
                                void handleOrderStatusChange(
                                  order.id,
                                  nextStep.status
                                )
                              }
                              className="inline-flex items-center gap-1 rounded-full border border-emerald/35 bg-ivory px-3 py-1.5 text-[11px] font-semibold text-emerald hover:bg-emerald-50 disabled:opacity-50"
                            >
                              <span>{nextStep.label}</span>
                              <ChevronRight className="h-3 w-3" />
                            </button>
                          )}

                          <select
                            value={order.status}
                            disabled={updatingOrderId === order.id}
                            onChange={(e) =>
                              void handleOrderStatusChange(
                                order.id,
                                e.target.value as OrderStatus
                              )
                            }
                            aria-label={`Change status for ${order.customer_name}`}
                            className={`rounded-full border px-2.5 py-1 text-[11px] font-semibold focus:outline-none ${statusMeta.style}`}
                          >
                            {ORDER_STATUSES.map((s) => (
                              <option key={s.value} value={s.value}>
                                {s.label}
                              </option>
                            ))}
                          </select>

                          <button
                            type="button"
                            onClick={() =>
                              setExpandedOrderId(isExpanded ? null : order.id)
                            }
                            className="inline-flex items-center gap-1 rounded-full border border-gold/30 bg-ivory px-2.5 py-1.5 text-[11px] font-medium text-charcoal hover:border-gold"
                          >
                            <MessageSquarePlus className="h-3 w-3 text-gold-dark" />
                            <span>Notes ({notesList.length})</span>
                            <ChevronDown
                              className={`h-3 w-3 transition-transform ${
                                isExpanded ? "rotate-180" : ""
                              }`}
                            />
                          </button>

                          <button
                            type="button"
                            onClick={() => void handleDeleteOrder(order.id)}
                            title="Delete order"
                            aria-label={`Delete order from ${order.customer_name}`}
                            className="inline-flex h-8 w-8 items-center justify-center rounded-full text-muted hover:bg-red-50 hover:text-red-600 transition-colors"
                          >
                            <Trash2 className="h-4 w-4" />
                          </button>
                        </div>
                      </div>

                      {isExpanded && (
                        <div className="border-t border-gold/20 pt-3 space-y-2.5">
                          <div className="flex flex-wrap sm:flex-nowrap gap-2">
                            <input
                              type="text"
                              value={orderNoteDraft[order.id] ?? ""}
                              onChange={(e) =>
                                setOrderNoteDraft((prev) => ({
                                  ...prev,
                                  [order.id]: e.target.value,
                                }))
                              }
                              onKeyDown={(e) => {
                                if (e.key === "Enter") {
                                  e.preventDefault();
                                  void handleAddOrderNote(order.id);
                                }
                              }}
                              placeholder="Add timestamped studio note (e.g. Deposit received via ABA)..."
                              className="flex-1 min-w-[200px] rounded-xl border border-gold/30 bg-ivory px-3 py-2 text-xs focus:border-gold focus:outline-none"
                            />
                            <button
                              type="button"
                              disabled={updatingOrderId === order.id}
                              onClick={() => void handleAddOrderNote(order.id)}
                              className="rounded-full bg-charcoal px-4 py-2 text-xs font-semibold text-gold-light hover:bg-charcoal-soft disabled:opacity-50 shrink-0"
                            >
                              Add Note
                            </button>
                          </div>

                          {notesList.length === 0 ? (
                            <p className="text-[11px] text-muted">
                              No timestamped notes yet.
                            </p>
                          ) : (
                            <div className="space-y-1.5">
                              {notesList.map((note) => (
                                <div
                                  key={note.id}
                                  className="rounded-xl border border-gold/20 bg-ivory px-3 py-2 text-xs"
                                >
                                  <p className="text-charcoal">{note.text}</p>
                                  <p className="text-[10px] text-muted mt-0.5">
                                    {new Date(note.created_at).toLocaleString()}
                                    {note.status ? ` • ${note.status}` : ""}
                                  </p>
                                </div>
                              ))}
                            </div>
                          )}
                        </div>
                      )}
                    </div>
                  );
                })
              )}
            </div>
          </section>
        )}

        {/* TAB: LIVE INVITATIONS & GUEST RSVPS */}
        {(activeTab === "invitations" || activeTab === "rsvps") && (
          <InvitationsRsvpAdminPanel
            mode={activeTab}
            invitations={invitations}
            rsvps={rsvps}
            onInvitationsChange={setInvitations}
            onRsvpsChange={setRsvps}
          />
        )}

        {/* TAB 2: TEMPLATES MANAGER */}
        {activeTab === "templates" && (
          <section className="rounded-[28px] border border-gold/25 bg-ivory p-5 sm:p-7 shadow-xs">
            <div className="flex flex-wrap items-center justify-between gap-4">
              <div>
                <h2 className="font-serif text-2xl font-semibold text-charcoal">
                  Wedding Templates
                </h2>
                <p className="text-xs text-muted mt-0.5">
                  Add, edit, or remove invitation templates with drag-and-drop
                  Supabase Storage thumbnails.
                </p>
              </div>
              <button
                type="button"
                onClick={() => {
                  setEditingTemplate(null);
                  setTemplateModalOpen(true);
                }}
                className="inline-flex items-center gap-2 rounded-full bg-charcoal px-5 py-2.5 text-xs font-semibold text-gold-light hover:bg-charcoal-soft"
              >
                <Plus className="h-4 w-4 text-gold" />
                <span>Add Template</span>
              </button>
            </div>

            <div className="mt-6 grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-5">
              {templates.map((tpl) => (
                <div
                  key={tpl.id}
                  className="flex flex-col overflow-hidden rounded-2xl border border-gold/25 bg-cream/60"
                >
                  <div className="relative h-40 bg-charcoal/90 flex items-center justify-center overflow-hidden">
                    {tpl.thumbnail_url ? (
                      // eslint-disable-next-line @next/next/no-img-element
                      <img
                        src={tpl.thumbnail_url}
                        alt={tpl.title}
                        className="h-full w-full object-cover"
                      />
                    ) : (
                      <div className="text-center px-4">
                        <p className="font-serif text-lg text-gold-light">
                          {tpl.title}
                        </p>
                        <p className="font-khmer text-xs text-ivory/70 mt-1">
                          {tpl.demo_config_json?.khmerName || tpl.category}
                        </p>
                      </div>
                    )}
                    {tpl.is_featured && (
                      <span className="absolute top-2.5 right-2.5 rounded-full bg-gold px-2.5 py-0.5 text-[10px] font-semibold text-charcoal">
                        Featured
                      </span>
                    )}
                  </div>
                  <div className="p-4 flex-1 flex flex-col justify-between">
                    <div>
                      <div className="flex items-center justify-between gap-2">
                        <h3 className="font-serif text-base font-semibold text-charcoal">
                          {tpl.title}
                        </h3>
                        <span className="text-[10px] font-semibold text-gold-dark bg-ivory border border-gold/25 rounded-full px-2 py-0.5">
                          {tpl.category}
                        </span>
                      </div>
                      <p className="mt-1 text-[11px] font-mono text-muted">
                        /{tpl.slug}
                      </p>
                    </div>

                    <div className="mt-4 flex items-center gap-2">
                      <button
                        type="button"
                        onClick={() => {
                          setEditingTemplate(tpl);
                          setTemplateModalOpen(true);
                        }}
                        className="flex-1 inline-flex items-center justify-center gap-1.5 rounded-full border border-gold/35 bg-ivory py-2 text-xs font-semibold text-charcoal hover:border-gold"
                      >
                        <Pencil className="h-3.5 w-3.5 text-gold-dark" />
                        <span>Edit</span>
                      </button>
                      <button
                        type="button"
                        onClick={() => void handleDeleteTemplate(tpl)}
                        aria-label={`Delete ${tpl.title}`}
                        className="inline-flex h-8 w-8 items-center justify-center rounded-full border border-red-200 bg-red-50 text-red-600 hover:bg-red-100"
                      >
                        <Trash2 className="h-3.5 w-3.5" />
                      </button>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          </section>
        )}

        {/* TAB 3: PRICING PACKAGES */}
        {activeTab === "pricing" && (
          <section className="rounded-[28px] border border-gold/25 bg-ivory p-5 sm:p-7 shadow-xs">
            <div className="flex flex-wrap items-center justify-between gap-4">
              <div>
                <h2 className="font-serif text-2xl font-semibold text-charcoal">
                  Pricing Packages
                </h2>
                <p className="text-xs text-muted mt-0.5">
                  Update Khmer/English package names, prices, popular highlight,
                  and feature lists.
                </p>
              </div>
              <button
                type="button"
                onClick={() => {
                  setEditingPackage(null);
                  setPricingModalOpen(true);
                }}
                className="inline-flex items-center gap-2 rounded-full bg-charcoal px-5 py-2.5 text-xs font-semibold text-gold-light hover:bg-charcoal-soft"
              >
                <Plus className="h-4 w-4 text-gold" />
                <span>Add Package</span>
              </button>
            </div>

            <div className="mt-6 grid grid-cols-1 md:grid-cols-3 gap-5">
              {pricingPackages.map((pkg) => (
                <div
                  key={pkg.id}
                  className={`rounded-2xl border p-5 flex flex-col justify-between ${
                    pkg.is_popular
                      ? "border-gold bg-charcoal text-ivory"
                      : "border-gold/25 bg-cream/70 text-charcoal"
                  }`}
                >
                  <div>
                    <div className="flex items-center justify-between">
                      <h3 className="font-serif text-xl font-semibold">
                        {pkg.name_en}
                      </h3>
                      {pkg.is_popular && (
                        <span className="rounded-full bg-gold px-2.5 py-0.5 text-[10px] font-semibold text-charcoal">
                          Popular
                        </span>
                      )}
                    </div>
                    <p
                      className={`font-khmer text-xs mt-0.5 ${
                        pkg.is_popular ? "text-gold-light" : "text-gold-dark"
                      }`}
                    >
                      {pkg.name_kh}
                    </p>
                    <p className="mt-4 font-serif text-3xl font-semibold">
                      {formatPackagePrice(pkg.price, pkg.currency)}
                    </p>
                    <p
                      className={`mt-1 text-xs ${
                        pkg.is_popular ? "text-ivory/65" : "text-muted"
                      }`}
                    >
                      {normalizeFeaturesArray(pkg.features_array).length}{" "}
                      configured features • Sort #{pkg.sort_order}
                    </p>
                  </div>

                  <div className="mt-5 flex items-center gap-2">
                    <button
                      type="button"
                      onClick={() => {
                        setEditingPackage(pkg);
                        setPricingModalOpen(true);
                      }}
                      className={`flex-1 inline-flex items-center justify-center gap-1.5 rounded-full py-2 text-xs font-semibold ${
                        pkg.is_popular
                          ? "bg-gold text-charcoal"
                          : "bg-charcoal text-ivory"
                      }`}
                    >
                      <Pencil className="h-3.5 w-3.5" />
                      <span>Edit Package</span>
                    </button>
                    <button
                      type="button"
                      onClick={() => void handleDeletePackage(pkg)}
                      aria-label={`Delete ${pkg.name_en}`}
                      className="inline-flex h-8 w-8 items-center justify-center rounded-full border border-red-300/60 bg-red-50 text-red-600 hover:bg-red-100"
                    >
                      <Trash2 className="h-3.5 w-3.5" />
                    </button>
                  </div>
                </div>
              ))}
            </div>
          </section>
        )}

        {/* TAB 4: HERO & SITE SETTINGS */}
        {activeTab === "settings" && (
          <section className="rounded-[28px] border border-gold/25 bg-ivory p-5 sm:p-7 shadow-xs max-w-3xl">
            <h2 className="font-serif text-2xl font-semibold text-charcoal">
              Hero &amp; Site Settings
            </h2>
            <p className="text-xs text-muted mt-0.5">
              Changes saved here update the public homepage Hero, Telegram
              concierge links, and KHQR image immediately.
            </p>

            {settingsError && (
              <div className="mt-4 flex items-center gap-2 rounded-2xl border border-red-300 bg-red-50 p-3 text-xs text-red-800">
                <AlertCircle className="h-4 w-4 text-red-600 shrink-0" />
                <span>{settingsError}</span>
              </div>
            )}

            {settingsSavedMsg && (
              <div className="mt-4 flex items-center gap-2 rounded-2xl border border-emerald-300 bg-emerald-50 p-3 text-xs text-emerald-800">
                <CheckCircle2 className="h-4 w-4 text-emerald-600 shrink-0" />
                <span>{settingsSavedMsg}</span>
              </div>
            )}

            <form onSubmit={handleSaveSettings} className="mt-6 space-y-4">
              <div>
                <label className="block text-xs font-semibold uppercase tracking-wider text-muted mb-1.5">
                  Hero Title
                </label>
                <input
                  type="text"
                  required
                  value={siteSettings.hero_title}
                  onChange={(e) =>
                    setSiteSettings((prev) => ({
                      ...prev,
                      hero_title: e.target.value,
                    }))
                  }
                  className="w-full rounded-xl border border-gold/30 bg-cream px-4 py-2.5 text-sm text-charcoal focus:border-gold focus:outline-none"
                />
              </div>

              <div>
                <label className="block text-xs font-semibold uppercase tracking-wider text-muted mb-1.5">
                  Hero Subtitle
                </label>
                <textarea
                  rows={3}
                  required
                  value={siteSettings.hero_subtitle}
                  onChange={(e) =>
                    setSiteSettings((prev) => ({
                      ...prev,
                      hero_subtitle: e.target.value,
                    }))
                  }
                  className="w-full rounded-xl border border-gold/30 bg-cream px-4 py-2.5 text-sm text-charcoal focus:border-gold focus:outline-none"
                />
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label className="block text-xs font-semibold uppercase tracking-wider text-muted mb-1.5">
                    Telegram Username
                  </label>
                  <input
                    type="text"
                    required
                    value={siteSettings.telegram_username}
                    onChange={(e) =>
                      setSiteSettings((prev) => ({
                        ...prev,
                        telegram_username: e.target.value,
                      }))
                    }
                    className="w-full rounded-xl border border-gold/30 bg-cream px-4 py-2.5 text-sm text-charcoal focus:border-gold focus:outline-none"
                  />
                </div>
                <div>
                  <label className="block text-xs font-semibold uppercase tracking-wider text-muted mb-1.5">
                    Contact Phone
                  </label>
                  <input
                    type="text"
                    required
                    value={siteSettings.contact_phone}
                    onChange={(e) =>
                      setSiteSettings((prev) => ({
                        ...prev,
                        contact_phone: e.target.value,
                      }))
                    }
                    className="w-full rounded-xl border border-gold/30 bg-cream px-4 py-2.5 text-sm text-charcoal focus:border-gold focus:outline-none"
                  />
                </div>
              </div>

              <ImageDropzone
                value={siteSettings.khqr_image_url}
                onChange={(url) =>
                  setSiteSettings((prev) => ({ ...prev, khqr_image_url: url }))
                }
                folder="khqr"
                label="KHQR Image"
                helperText="Drag & drop your official ABA / Bakong KHQR card to Supabase Storage"
              />

              <div className="pt-3">
                <button
                  type="submit"
                  disabled={settingsSaving}
                  className="inline-flex items-center gap-2 rounded-full bg-charcoal px-6 py-3 text-xs font-semibold text-ivory hover:bg-charcoal-soft disabled:opacity-60"
                >
                  {settingsSaving ? (
                    <Loader2 className="h-4 w-4 animate-spin text-gold" />
                  ) : (
                    <Save className="h-4 w-4 text-gold" />
                  )}
                  <span>Save Site Settings</span>
                </button>
              </div>
            </form>
          </section>
        )}
      </main>

      {/* Modals */}
      <TemplateEditorModal
        open={templateModalOpen}
        template={editingTemplate}
        onClose={() => setTemplateModalOpen(false)}
        onSaved={(saved, isNew) => {
          setTemplates((prev) =>
            isNew
              ? [saved, ...prev]
              : prev.map((item) => (item.id === saved.id ? saved : item))
          );
        }}
        onDeleted={(id) =>
          setTemplates((prev) => prev.filter((item) => item.id !== id))
        }
      />

      <PricingEditorModal
        open={pricingModalOpen}
        pkg={editingPackage}
        onClose={() => setPricingModalOpen(false)}
        onSaved={(saved, isNew) => {
          setPricingPackages((prev) => {
            const next = isNew
              ? [...prev, saved]
              : prev.map((item) => (item.id === saved.id ? saved : item));
            return next.sort((a, b) => a.sort_order - b.sort_order);
          });
        }}
        onDeleted={(id) =>
          setPricingPackages((prev) => prev.filter((item) => item.id !== id))
        }
      />
    </div>
  );
}
