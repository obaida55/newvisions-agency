"use client";

import React, { useState } from "react";
import Image from "next/image";
import { Layers, Users } from "lucide-react";
import { isBlobUrl } from "@/lib/security";

export interface PublicClientItem {
  id: number;
  name_ar: string;
  name_en: string;
  logoUrl: string;
  industry_ar: string;
  industry_en: string;
  categoryId: number | null;
}

export interface PublicCategoryGroup {
  id: number;
  name_ar: string;
  name_en: string;
  clients: PublicClientItem[];
}

interface PublicClientsShowcaseProps {
  isAr: boolean;
  activeCategories: PublicCategoryGroup[];
  uncategorizedClients: PublicClientItem[];
}

export default function PublicClientsShowcase({
  isAr,
  activeCategories,
  uncategorizedClients,
}: PublicClientsShowcaseProps) {
  const [selectedCat, setSelectedCat] = useState<number | "ALL" | "OTHER">(
    "ALL"
  );

  const hasCategories = activeCategories.length > 0;
  const totalClients =
    activeCategories.reduce((acc, c) => acc + c.clients.length, 0) +
    uncategorizedClients.length;

  if (totalClients === 0) {
    return null;
  }

  const renderClientCard = (client: PublicClientItem) => {
    const name = isAr ? client.name_ar : client.name_en;
    const industry = isAr ? client.industry_ar : client.industry_en;

    return (
      <div
        key={client.id}
        className="group bg-white rounded-3xl p-5 sm:p-6 border border-slate-200/90 hover:border-[#0077C8]/40 shadow-sm hover:shadow-xl transition-all duration-300 flex flex-col items-center justify-center text-center hover:-translate-y-1.5"
      >
        <div className="relative w-full h-28 sm:h-32 flex items-center justify-center p-3 bg-slate-50/70 rounded-2xl border border-slate-100 group-hover:bg-white group-hover:border-blue-100 transition-all overflow-hidden">
          {client.logoUrl ? (
            <div className="relative w-full h-full">
              <Image
                src={client.logoUrl}
                alt={name}
                fill
                unoptimized={isBlobUrl(client.logoUrl) || client.logoUrl.startsWith("data:")}
                sizes="(max-width: 768px) 50vw, 25vw"
                className="object-contain p-2 filter group-hover:scale-105 transition-transform duration-300"
              />
            </div>
          ) : (
            <div className="w-16 h-16 rounded-2xl bg-gradient-to-tr from-[#0A4C95] to-[#18B7E0] flex items-center justify-center text-white font-bold text-2xl shadow-md">
              {name.substring(0, 2).toUpperCase()}
            </div>
          )}
        </div>

        {name &&
          name !== "عميل نيو فيجنز" &&
          name !== "New Visions Partner" && (
            <div className="w-full mt-3">
              <h3 className="text-sm font-bold text-slate-800 group-hover:text-[#0A4C95] transition-colors line-clamp-1">
                {name}
              </h3>
              {!hasCategories &&
                industry &&
                industry !== "عميل مميز" &&
                industry !== "Featured Client" &&
                industry !== "شريك نجاح" &&
                industry !== "Success Partner" && (
                  <span className="text-[10px] font-medium text-slate-500 bg-slate-100 px-2 py-0.5 rounded-full inline-block mt-1">
                    {industry}
                  </span>
                )}
            </div>
          )}
      </div>
    );
  };

  // Fallback if no dynamic categories have clients yet: show clean unified grid
  if (!hasCategories) {
    return (
      <div className="mb-24">
        <div className="text-center mb-10">
          <h2 className="text-2xl font-bold text-[#071A36]">
            {isAr
              ? "نخبة العلامات التجارية الشريكة"
              : "Our Featured Client Network"}
          </h2>
        </div>
        <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-4 gap-6 sm:gap-8">
          {uncategorizedClients.map(renderClientCard)}
        </div>
      </div>
    );
  }

  const visibleCategories =
    selectedCat === "ALL"
      ? activeCategories
      : selectedCat === "OTHER"
      ? []
      : activeCategories.filter((c) => c.id === selectedCat);

  const showUncategorized =
    uncategorizedClients.length > 0 &&
    (selectedCat === "ALL" || selectedCat === "OTHER");

  return (
    <div className="mb-24 space-y-12">
      {/* Interactive Category Filter Bar */}
      <div className="flex flex-wrap items-center justify-center gap-2.5">
        <button
          type="button"
          onClick={() => setSelectedCat("ALL")}
          className={`inline-flex items-center gap-2 px-5 py-2.5 rounded-full text-xs sm:text-sm font-bold transition-all duration-200 ${
            selectedCat === "ALL"
              ? "bg-gradient-to-r from-[#0A4C95] via-[#0077C8] to-[#18B7E0] text-white shadow-md shadow-[#0077C8]/25"
              : "bg-white text-slate-700 border border-slate-200/90 hover:border-[#0077C8]/50 hover:text-[#0A4C95] shadow-xs"
          }`}
        >
          <Layers className="w-4 h-4" />
          <span>{isAr ? "جميع القطاعات" : "All Sectors"}</span>
          <span
            className={`text-[11px] px-2 py-0.5 rounded-full ${
              selectedCat === "ALL"
                ? "bg-white/20 text-white"
                : "bg-slate-100 text-slate-500"
            }`}
          >
            {totalClients}
          </span>
        </button>

        {activeCategories.map((cat) => {
          const isActive = selectedCat === cat.id;
          const catTitle = isAr ? cat.name_ar : cat.name_en;
          return (
            <button
              key={cat.id}
              type="button"
              onClick={() => setSelectedCat(cat.id)}
              className={`inline-flex items-center gap-2 px-5 py-2.5 rounded-full text-xs sm:text-sm font-bold transition-all duration-200 ${
                isActive
                  ? "bg-gradient-to-r from-[#0A4C95] via-[#0077C8] to-[#18B7E0] text-white shadow-md shadow-[#0077C8]/25"
                  : "bg-white text-slate-700 border border-slate-200/90 hover:border-[#0077C8]/50 hover:text-[#0A4C95] shadow-xs"
              }`}
            >
              <span>{catTitle}</span>
              <span
                className={`text-[11px] px-2 py-0.5 rounded-full ${
                  isActive
                    ? "bg-white/20 text-white"
                    : "bg-slate-100 text-slate-500"
                }`}
              >
                {cat.clients.length}
              </span>
            </button>
          );
        })}

        {uncategorizedClients.length > 0 && (
          <button
            type="button"
            onClick={() => setSelectedCat("OTHER")}
            className={`inline-flex items-center gap-2 px-5 py-2.5 rounded-full text-xs sm:text-sm font-bold transition-all duration-200 ${
              selectedCat === "OTHER"
                ? "bg-gradient-to-r from-[#0A4C95] via-[#0077C8] to-[#18B7E0] text-white shadow-md shadow-[#0077C8]/25"
                : "bg-white text-slate-700 border border-slate-200/90 hover:border-[#0077C8]/50 hover:text-[#0A4C95] shadow-xs"
            }`}
          >
            <span>{isAr ? "شركاء آخرون" : "Other Partners"}</span>
            <span
              className={`text-[11px] px-2 py-0.5 rounded-full ${
                selectedCat === "OTHER"
                  ? "bg-white/20 text-white"
                  : "bg-slate-100 text-slate-500"
              }`}
            >
              {uncategorizedClients.length}
            </span>
          </button>
        )}
      </div>

      {/* Category Sections */}
      <div className="space-y-16">
        {visibleCategories.map((cat) => {
          const catTitle = isAr ? cat.name_ar : cat.name_en;
          return (
            <section key={cat.id} className="space-y-6">
              {/* Section Heading */}
              <div className="flex items-center justify-between gap-4 pb-4 border-b border-slate-200/80">
                <div className="flex items-center gap-3">
                  <span className="w-10 h-10 rounded-2xl bg-gradient-to-tr from-[#0A4C95] to-[#18B7E0] text-white flex items-center justify-center shadow-sm shrink-0">
                    <Users className="w-5 h-5" />
                  </span>
                  <div>
                    <h2 className="text-xl sm:text-2xl font-bold text-[#071A36]">
                      {catTitle}
                    </h2>
                  </div>
                </div>
                <span className="px-3.5 py-1 rounded-full bg-blue-50 border border-blue-200/70 text-xs font-bold text-[#0A4C95]">
                  {cat.clients.length} {isAr ? "عميل" : "Clients"}
                </span>
              </div>

              {/* Clients Grid in this Category */}
              <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-4 gap-6 sm:gap-8">
                {cat.clients.map(renderClientCard)}
              </div>
            </section>
          );
        })}

        {showUncategorized && (
          <section className="space-y-6">
            <div className="flex items-center justify-between gap-4 pb-4 border-b border-slate-200/80">
              <div className="flex items-center gap-3">
                <span className="w-10 h-10 rounded-2xl bg-slate-200/80 text-slate-700 flex items-center justify-center shrink-0">
                  <Users className="w-5 h-5" />
                </span>
                <h2 className="text-xl sm:text-2xl font-bold text-[#071A36]">
                  {isAr ? "شركاء نجاح آخرون" : "More Success Partners"}
                </h2>
              </div>
              <span className="px-3.5 py-1 rounded-full bg-slate-100 border border-slate-200 text-xs font-bold text-slate-600">
                {uncategorizedClients.length} {isAr ? "عميل" : "Clients"}
              </span>
            </div>

            <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-4 gap-6 sm:gap-8">
              {uncategorizedClients.map(renderClientCard)}
            </div>
          </section>
        )}
      </div>
    </div>
  );
}
