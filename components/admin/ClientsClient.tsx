"use client";

import React, { useState } from "react";
import Image from "next/image";
import { useRouter } from "next/navigation";
import ClientModal, { ClientCategoryOption } from "./ClientModal";
import {
  AlertTriangle,
  Check,
  ChevronLeft,
  ChevronRight,
  Edit,
  FolderKanban,
  FolderPlus,
  Loader2,
  Plus,
  Search,
  Tag,
  Trash2,
  Users,
  X,
} from "lucide-react";
import { isBlobUrl } from "@/lib/security";

interface SerializedClient {
  id: number;
  name_ar: string;
  name_en: string;
  logoUrl: string;
  industry_ar: string;
  industry_en: string;
  categoryId: number | null;
  category?: {
    id: number;
    name_ar: string;
    name_en: string;
  } | null;
  testimonial_ar: string | null;
  testimonial_en: string | null;
  clientRole_ar: string | null;
  clientRole_en: string | null;
  rating: number;
  isFeatured: boolean;
}

export default function ClientsClient({
  initialClients,
  initialCategories,
  initialTotal,
  initialUncategorizedCount,
  pageSize = 24,
}: {
  initialClients: SerializedClient[];
  initialCategories: ClientCategoryOption[];
  initialTotal: number;
  initialUncategorizedCount: number;
  pageSize?: number;
}) {
  const router = useRouter();
  const [clients, setClients] = useState<SerializedClient[]>(initialClients);
  const [categories, setCategories] =
    useState<ClientCategoryOption[]>(initialCategories);
  const [total, setTotal] = useState<number>(initialTotal);
  const [uncategorizedCount, setUncategorizedCount] = useState<number>(initialUncategorizedCount);
  const [page, setPage] = useState<number>(1);
  const [totalPages, setTotalPages] = useState<number>(
    Math.max(1, Math.ceil(initialTotal / pageSize))
  );
  const [loadingPage, setLoadingPage] = useState<boolean>(false);
  const [snapshotWarning, setSnapshotWarning] = useState<string | null>(null);
  const [selectedCategoryTab, setSelectedCategoryTab] = useState<
    number | "ALL" | "UNCATEGORIZED"
  >("ALL");
  const [searchQuery, setSearchQuery] = useState("");
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [clientToEdit, setClientToEdit] = useState<SerializedClient | null>(
    null
  );
  const [deletingId, setDeletingId] = useState<number | null>(null);

  // Category Manager Drawer / Panel State
  const [showCategoryManager, setShowCategoryManager] = useState(false);
  const [newCatAr, setNewCatAr] = useState("");
  const [newCatEn, setNewCatEn] = useState("");
  const [addingCat, setAddingCat] = useState(false);
  const [editingCatId, setEditingCatId] = useState<number | null>(null);
  const [editCatAr, setEditCatAr] = useState("");
  const [editCatEn, setEditCatEn] = useState("");
  const [savingCatId, setSavingCatId] = useState<number | null>(null);
  const [deletingCatId, setDeletingCatId] = useState<number | null>(null);

  const fetchFreshData = async (
    targetPage = page,
    targetCat: number | "ALL" | "UNCATEGORIZED" = selectedCategoryTab,
    targetSearch = searchQuery
  ) => {
    setLoadingPage(true);
    try {
      const qs = new URLSearchParams({
        page: String(targetPage),
        pageSize: String(pageSize),
      });
      if (targetCat !== "ALL") qs.set("categoryId", String(targetCat));
      if (targetSearch.trim()) qs.set("search", targetSearch.trim());

      const [clientsRes, catsRes] = await Promise.all([
        fetch(`/api/admin/clients?${qs.toString()}`, { cache: "no-store" }),
        fetch("/api/admin/client-categories", { cache: "no-store" }),
      ]);
      if (clientsRes.ok) {
        const data = await clientsRes.json();
        setClients(data.clients || []);
        setTotal(data.total ?? 0);
        setUncategorizedCount(data.uncategorizedCount ?? 0);
        setPage(data.page ?? targetPage);
        setTotalPages(data.totalPages ?? 1);
      }
      if (catsRes.ok) {
        setCategories(await catsRes.json());
      }
    } catch (err) {
      console.error("Failed to refresh clients/categories:", err);
    } finally {
      setLoadingPage(false);
    }
  };

  const handleOpenAdd = () => {
    setClientToEdit(null);
    setIsModalOpen(true);
  };

  const handleOpenEdit = (client: SerializedClient) => {
    setClientToEdit(client);
    setIsModalOpen(true);
  };

  const handleDelete = async (id: number, name: string) => {
    if (!confirm(`هل أنت متأكد من حذف الشريك "${name}" نهائياً؟`)) {
      return;
    }

    setDeletingId(id);
    try {
      const res = await fetch(`/api/admin/clients/${id}`, {
        method: "DELETE",
      });

      const data = await res.json().catch(() => ({}));
      if (!res.ok) {
        throw new Error(data.error || "فشل حذف العميل من قاعدة البيانات");
      }
      if (data.snapshotWarning) setSnapshotWarning(data.snapshotWarning);
      await fetchFreshData(page, selectedCategoryTab, searchQuery);
    } catch (err: any) {
      alert(err.message || "حدث خطأ أثناء حذف العميل");
    } finally {
      setDeletingId(null);
    }
  };

  // Category CRUD Handlers
  const handleAddCategory = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!newCatAr.trim()) return;
    setAddingCat(true);
    try {
      const res = await fetch("/api/admin/client-categories", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          name_ar: newCatAr.trim(),
          name_en: newCatEn.trim() || newCatAr.trim(),
        }),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || "فشل إضافة القسم");
      if (data.snapshotWarning) setSnapshotWarning(data.snapshotWarning);
      setCategories((prev) => [...prev, data]);
      setNewCatAr("");
      setNewCatEn("");
    } catch (err: any) {
      alert(err.message || "حدث خطأ أثناء إضافة القسم");
    } finally {
      setAddingCat(false);
    }
  };

  const handleSaveEditCategory = async (id: number) => {
    if (!editCatAr.trim()) return;
    setSavingCatId(id);
    try {
      const res = await fetch(`/api/admin/client-categories/${id}`, {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          name_ar: editCatAr.trim(),
          name_en: editCatEn.trim() || editCatAr.trim(),
        }),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || "فشل تعديل القسم");
      if (data.snapshotWarning) setSnapshotWarning(data.snapshotWarning);
      setEditingCatId(null);
      await fetchFreshData(page, selectedCategoryTab, searchQuery);
    } catch (err: any) {
      alert(err.message || "حدث خطأ أثناء تعديل القسم");
    } finally {
      setSavingCatId(null);
    }
  };

  const handleDeleteCategory = async (id: number, name: string) => {
    if (
      !confirm(
        `هل تريد حذف قسم "${name}"؟ (لن يتم حذف العملاء بداخله بل سيتحولون إلى بدون قسم)`
      )
    ) {
      return;
    }
    setDeletingCatId(id);
    try {
      const res = await fetch(`/api/admin/client-categories/${id}`, {
        method: "DELETE",
      });
      const data = await res.json().catch(() => ({}));
      if (!res.ok) throw new Error("فشل حذف القسم");
      if (data.snapshotWarning) setSnapshotWarning(data.snapshotWarning);
      const nextCat = selectedCategoryTab === id ? "ALL" : selectedCategoryTab;
      if (selectedCategoryTab === id) {
        setSelectedCategoryTab("ALL");
      }
      await fetchFreshData(1, nextCat, searchQuery);
    } catch (err: any) {
      alert(err.message || "حدث خطأ أثناء حذف القسم");
    } finally {
      setDeletingCatId(null);
    }
  };

  // Use server-provided counts across ALL pages (so 200+ clients stay paginated)
  const totalAcrossAll =
    categories.reduce((acc, c) => acc + (c._count?.clients ?? 0), 0) +
    uncategorizedCount;
  const getCategoryCount = (catId: number) =>
    categories.find((c) => c.id === catId)?._count?.clients ?? 0;
  const filtered = clients;

  const handleSelectTab = (tab: number | "ALL" | "UNCATEGORIZED") => {
    setSelectedCategoryTab(tab);
    fetchFreshData(1, tab, searchQuery);
  };

  const handleSearchSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    fetchFreshData(1, selectedCategoryTab, searchQuery);
  };

  return (
    <div className="space-y-6">
      {snapshotWarning && (
        <div className="p-4 rounded-2xl bg-amber-50 dark:bg-amber-950/40 border border-amber-300 dark:border-amber-800 text-amber-900 dark:text-amber-200 text-xs font-bold flex items-start justify-between gap-3">
          <div className="flex items-start gap-2">
            <AlertTriangle className="w-4 h-4 text-amber-600 shrink-0 mt-0.5" />
            <span>{snapshotWarning}</span>
          </div>
          <button
            type="button"
            onClick={() => setSnapshotWarning(null)}
            className="text-amber-700 hover:underline shrink-0"
          >
            إغلاق
          </button>
        </div>
      )}
      {/* Top Header */}
      <div className="bg-white dark:bg-[#0F0F12] rounded-3xl p-5 sm:p-6 border border-slate-200/80 dark:border-zinc-800 shadow-sm flex flex-col sm:flex-row items-center justify-between gap-4 transition-colors">
        <div className="flex items-center gap-3">
          <span className="p-2.5 rounded-xl galaxy-badge-aurora">
            <Users className="w-5 h-5" />
          </span>
          <div>
            <h2 className="text-lg font-bold text-[#071A36] dark:text-white">
              العملاء والأقسام ({totalAcrossAll})
            </h2>
            <p className="text-xs text-slate-400">
              أي قسم يحتوي على عميل واحد على الأقل يظهر تلقائياً في الموقع
            </p>
          </div>
        </div>

        <div className="flex items-center gap-2.5 w-full sm:w-auto">
          <button
            type="button"
            onClick={() => setShowCategoryManager(!showCategoryManager)}
            className={`flex-1 sm:flex-none inline-flex items-center justify-center gap-2 px-4 py-2.5 rounded-xl font-bold text-xs border transition-all ${
              showCategoryManager
                ? "bg-[#0A4C95] text-white border-[#0A4C95]"
                : "bg-slate-50 dark:bg-zinc-900 text-slate-700 dark:text-slate-200 border-slate-200 dark:border-zinc-700 hover:border-[#0077C8]"
            }`}
          >
            <FolderKanban className="w-4 h-4" />
            <span>إدارة الأقسام ({categories.length})</span>
          </button>

          <button
            type="button"
            onClick={handleOpenAdd}
            className="flex-1 sm:flex-none inline-flex items-center justify-center gap-2 px-5 py-2.5 rounded-xl font-bold text-xs galaxy-nav-active transition-all hover:opacity-95"
          >
            <Plus className="w-4 h-4" />
            <span>إضافة عميل</span>
          </button>
        </div>
      </div>

      {/* Collapsible Category Manager Panel */}
      {showCategoryManager && (
        <div className="bg-white dark:bg-[#0F0F12] rounded-3xl p-5 sm:p-6 border border-blue-200/80 dark:border-zinc-800 shadow-md space-y-5 animate-in fade-in">
          <div className="flex items-center justify-between border-b border-slate-100 dark:border-zinc-800 pb-3">
            <div className="flex items-center gap-2">
              <FolderPlus className="w-5 h-5 text-[#0077C8]" />
              <div>
                <h3 className="text-sm font-bold text-[#071A36] dark:text-white">
                  إدارة أقسام العملاء (شركات سياحة، عيادات، عقارات، إلخ)
                </h3>
                <p className="text-[11px] text-slate-400">
                  أضف أي عدد من الأقسام؛ القسم يظهر للزوار في الموقع بمجرد إضافة عميل واحد على الأقل بداخله.
                </p>
              </div>
            </div>
            <button
              type="button"
              onClick={() => setShowCategoryManager(false)}
              className="p-1.5 rounded-lg text-slate-400 hover:bg-slate-100 dark:hover:bg-zinc-800"
            >
              <X className="w-4 h-4" />
            </button>
          </div>

          {/* Add Category Form */}
          <form
            onSubmit={handleAddCategory}
            className="grid grid-cols-1 sm:grid-cols-12 gap-3 items-end"
          >
            <div className="sm:col-span-5">
              <label className="block text-[11px] font-bold text-slate-600 dark:text-slate-300 mb-1">
                اسم القسم بالعربي *
              </label>
              <input
                type="text"
                required
                value={newCatAr}
                onChange={(e) => setNewCatAr(e.target.value)}
                placeholder="مثال: شركات السياحة / عيادات ومراكز طبية"
                className="w-full px-3.5 py-2.5 rounded-xl bg-slate-50 dark:bg-black border border-slate-200 dark:border-zinc-800 text-xs font-semibold text-slate-800 dark:text-white focus:outline-none focus:ring-2 focus:ring-[#0077C8]"
              />
            </div>
            <div className="sm:col-span-4">
              <label className="block text-[11px] font-bold text-slate-600 dark:text-slate-300 mb-1">
                الاسم بالإنجليزي (اختياري)
              </label>
              <input
                type="text"
                dir="ltr"
                value={newCatEn}
                onChange={(e) => setNewCatEn(e.target.value)}
                placeholder="e.g. Tourism / Clinics"
                className="w-full px-3.5 py-2.5 rounded-xl bg-slate-50 dark:bg-black border border-slate-200 dark:border-zinc-800 text-xs font-semibold text-slate-800 dark:text-white focus:outline-none focus:ring-2 focus:ring-[#0077C8]"
              />
            </div>
            <div className="sm:col-span-3">
              <button
                type="submit"
                disabled={addingCat || !newCatAr.trim()}
                className="w-full inline-flex items-center justify-center gap-1.5 px-4 py-2.5 rounded-xl font-bold text-xs galaxy-nav-active disabled:opacity-50 transition-all"
              >
                {addingCat ? (
                  <Loader2 className="w-4 h-4 animate-spin" />
                ) : (
                  <Plus className="w-4 h-4" />
                )}
                <span>إضافة قسم</span>
              </button>
            </div>
          </form>

          {/* Existing Categories List */}
          {categories.length === 0 ? (
            <div className="text-center py-6 text-xs text-slate-400 bg-slate-50/60 dark:bg-black/40 rounded-2xl border border-dashed border-slate-200 dark:border-zinc-800">
              لا توجد أقسام مضافة بعد. أضف أول قسم بالأعلى (مثل: شركات سياحة، عيادات...).
            </div>
          ) : (
            <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
              {categories.map((cat) => {
                const count = getCategoryCount(cat.id);
                const isEditing = editingCatId === cat.id;

                return (
                  <div
                    key={cat.id}
                    className="p-3.5 rounded-2xl bg-slate-50 dark:bg-zinc-900/70 border border-slate-200/80 dark:border-zinc-800 flex items-center justify-between gap-3"
                  >
                    {isEditing ? (
                      <div className="flex-1 grid grid-cols-1 sm:grid-cols-2 gap-2">
                        <input
                          type="text"
                          value={editCatAr}
                          onChange={(e) => setEditCatAr(e.target.value)}
                          className="px-2.5 py-1.5 rounded-lg bg-white dark:bg-black border border-slate-300 dark:border-zinc-700 text-xs font-bold"
                          placeholder="الاسم بالعربي"
                        />
                        <input
                          type="text"
                          dir="ltr"
                          value={editCatEn}
                          onChange={(e) => setEditCatEn(e.target.value)}
                          className="px-2.5 py-1.5 rounded-lg bg-white dark:bg-black border border-slate-300 dark:border-zinc-700 text-xs font-bold"
                          placeholder="English Name"
                        />
                      </div>
                    ) : (
                      <div className="min-w-0">
                        <div className="flex items-center gap-2 flex-wrap">
                          <span className="font-bold text-xs text-[#071A36] dark:text-white">
                            {cat.name_ar}
                          </span>
                          {cat.name_en && cat.name_en !== cat.name_ar && (
                            <span className="text-[11px] text-slate-400 font-mono">
                              ({cat.name_en})
                            </span>
                          )}
                        </div>
                        <div className="flex items-center gap-2 mt-1">
                          <span
                            className={`text-[10px] font-bold px-2 py-0.5 rounded-full ${
                              count > 0
                                ? "galaxy-badge-aurora"
                                : "bg-slate-200/70 dark:bg-zinc-800 text-slate-500"
                            }`}
                          >
                            {count > 0
                              ? `${count} عميل • ظاهر بالموقع`
                              : "0 عميل • مخفي حتى إضافة عميل"}
                          </span>
                        </div>
                      </div>
                    )}

                    <div className="flex items-center gap-1.5 shrink-0">
                      {isEditing ? (
                        <>
                          <button
                            type="button"
                            disabled={savingCatId === cat.id}
                            onClick={() => handleSaveEditCategory(cat.id)}
                            className="p-1.5 rounded-lg bg-emerald-600 text-white hover:bg-emerald-700"
                            title="حفظ"
                          >
                            {savingCatId === cat.id ? (
                              <Loader2 className="w-3.5 h-3.5 animate-spin" />
                            ) : (
                              <Check className="w-3.5 h-3.5" />
                            )}
                          </button>
                          <button
                            type="button"
                            onClick={() => setEditingCatId(null)}
                            className="p-1.5 rounded-lg border border-slate-200 dark:border-zinc-700 text-slate-500"
                            title="إلغاء"
                          >
                            <X className="w-3.5 h-3.5" />
                          </button>
                        </>
                      ) : (
                        <>
                          <button
                            type="button"
                            onClick={() => {
                              setEditingCatId(cat.id);
                              setEditCatAr(cat.name_ar);
                              setEditCatEn(cat.name_en);
                            }}
                            className="p-1.5 rounded-lg border border-slate-200 dark:border-zinc-700 text-slate-600 dark:text-slate-300 hover:bg-white dark:hover:bg-zinc-800"
                            title="تعديل القسم"
                          >
                            <Edit className="w-3.5 h-3.5" />
                          </button>
                          <button
                            type="button"
                            disabled={deletingCatId === cat.id}
                            onClick={() =>
                              handleDeleteCategory(cat.id, cat.name_ar)
                            }
                            className="p-1.5 rounded-lg border border-rose-200 dark:border-rose-900/50 bg-rose-50/60 dark:bg-rose-950/30 text-rose-600 dark:text-rose-400 hover:bg-rose-100"
                            title="حذف القسم"
                          >
                            {deletingCatId === cat.id ? (
                              <Loader2 className="w-3.5 h-3.5 animate-spin" />
                            ) : (
                              <Trash2 className="w-3.5 h-3.5" />
                            )}
                          </button>
                        </>
                      )}
                    </div>
                  </div>
                );
              })}
            </div>
          )}
        </div>
      )}

      {/* Category Filter Tabs + Search Bar */}
      <div className="bg-white dark:bg-[#0F0F12] rounded-2xl p-4 border border-slate-200/80 dark:border-zinc-800 shadow-sm space-y-3 transition-colors">
        {/* Category Pills */}
        <div className="flex items-center gap-2 overflow-x-auto pb-1">
          <button
            type="button"
            onClick={() => handleSelectTab("ALL")}
            className={`px-3.5 py-1.5 rounded-xl text-xs font-bold whitespace-nowrap transition-all ${
              selectedCategoryTab === "ALL"
                ? "galaxy-nav-active"
                : "bg-slate-100 dark:bg-zinc-900 text-slate-600 dark:text-slate-300 hover:bg-slate-200/70"
            }`}
          >
            الكل ({totalAcrossAll})
          </button>

          {categories.map((cat) => {
            const count = getCategoryCount(cat.id);
            const active = selectedCategoryTab === cat.id;
            return (
              <button
                key={cat.id}
                type="button"
                onClick={() => handleSelectTab(cat.id)}
                className={`px-3.5 py-1.5 rounded-xl text-xs font-bold whitespace-nowrap transition-all flex items-center gap-1.5 ${
                  active
                    ? "galaxy-nav-active"
                    : "bg-slate-100 dark:bg-zinc-900 text-slate-600 dark:text-slate-300 hover:bg-slate-200/70"
                }`}
              >
                <span>{cat.name_ar}</span>
                <span
                  className={`text-[10px] px-1.5 py-0.2 rounded-full ${
                    active
                      ? "bg-white/25 text-white"
                      : "bg-white dark:bg-black text-slate-500"
                  }`}
                >
                  {count}
                </span>
              </button>
            );
          })}

          {uncategorizedCount > 0 && categories.length > 0 && (
            <button
              type="button"
              onClick={() => handleSelectTab("UNCATEGORIZED")}
              className={`px-3.5 py-1.5 rounded-xl text-xs font-bold whitespace-nowrap transition-all ${
                selectedCategoryTab === "UNCATEGORIZED"
                  ? "galaxy-nav-active"
                  : "bg-slate-100 dark:bg-zinc-900 text-slate-600 dark:text-slate-300 hover:bg-slate-200/70"
              }`}
            >
              بدون قسم ({uncategorizedCount})
            </button>
          )}
        </div>

        {/* Search Input */}
        <form onSubmit={handleSearchSubmit} className="flex flex-wrap items-center justify-between gap-3 pt-1 border-t border-slate-100 dark:border-zinc-800/80">
          <div className="relative flex-1 min-w-[200px] sm:max-w-md flex gap-2">
            <div className="relative flex-1">
              <Search className="absolute start-3.5 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-400" />
              <input
                type="text"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                placeholder="ابحث باسم العميل أو القسم..."
                className="w-full ps-10 pe-4 py-2 rounded-xl bg-slate-50 dark:bg-[#000000] border border-slate-200 dark:border-zinc-800 text-xs text-slate-800 dark:text-slate-200 placeholder-slate-400 focus:outline-none focus:ring-2 focus:ring-[#0077C8]"
              />
            </div>
            <button
              type="submit"
              disabled={loadingPage}
              className="px-3.5 py-2 rounded-xl bg-slate-100 dark:bg-zinc-900 border border-slate-200 dark:border-zinc-800 text-xs font-bold text-slate-700 dark:text-slate-200 hover:bg-slate-200/70"
            >
              بحث
            </button>
          </div>
          <div className="text-xs font-bold text-slate-400 shrink-0" dir="ltr">
            {loadingPage ? "..." : `${filtered.length} / ${total}`}
          </div>
        </form>
      </div>

      {/* Grid of Clients */}
      {filtered.length === 0 ? (
        <div className="py-16 text-center text-slate-400 text-xs bg-white dark:bg-[#0F0F12] rounded-3xl border border-slate-200 dark:border-zinc-800 space-y-3">
          <p>لا يوجد عملاء في هذا القسم حالياً.</p>
          <button
            type="button"
            onClick={handleOpenAdd}
            className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl text-xs font-bold galaxy-nav-active"
          >
            <Plus className="w-3.5 h-3.5" />
            <span>إضافة عميل هنا</span>
          </button>
        </div>
      ) : (
        <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-4 gap-5">
          {filtered.map((client) => {
            const catLabel =
              client.category?.name_ar ||
              categories.find((c) => c.id === client.categoryId)?.name_ar ||
              null;

            return (
              <div
                key={client.id}
                className="group bg-white dark:bg-[#0F0F12] rounded-3xl p-5 border border-slate-200/80 dark:border-zinc-800 shadow-sm hover:border-[#0077C8]/40 hover:shadow-lg transition-all flex flex-col justify-between"
              >
                <div>
                  {/* Photo / Logo Area */}
                  <div className="w-full h-32 rounded-2xl bg-slate-50 dark:bg-[#000000] border border-slate-200/70 dark:border-zinc-800 relative overflow-hidden flex items-center justify-center p-3 mb-3 group-hover:scale-[1.02] transition-transform">
                    <Image
                      src={client.logoUrl}
                      alt={client.name_ar || "Client Logo"}
                      fill
                      unoptimized={isBlobUrl(client.logoUrl) || client.logoUrl.startsWith("data:")}
                      className="object-contain p-2"
                    />
                    {client.isFeatured && (
                      <span className="absolute top-2 start-2 px-2.5 py-0.5 rounded-full galaxy-badge-nova text-[10px] font-bold">
                        مميز
                      </span>
                    )}
                  </div>

                  {/* Category Badge */}
                  <div className="flex justify-center mb-1.5">
                    {catLabel ? (
                      <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full galaxy-badge-nebula text-[10px] font-bold">
                        <Tag className="w-2.5 h-2.5" />
                        <span>{catLabel}</span>
                      </span>
                    ) : (
                      <span className="inline-flex items-center px-2 py-0.5 rounded-full bg-slate-100 dark:bg-zinc-800 text-slate-400 text-[10px]">
                        بدون قسم
                      </span>
                    )}
                  </div>

                  {/* Client Name */}
                  <h3 className="font-bold text-sm text-[#071A36] dark:text-white line-clamp-1 mb-0.5 text-center">
                    {client.name_ar !== "عميل نيو فيجنز"
                      ? client.name_ar
                      : "شريك نجاح"}
                  </h3>
                  {client.name_en &&
                    client.name_en !== "New Visions Partner" &&
                    client.name_en !== client.name_ar && (
                      <p className="text-[11px] text-slate-400 line-clamp-1 text-center font-mono">
                        {client.name_en}
                      </p>
                    )}
                </div>

                {/* Actions Footer */}
                <div className="pt-3 border-t border-slate-100 dark:border-slate-800/80 mt-3 flex items-center justify-between">
                  <span className="text-[10px] text-slate-400 font-mono">
                    #{client.id}
                  </span>

                  <div className="flex items-center gap-1.5">
                    <button
                      onClick={() => handleOpenEdit(client)}
                      className="p-1.5 rounded-lg border border-slate-200 dark:border-slate-700 hover:bg-slate-50 dark:hover:bg-slate-800 text-slate-600 dark:text-slate-300 hover:text-[#0A4C95] dark:hover:text-[#18B7E0] transition-colors"
                      title="تعديل العميل أو القسم"
                    >
                      <Edit className="w-3.5 h-3.5" />
                    </button>
                    <button
                      disabled={deletingId === client.id}
                      onClick={() => handleDelete(client.id, client.name_ar)}
                      className="p-1.5 rounded-lg border border-rose-200 dark:border-rose-900/50 bg-rose-50/50 dark:bg-rose-950/30 hover:bg-rose-100 text-rose-600 dark:text-rose-400 transition-colors disabled:opacity-50"
                      title="حذف العميل"
                    >
                      {deletingId === client.id ? (
                        <Loader2 className="w-3.5 h-3.5 animate-spin" />
                      ) : (
                        <Trash2 className="w-3.5 h-3.5" />
                      )}
                    </button>
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      )}

      {/* Pagination Controls */}
      {totalPages > 1 && (
        <div className="flex items-center justify-center gap-3 pt-2">
          <button
            type="button"
            disabled={page <= 1 || loadingPage}
            onClick={() => fetchFreshData(page - 1, selectedCategoryTab, searchQuery)}
            className="inline-flex items-center gap-1 px-4 py-2 rounded-xl bg-white dark:bg-[#0F0F12] border border-slate-200 dark:border-zinc-800 text-xs font-bold text-slate-700 dark:text-slate-200 disabled:opacity-40 hover:border-[#0077C8]"
          >
            <ChevronRight className="w-4 h-4" />
            <span>السابق</span>
          </button>
          <span
            dir="ltr"
            className="px-3.5 py-2 rounded-xl bg-slate-100 dark:bg-zinc-900 text-xs font-mono font-bold text-slate-700 dark:text-slate-200"
          >
            {page} / {totalPages}
          </span>
          <button
            type="button"
            disabled={page >= totalPages || loadingPage}
            onClick={() => fetchFreshData(page + 1, selectedCategoryTab, searchQuery)}
            className="inline-flex items-center gap-1 px-4 py-2 rounded-xl bg-white dark:bg-[#0F0F12] border border-slate-200 dark:border-zinc-800 text-xs font-bold text-slate-700 dark:text-slate-200 disabled:opacity-40 hover:border-[#0077C8]"
          >
            <span>التالي</span>
            <ChevronLeft className="w-4 h-4" />
          </button>
        </div>
      )}

      {/* Client Add / Edit Modal */}
      <ClientModal
        isOpen={isModalOpen}
        onClose={() => setIsModalOpen(false)}
        onSuccess={(warning) => {
          if (warning) setSnapshotWarning(warning);
          fetchFreshData(page, selectedCategoryTab, searchQuery);
        }}
        clientToEdit={clientToEdit}
        categories={categories}
        onCategoryCreated={(newCat) =>
          setCategories((prev) => [...prev, newCat])
        }
        defaultCategoryId={
          typeof selectedCategoryTab === "number" ? selectedCategoryTab : null
        }
      />
    </div>
  );
}
