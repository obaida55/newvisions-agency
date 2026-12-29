"use client";

import React, { useState, useRef } from "react";
import Image from "next/image";
import {
  CheckCircle2,
  FolderPlus,
  Image as ImageIcon,
  Loader2,
  Plus,
  Tag,
  Upload,
  X,
} from "lucide-react";

export interface ClientCategoryOption {
  id: number;
  name_ar: string;
  name_en: string;
  displayOrder: number;
  _count?: { clients: number };
}

import { isBlobUrl } from "@/lib/security";

interface ClientModalProps {
  isOpen: boolean;
  onClose: () => void;
  onSuccess: (snapshotWarning?: string) => void;
  clientToEdit?: any;
  categories: ClientCategoryOption[];
  onCategoryCreated: (cat: ClientCategoryOption) => void;
  defaultCategoryId?: number | null;
}

export default function ClientModal({
  isOpen,
  onClose,
  onSuccess,
  clientToEdit,
  categories,
  onCategoryCreated,
  defaultCategoryId = null,
}: ClientModalProps) {
  const isEdit = Boolean(clientToEdit);
  const fileInputRef = useRef<HTMLInputElement>(null);

  const [logoUrl, setLogoUrl] = useState(clientToEdit?.logoUrl || "");
  const [clientName, setClientName] = useState(clientToEdit?.name_ar || "");
  const [clientNameEn, setClientNameEn] = useState(clientToEdit?.name_en || "");
  const [categoryId, setCategoryId] = useState<string>(
    clientToEdit?.categoryId ? String(clientToEdit.categoryId) : ""
  );
  const [isFeatured, setIsFeatured] = useState<boolean>(
    clientToEdit?.isFeatured ?? true
  );

  // Quick inline category creator
  const [showNewCatBox, setShowNewCatBox] = useState(false);
  const [newCatAr, setNewCatAr] = useState("");
  const [newCatEn, setNewCatEn] = useState("");
  const [creatingCat, setCreatingCat] = useState(false);

  const [isUploading, setIsUploading] = useState(false);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [errorMessage, setErrorMessage] = useState("");
  const [isDragging, setIsDragging] = useState(false);

  React.useEffect(() => {
    if (clientToEdit) {
      setLogoUrl(clientToEdit.logoUrl || "");
      setClientName(
        clientToEdit.name_ar && clientToEdit.name_ar !== "عميل نيو فيجنز"
          ? clientToEdit.name_ar
          : ""
      );
      setClientNameEn(
        clientToEdit.name_en && clientToEdit.name_en !== "New Visions Partner"
          ? clientToEdit.name_en
          : ""
      );
      setCategoryId(
        clientToEdit.categoryId ? String(clientToEdit.categoryId) : ""
      );
      setIsFeatured(clientToEdit.isFeatured ?? true);
    } else {
      setLogoUrl("");
      setClientName("");
      setClientNameEn("");
      setCategoryId(defaultCategoryId ? String(defaultCategoryId) : "");
      setIsFeatured(true);
    }
    setShowNewCatBox(false);
    setNewCatAr("");
    setNewCatEn("");
    setErrorMessage("");
  }, [clientToEdit, isOpen, defaultCategoryId]);

  if (!isOpen) return null;

  const handleQuickCreateCategory = async () => {
    if (!newCatAr.trim()) {
      setErrorMessage("يرجى كتابة اسم القسم الجديد بالعربي");
      return;
    }

    setCreatingCat(true);
    setErrorMessage("");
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
      if (!res.ok) throw new Error(data.error || "تعذر إنشاء القسم");

      onCategoryCreated(data);
      setCategoryId(String(data.id));
      setNewCatAr("");
      setNewCatEn("");
      setShowNewCatBox(false);
    } catch (err: any) {
      setErrorMessage(err.message || "حدث خطأ أثناء إنشاء القسم");
    } finally {
      setCreatingCat(false);
    }
  };

  const handleFileUpload = async (file: File) => {
    if (!file) return;

    setIsUploading(true);
    setErrorMessage("");

    try {
      const uploadData = new FormData();
      uploadData.append("file", file);
      uploadData.append("kind", "client");

      const res = await fetch("/api/admin/upload", {
        method: "POST",
        body: uploadData,
      });

      const data = await res.json();
      if (!res.ok) throw new Error(data.error || "فشل رفع الصورة");

      setLogoUrl(data.url);
      if (!clientName.trim()) {
        const cleanName = file.name
          .replace(/\.[^/.]+$/, "")
          .replace(/[-_]/g, " ")
          .trim();
        if (cleanName && cleanName.length > 2) {
          setClientName(cleanName);
        }
      }
    } catch (err: any) {
      setErrorMessage(err.message || "حدث خطأ أثناء رفع الصورة");
    } finally {
      setIsUploading(false);
    }
  };

  const handleDragOver = (e: React.DragEvent) => {
    e.preventDefault();
    setIsDragging(true);
  };

  const handleDragLeave = (e: React.DragEvent) => {
    e.preventDefault();
    setIsDragging(false);
  };

  const handleDrop = (e: React.DragEvent) => {
    e.preventDefault();
    setIsDragging(false);
    const file = e.dataTransfer.files?.[0];
    if (file) {
      handleFileUpload(file);
    }
  };

  const handleSave = async (andAddAnother: boolean = false) => {
    if (!logoUrl.trim()) {
      setErrorMessage("برجاء اختيار أو رفع صورة العميل أولاً");
      return;
    }

    setIsSubmitting(true);
    setErrorMessage("");

    try {
      const finalNameAr = clientName.trim() || "عميل نيو فيجنز";
      const finalNameEn =
        clientNameEn.trim() || clientName.trim() || "New Visions Partner";

      const selectedCat = categories.find((c) => String(c.id) === categoryId);

      const payload = {
        name_ar: finalNameAr,
        name_en: finalNameEn,
        logoUrl: logoUrl.trim(),
        categoryId: categoryId ? parseInt(categoryId, 10) : null,
        industry_ar: selectedCat ? selectedCat.name_ar : "شريك نجاح",
        industry_en: selectedCat ? selectedCat.name_en : "Success Partner",
        rating: clientToEdit?.rating || 5,
        testimonial_ar: clientToEdit?.testimonial_ar || null,
        testimonial_en: clientToEdit?.testimonial_en || null,
        clientRole_ar: clientToEdit?.clientRole_ar || null,
        clientRole_en: clientToEdit?.clientRole_en || null,
        isFeatured,
      };

      const url = isEdit
        ? `/api/admin/clients/${clientToEdit.id}`
        : "/api/admin/clients";
      const method = isEdit ? "PUT" : "POST";

      const res = await fetch(url, {
        method,
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(payload),
      });

      const data = await res.json();
      if (!res.ok) throw new Error(data.error || "فشل حفظ بيانات العميل");

      onSuccess(data.snapshotWarning);

      if (andAddAnother && !isEdit) {
        setLogoUrl("");
        setClientName("");
        setClientNameEn("");
        // Keep selected category so adding multiple clients in same category is super fast!
        if (fileInputRef.current) {
          fileInputRef.current.value = "";
        }
      } else {
        onClose();
      }
    } catch (err: any) {
      setErrorMessage(err.message || "حدث خطأ أثناء حفظ العميل");
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/75 backdrop-blur-sm animate-in fade-in overflow-y-auto">
      <div className="bg-white dark:bg-[#0F0F12] rounded-3xl w-full max-w-lg border border-slate-200/90 dark:border-zinc-800 shadow-2xl overflow-hidden flex flex-col my-6">
        {/* Header */}
        <div className="p-5 sm:p-6 border-b border-slate-100 dark:border-zinc-800 flex items-center justify-between">
          <div className="flex items-center gap-2.5">
            <span className="w-9 h-9 rounded-xl bg-gradient-to-tr from-[#0A4C95] to-[#18B7E0] text-white flex items-center justify-center shadow-md">
              <ImageIcon className="w-5 h-5" />
            </span>
            <div>
              <h3 className="text-base font-bold text-[#071A36] dark:text-white">
                {isEdit ? "تعديل بيانات وصورة العميل" : "إضافة عميل جديد"}
              </h3>
              <p className="text-[11px] text-slate-400">
                اختر القسم وارفع الشعار ليظهر مباشرة في الموقع تحت القسم المختار
              </p>
            </div>
          </div>
          <button
            onClick={onClose}
            className="p-1.5 rounded-xl text-slate-400 hover:text-slate-600 dark:hover:text-white hover:bg-slate-100 dark:hover:bg-zinc-800 transition-colors"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Form Body */}
        <div className="p-5 sm:p-6 space-y-4 max-h-[75vh] overflow-y-auto">
          {errorMessage && (
            <div className="p-3 rounded-xl bg-rose-50 dark:bg-rose-950/40 border border-rose-200 dark:border-rose-900/50 text-rose-700 dark:text-rose-300 text-xs font-bold">
              {errorMessage}
            </div>
          )}

          {/* 1. Category Selector + Quick Inline Add */}
          <div className="space-y-2">
            <div className="flex items-center justify-between">
              <label className="text-xs font-bold text-slate-800 dark:text-slate-200 flex items-center gap-1.5">
                <Tag className="w-3.5 h-3.5 text-[#0077C8]" />
                <span>قسم العميل (Category)</span>
              </label>
              <button
                type="button"
                onClick={() => setShowNewCatBox(!showNewCatBox)}
                className="inline-flex items-center gap-1 text-xs font-bold text-[#0077C8] hover:text-[#0A4C95] transition-colors"
              >
                <FolderPlus className="w-3.5 h-3.5" />
                <span>{showNewCatBox ? "إغلاق" : "+ إضافة قسم جديد"}</span>
              </button>
            </div>

            {showNewCatBox && (
              <div className="p-3.5 rounded-2xl bg-blue-50/70 dark:bg-zinc-900 border border-blue-200/80 dark:border-zinc-700 space-y-2.5">
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                  <input
                    type="text"
                    value={newCatAr}
                    onChange={(e) => setNewCatAr(e.target.value)}
                    placeholder="اسم القسم بالعربي (مثال: شركات سياحة) *"
                    className="w-full px-3 py-2 rounded-xl bg-white dark:bg-black border border-slate-200 dark:border-zinc-800 text-xs font-semibold text-slate-800 dark:text-white focus:outline-none focus:ring-2 focus:ring-[#0077C8]"
                  />
                  <input
                    type="text"
                    value={newCatEn}
                    onChange={(e) => setNewCatEn(e.target.value)}
                    placeholder="English Name (e.g. Tourism) اختياري"
                    dir="ltr"
                    className="w-full px-3 py-2 rounded-xl bg-white dark:bg-black border border-slate-200 dark:border-zinc-800 text-xs font-semibold text-slate-800 dark:text-white focus:outline-none focus:ring-2 focus:ring-[#0077C8]"
                  />
                </div>
                <div className="flex justify-end">
                  <button
                    type="button"
                    disabled={creatingCat || !newCatAr.trim()}
                    onClick={handleQuickCreateCategory}
                    className="inline-flex items-center gap-1.5 px-4 py-1.5 rounded-xl bg-[#0A4C95] hover:bg-[#0077C8] text-white text-xs font-bold disabled:opacity-50 transition-all"
                  >
                    {creatingCat ? (
                      <Loader2 className="w-3.5 h-3.5 animate-spin" />
                    ) : (
                      <Plus className="w-3.5 h-3.5" />
                    )}
                    <span>إنشاء القسم واختياره</span>
                  </button>
                </div>
              </div>
            )}

            <select
              value={categoryId}
              onChange={(e) => setCategoryId(e.target.value)}
              className="w-full px-3.5 py-2.5 rounded-xl bg-slate-50 dark:bg-[#000000] border border-slate-200 dark:border-zinc-800 text-xs font-bold text-slate-800 dark:text-white focus:outline-none focus:ring-2 focus:ring-[#0077C8]"
            >
              <option value="">— عام / بدون قسم مخصص —</option>
              {categories.map((cat) => (
                <option key={cat.id} value={cat.id}>
                  {cat.name_ar}
                  {cat.name_en && cat.name_en !== cat.name_ar
                    ? ` (${cat.name_en})`
                    : ""}
                </option>
              ))}
            </select>
          </div>

          {/* 2. Main Photo Upload Area */}
          <div>
            <label className="block text-xs font-bold text-slate-800 dark:text-slate-200 mb-2">
              صورة أو لوجو العميل *
            </label>

            {logoUrl ? (
              <div className="relative rounded-2xl border-2 border-emerald-500/40 bg-emerald-50/20 dark:bg-emerald-950/20 p-4 flex flex-col items-center justify-center gap-3">
                <div className="relative w-40 h-24 bg-white dark:bg-[#000000] rounded-xl border border-slate-200 dark:border-zinc-800 p-2 overflow-hidden shadow-xs">
                  <Image
                    src={logoUrl}
                    alt="Client Logo"
                    fill
                    unoptimized={isBlobUrl(logoUrl) || logoUrl.startsWith("data:")}
                    className="object-contain p-1"
                  />
                </div>

                <div className="flex items-center gap-2">
                  <span className="inline-flex items-center gap-1 text-[11px] font-bold text-emerald-600 dark:text-emerald-400">
                    <CheckCircle2 className="w-3.5 h-3.5" />
                    <span>تم تحديد الصورة بنجاح</span>
                  </span>
                  <span className="text-slate-300 dark:text-zinc-700">•</span>
                  <button
                    type="button"
                    onClick={() => fileInputRef.current?.click()}
                    className="text-xs font-bold text-[#0077C8] hover:underline"
                  >
                    تغيير الصورة
                  </button>
                  <span className="text-slate-300 dark:text-zinc-700">•</span>
                  <button
                    type="button"
                    onClick={() => setLogoUrl("")}
                    className="text-xs font-bold text-rose-500 hover:underline"
                  >
                    إزالة
                  </button>
                </div>
              </div>
            ) : (
              <div
                onDragOver={handleDragOver}
                onDragLeave={handleDragLeave}
                onDrop={handleDrop}
                onClick={() => fileInputRef.current?.click()}
                className={`cursor-pointer rounded-2xl border-2 border-dashed p-7 text-center transition-all ${
                  isDragging
                    ? "border-[#0077C8] bg-blue-50/50 dark:bg-zinc-900/60 scale-[1.01]"
                    : "border-slate-300 dark:border-zinc-800 hover:border-[#0077C8] hover:bg-slate-50 dark:hover:bg-zinc-900/40"
                }`}
              >
                {isUploading ? (
                  <div className="flex flex-col items-center gap-2">
                    <Loader2 className="w-8 h-8 text-[#0077C8] animate-spin" />
                    <span className="text-xs font-bold text-slate-600 dark:text-slate-300">
                      جاري رفع الصورة إلى السيرفر...
                    </span>
                  </div>
                ) : (
                  <div className="flex flex-col items-center gap-2">
                    <div className="w-12 h-12 rounded-2xl bg-blue-50 dark:bg-zinc-800 text-[#0077C8] flex items-center justify-center shadow-xs">
                      <Upload className="w-6 h-6" />
                    </div>
                    <div>
                      <span className="text-sm font-bold text-slate-800 dark:text-white block">
                        اضغط لرفع صورة العميل أو اسحبها هنا
                      </span>
                      <span className="text-[11px] text-slate-400 block mt-0.5">
                        يدعم صيغ PNG و WEBP و JPG و GIF حتى 10 ميجابايت (يُحفظ كـ WebP بحد أقصى 400px على Blob)
                      </span>
                    </div>
                  </div>
                )}
              </div>
            )}

            <input
              ref={fileInputRef}
              type="file"
              accept="image/jpeg,image/png,image/webp,image/gif"
              onChange={(e) => {
                const file = e.target.files?.[0];
                if (file) handleFileUpload(file);
              }}
              className="hidden"
            />
          </div>

          {/* Direct URL input */}
          <div>
            <label className="block text-[11px] font-medium text-slate-500 dark:text-slate-400 mb-1">
              أو الصق رابط الصورة مباشرة (URL):
            </label>
            <input
              type="text"
              value={logoUrl}
              onChange={(e) => setLogoUrl(e.target.value)}
              placeholder="https://..."
              className="w-full px-3 py-2 rounded-xl bg-slate-50 dark:bg-[#000000] border border-slate-200 dark:border-zinc-800 text-xs font-mono ltr text-left focus:outline-none focus:ring-2 focus:ring-[#0077C8]"
            />
          </div>

          {/* 3. Optional Client Name (AR & EN) */}
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <div>
              <label className="block text-xs font-bold text-slate-800 dark:text-slate-200 mb-1 flex items-center justify-between">
                <span>اسم العميل (عربي)</span>
                <span className="text-[10px] text-slate-400 font-normal">اختياري</span>
              </label>
              <input
                type="text"
                value={clientName}
                onChange={(e) => setClientName(e.target.value)}
                placeholder="مثال: شركة النور للسياحة"
                className="w-full px-3.5 py-2 rounded-xl bg-slate-50 dark:bg-[#000000] border border-slate-200 dark:border-zinc-800 text-xs font-semibold text-slate-800 dark:text-white placeholder-slate-400 focus:outline-none focus:ring-2 focus:ring-[#0077C8]"
              />
            </div>
            <div>
              <label className="block text-xs font-bold text-slate-800 dark:text-slate-200 mb-1 flex items-center justify-between">
                <span>Client Name (EN)</span>
                <span className="text-[10px] text-slate-400 font-normal">اختياري</span>
              </label>
              <input
                type="text"
                dir="ltr"
                value={clientNameEn}
                onChange={(e) => setClientNameEn(e.target.value)}
                placeholder="e.g. Al Noor Travel"
                className="w-full px-3.5 py-2 rounded-xl bg-slate-50 dark:bg-[#000000] border border-slate-200 dark:border-zinc-800 text-xs font-semibold text-slate-800 dark:text-white placeholder-slate-400 focus:outline-none focus:ring-2 focus:ring-[#0077C8]"
              />
            </div>
          </div>

          {/* 4. Featured Toggle */}
          <label className="flex items-center gap-2.5 p-3 rounded-xl bg-slate-50 dark:bg-[#000000] border border-slate-200/80 dark:border-zinc-800 cursor-pointer select-none">
            <input
              type="checkbox"
              checked={isFeatured}
              onChange={(e) => setIsFeatured(e.target.checked)}
              className="w-4 h-4 rounded text-[#0077C8] focus:ring-0"
            />
            <div className="flex-1">
              <span className="text-xs font-bold text-slate-800 dark:text-slate-200 block">
                تثبيت وعرض في شريط شركاء النجاح بالصفحة الرئيسية
              </span>
            </div>
          </label>
        </div>

        {/* Footer Actions */}
        <div className="p-5 border-t border-slate-100 dark:border-zinc-800 flex items-center justify-between bg-slate-50/50 dark:bg-[#070709]">
          <button
            type="button"
            onClick={onClose}
            className="px-4 py-2 rounded-xl border border-slate-200 dark:border-zinc-800 text-xs font-bold text-slate-600 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-zinc-800 transition-colors"
          >
            إلغاء
          </button>

          <div className="flex items-center gap-2">
            {!isEdit && (
              <button
                type="button"
                disabled={isSubmitting || isUploading || !logoUrl.trim()}
                onClick={() => handleSave(true)}
                className="px-4 py-2 rounded-xl text-xs font-bold text-[#0A4C95] dark:text-[#18B7E0] hover:bg-blue-50 dark:hover:bg-zinc-800 transition-all border border-blue-200 dark:border-zinc-800 disabled:opacity-40"
              >
                حفظ وإضافة آخر
              </button>
            )}

            <button
              type="button"
              disabled={isSubmitting || isUploading || !logoUrl.trim()}
              onClick={() => handleSave(false)}
              className="px-5 py-2.5 rounded-xl font-bold text-xs text-white bg-gradient-to-r from-[#0A4C95] via-[#0077C8] to-[#18B7E0] hover:opacity-95 shadow-md shadow-[#0077C8]/20 flex items-center gap-1.5 transition-all active:scale-95 disabled:opacity-50"
            >
              {isSubmitting ? (
                <Loader2 className="w-3.5 h-3.5 animate-spin" />
              ) : (
                <Plus className="w-3.5 h-3.5" />
              )}
              <span>{isEdit ? "حفظ التعديلات" : "حفظ العميل"}</span>
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
