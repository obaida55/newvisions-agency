"use client";

import React, { useState } from "react";
import Link from "next/link";
import { motion, AnimatePresence } from "framer-motion";
import { ArrowUpRight, Award, ExternalLink, Layers } from "lucide-react";
import ServiceIcon from "@/components/ui/ServiceIcon";

interface ServiceItem {
  id: number;
  slug: string;
  title_ar: string;
  title_en: string;
  icon: string;
}

interface ProjectItem {
  id: number;
  slug: string;
  title_ar: string;
  title_en: string;
  description_ar: string;
  description_en: string;
  results_ar: string;
  results_en: string;
  clientName_ar: string;
  clientName_en: string;
  liveUrl: string | null;
  serviceId: number | null;
  service: ServiceItem | null;
}

interface ProjectsFilterProps {
  locale: "ar" | "en";
  services: ServiceItem[];
  projects: ProjectItem[];
}

export default function ProjectsFilter({
  locale,
  services,
  projects,
}: ProjectsFilterProps) {
  const isAr = locale === "ar";
  const [selectedServiceSlug, setSelectedServiceSlug] = useState<string>("all");

  const filteredProjects =
    selectedServiceSlug === "all"
      ? projects
      : projects.filter((p) => p.service?.slug === selectedServiceSlug);

  return (
    <div className="space-y-10">
      {/* Service Filter Tabs */}
      <div className="flex items-center justify-start sm:justify-center gap-2 overflow-x-auto pb-4 scrollbar-none">
        <button
          onClick={() => setSelectedServiceSlug("all")}
          className={`px-5 py-2.5 rounded-full text-xs sm:text-sm font-bold transition-all whitespace-nowrap flex items-center gap-2 ${
            selectedServiceSlug === "all"
              ? "bg-gradient-to-r from-cobalt to-ocean text-white shadow-md"
              : "bg-white text-slate-700 hover:text-cobalt border border-slate-200 shadow-sm"
          }`}
        >
          <Layers className="w-4 h-4" />
          <span>{isAr ? "كافة المشاريع" : "All Projects"}</span>
          <span className="px-2 py-0.5 rounded-full text-[10px] bg-black/10 text-inherit">
            {projects.length}
          </span>
        </button>

        {services.map((s) => {
          const isActive = selectedServiceSlug === s.slug;
          const serviceTitle = isAr ? s.title_ar : s.title_en;
          const count = projects.filter((p) => p.service?.slug === s.slug).length;

          return (
            <button
              key={s.slug}
              onClick={() => setSelectedServiceSlug(s.slug)}
              className={`px-4 py-2.5 rounded-full text-xs sm:text-sm font-bold transition-all whitespace-nowrap flex items-center gap-2 ${
                isActive
                  ? "bg-gradient-to-r from-cobalt to-ocean text-white shadow-md"
                  : "bg-white text-slate-700 hover:text-cobalt border border-slate-200 shadow-sm"
              }`}
            >
              <ServiceIcon name={s.icon} className="w-3.5 h-3.5" />
              <span>{serviceTitle}</span>
              {count > 0 && (
                <span className="px-2 py-0.5 rounded-full text-[10px] bg-black/10 text-inherit">
                  {count}
                </span>
              )}
            </button>
          );
        })}
      </div>

      {/* Projects Grid with AnimatePresence */}
      <motion.div
        layout
        className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6"
      >
        <AnimatePresence>
          {filteredProjects.map((project) => {
            const title = isAr ? project.title_ar : project.title_en;
            const desc = isAr ? project.description_ar : project.description_en;
            const client = isAr ? project.clientName_ar : project.clientName_en;
            const results = isAr ? project.results_ar : project.results_en;
            const serviceName = project.service
              ? isAr
                ? project.service.title_ar
                : project.service.title_en
              : null;

            return (
              <motion.div
                key={project.slug}
                layout
                initial={{ opacity: 0, scale: 0.95 }}
                animate={{ opacity: 1, scale: 1 }}
                exit={{ opacity: 0, scale: 0.95 }}
                transition={{ duration: 0.35 }}
                className="glass-card rounded-3xl border border-slate-200/90 overflow-hidden shadow-sm hover:border-ocean/40 transition-all duration-300 flex flex-col justify-between group bg-white"
              >
                {/* Visual Header */}
                <div className="p-6 space-y-4">
                  <div className="flex items-center justify-between text-xs">
                    <span className="font-bold text-cobalt">{client}</span>
                    {serviceName && (
                      <span className="px-2.5 py-1 rounded-lg bg-blue-50 text-ocean border border-blue-200 text-[11px] font-bold">
                        {serviceName}
                      </span>
                    )}
                  </div>

                  <h3 className="text-xl font-bold text-slate-900 group-hover:text-ocean transition-colors line-clamp-2">
                    {title}
                  </h3>

                  <p className="text-sm text-slate-600 line-clamp-3 leading-relaxed">
                    {desc}
                  </p>

                  {/* Measurable Results Pill */}
                  <div className="p-3 rounded-2xl bg-gradient-to-r from-blue-50 to-cyan-50 border border-ocean/20 text-xs text-cobalt font-bold flex items-center gap-2.5">
                    <Award className="w-4 h-4 flex-shrink-0 text-ocean" />
                    <span>{results}</span>
                  </div>
                </div>

                {/* Card Footer Actions */}
                <div className="p-6 pt-0 border-t border-slate-100 mt-4 flex items-center justify-between">
                  <Link
                    href={`/${locale}/projects/${project.slug}`}
                    className="text-xs font-bold text-cobalt hover:text-ocean transition-colors flex items-center gap-1.5 pt-4"
                  >
                    <span>{isAr ? "دراسة الحالة الكاملة" : "Full Case Study"}</span>
                    <ArrowUpRight className="w-4 h-4" />
                  </Link>

                  {project.liveUrl && (
                    <a
                      href={project.liveUrl}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="text-slate-400 hover:text-slate-700 transition-colors pt-4 p-1"
                      title={isAr ? "رابط خارجي" : "Live URL"}
                    >
                      <ExternalLink className="w-4 h-4" />
                    </a>
                  )}
                </div>
              </motion.div>
            );
          })}
        </AnimatePresence>
      </motion.div>
    </div>
  );
}
