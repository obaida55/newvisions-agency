"use client";

import React, { useState, useEffect } from "react";
import { useRouter } from "next/navigation";
import {
  Users,
  UserPlus,
  Shield,
  ShieldCheck,
  Edit2,
  Trash2,
  CheckCircle2,
  XCircle,
  KeyRound,
  Mail,
  User,
  Search,
  Loader2,
  AlertCircle,
  Lock,
  Globe,
  Sparkles,
  RefreshCw,
  Eye,
  EyeOff,
  Copy,
  ExternalLink,
  AtSign,
  FileText,
  Check,
} from "lucide-react";

interface UserItem {
  id: number;
  username?: string | null;
  name?: string | null;
  firstName?: string | null;
  lastName?: string | null;
  email: string;
  website?: string | null;
  bio?: string | null;
  role: "ADMIN" | "EDITOR" | "AUTHOR" | "SEO_SPECIALIST";
  isActive: boolean;
  createdAt: string;
  updatedAt?: string;
  isSystemRoot?: boolean;
}

export default function AdminUsersPage() {
  const router = useRouter();
  const [users, setUsers] = useState<UserItem[]>([]);
  const [loading, setLoading] = useState(true);
  const [searchQuery, setSearchQuery] = useState("");
  const [roleFilter, setRoleFilter] = useState("ALL");
  const [actionMessage, setActionMessage] = useState<{
    type: "success" | "error";
    text: string;
  } | null>(null);

  // Modals
  const [isAddModalOpen, setIsAddModalOpen] = useState(false);
  const [isEditModalOpen, setIsEditModalOpen] = useState(false);
  const [isPasswordModalOpen, setIsPasswordModalOpen] = useState(false);
  const [isDeleteModalOpen, setIsDeleteModalOpen] = useState(false);
  const [selectedUser, setSelectedUser] = useState<UserItem | null>(null);

  // Add/Edit Form State
  const [formData, setFormData] = useState({
    username: "",
    email: "",
    password: "",
    firstName: "",
    lastName: "",
    name: "",
    website: "",
    bio: "",
    role: "EDITOR",
    isActive: true,
  });

  // Password Visibility & Generation
  const [showPassword, setShowPassword] = useState(false);
  const [quickPassword, setQuickPassword] = useState("");
  const [copiedPass, setCopiedPass] = useState(false);
  const [submitting, setSubmitting] = useState(false);

  // Fetch Users
  const fetchUsers = async () => {
    try {
      setLoading(true);
      const res = await fetch("/api/admin/users");
      if (res.status === 401) {
        router.replace("/admin/login");
        return;
      }
      const data = await res.json();
      if (res.ok && data.users) {
        setUsers(data.users);
      }
    } catch (err) {
      console.error("Failed to load users:", err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchUsers();
  }, []);

  // Generate Strong Password Helper (WordPress-style)
  const generateStrongPassword = () => {
    const chars = "abcdefghjkmnpqrstuvwxyzABCDEFGHJKLMNPQRSTUVWXYZ23456789!@#$%^&*";
    let pass = "";
    for (let i = 0; i < 14; i++) {
      pass += chars.charAt(Math.floor(Math.random() * chars.length));
    }
    return pass;
  };

  const handleOpenAddModal = () => {
    const initialPass = generateStrongPassword();
    setFormData({
      username: "",
      email: "",
      password: initialPass,
      firstName: "",
      lastName: "",
      name: "",
      website: "",
      bio: "",
      role: "EDITOR",
      isActive: true,
    });
    setShowPassword(true);
    setIsAddModalOpen(true);
  };

  const handleOpenEditModal = (user: UserItem) => {
    setSelectedUser(user);
    setFormData({
      username: user.username || "",
      email: user.email || "",
      password: "", // empty means keep existing
      firstName: user.firstName || "",
      lastName: user.lastName || "",
      name: user.name || "",
      website: user.website || "",
      bio: user.bio || "",
      role: user.role || "EDITOR",
      isActive: user.isActive,
    });
    setShowPassword(false);
    setIsEditModalOpen(true);
  };

  const handleOpenPasswordModal = (user: UserItem) => {
    setSelectedUser(user);
    setQuickPassword(generateStrongPassword());
    setShowPassword(true);
    setCopiedPass(false);
    setIsPasswordModalOpen(true);
  };

  // Submit Create User
  const handleCreateUser = async (e: React.FormEvent) => {
    e.preventDefault();
    setSubmitting(true);
    setActionMessage(null);

    try {
      const res = await fetch("/api/admin/users", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(formData),
      });
      const data = await res.json();

      if (!res.ok) {
        throw new Error(data.error || "فشل إنشاء المستخدم");
      }

      setActionMessage({
        type: "success",
        text: `تم إنشاء المستخدم "${formData.username}" بنجاح!`,
      });
      setIsAddModalOpen(false);
      fetchUsers();
    } catch (err: any) {
      setActionMessage({ type: "error", text: err.message || "حدث خطأ" });
    } finally {
      setSubmitting(false);
    }
  };

  // Submit Edit User
  const handleUpdateUser = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!selectedUser) return;
    setSubmitting(true);
    setActionMessage(null);

    try {
      const res = await fetch(`/api/admin/users/${selectedUser.id}`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(formData),
      });
      const data = await res.json();

      if (!res.ok) {
        throw new Error(data.error || "فشل تعديل المستخدم");
      }

      setActionMessage({
        type: "success",
        text: `تم تحديث بيانات المستخدم "${selectedUser.username || selectedUser.name}" بنجاح!`,
      });
      setIsEditModalOpen(false);
      setSelectedUser(null);
      fetchUsers();
    } catch (err: any) {
      setActionMessage({ type: "error", text: err.message || "حدث خطأ" });
    } finally {
      setSubmitting(false);
    }
  };

  // Quick Password Reset
  const handleQuickResetPassword = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!selectedUser) return;
    setSubmitting(true);
    setActionMessage(null);

    try {
      const res = await fetch(`/api/admin/users/${selectedUser.id}`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ password: quickPassword }),
      });
      const data = await res.json();

      if (!res.ok) {
        throw new Error(data.error || "فشل تغيير كلمة المرور");
      }

      setActionMessage({
        type: "success",
        text: `تم تغيير كلمة المرور للمستخدم "${selectedUser.username || selectedUser.name}" بنجاح!`,
      });
      setIsPasswordModalOpen(false);
      setSelectedUser(null);
    } catch (err: any) {
      setActionMessage({ type: "error", text: err.message || "حدث خطأ" });
    } finally {
      setSubmitting(false);
    }
  };

  // Toggle Active Status
  const handleToggleStatus = async (user: UserItem) => {
    if (user.isSystemRoot) return;
    try {
      const res = await fetch(`/api/admin/users/${user.id}`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ isActive: !user.isActive }),
      });
      if (res.ok) {
        setUsers(
          users.map((u) =>
            u.id === user.id ? { ...u, isActive: !user.isActive } : u
          )
        );
        setActionMessage({
          type: "success",
          text: `تم ${!user.isActive ? "تفعيل" : "تعطيل"} حساب "${user.username || user.name}" بنجاح.`,
        });
      }
    } catch (err) {
      console.error(err);
    }
  };

  // Delete User
  const handleDeleteUser = async () => {
    if (!selectedUser || selectedUser.isSystemRoot) return;
    setSubmitting(true);

    try {
      const res = await fetch(`/api/admin/users/${selectedUser.id}`, {
        method: "DELETE",
      });
      if (!res.ok) throw new Error("تعذر حذف المستخدم");

      setActionMessage({
        type: "success",
        text: `تم حذف المستخدم "${selectedUser.username || selectedUser.name}" بنجاح.`,
      });
      setIsDeleteModalOpen(false);
      setSelectedUser(null);
      fetchUsers();
    } catch (err: any) {
      setActionMessage({
        type: "error",
        text: err.message || "حدث خطأ أثناء الحذف",
      });
    } finally {
      setSubmitting(false);
    }
  };

  // Copy Password Helper
  const handleCopyPassword = (text: string) => {
    navigator.clipboard.writeText(text);
    setCopiedPass(true);
    setTimeout(() => setCopiedPass(false), 2000);
  };

  // Filtered Users List
  const filteredUsers = users.filter((u) => {
    const search = searchQuery.toLowerCase();
    const matchesSearch =
      (u.username && u.username.toLowerCase().includes(search)) ||
      (u.name && u.name.toLowerCase().includes(search)) ||
      u.email.toLowerCase().includes(search) ||
      (u.firstName && u.firstName.toLowerCase().includes(search)) ||
      (u.lastName && u.lastName.toLowerCase().includes(search));
    const matchesRole = roleFilter === "ALL" || u.role === roleFilter;
    return matchesSearch && matchesRole;
  });

  const getRoleBadge = (role: string) => {
    switch (role) {
      case "ADMIN":
        return (
          <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-bold galaxy-badge">
            <ShieldCheck className="w-3.5 h-3.5 text-cyan-300" />
            <span>مدير</span>
          </span>
        );
      case "EDITOR":
        return (
          <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-bold galaxy-badge-nebula">
            <Edit2 className="w-3.5 h-3.5 text-cyan-200" />
            <span>محرر</span>
          </span>
        );
      case "AUTHOR":
        return (
          <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-bold galaxy-badge-cosmic">
            <FileText className="w-3.5 h-3.5 text-fuchsia-200" />
            <span>كاتب</span>
          </span>
        );
      case "SEO_SPECIALIST":
      default:
        return (
          <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-bold galaxy-badge-aurora">
            <Globe className="w-3.5 h-3.5 text-emerald-200" />
            <span>سيو</span>
          </span>
        );
    }
  };

  return (
    <div className="space-y-8">
      {/* Page Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 bg-white dark:bg-[#070709] p-5 sm:p-6 rounded-2xl border border-slate-200/80 dark:border-zinc-800 shadow-sm transition-colors">
        <div className="flex items-center gap-3">
          <span className="p-2.5 rounded-xl galaxy-badge">
            <Users className="w-5 h-5" />
          </span>
          <h1 className="text-xl font-bold text-slate-900 dark:text-zinc-100">
            المستخدمون
          </h1>
        </div>

        <div className="flex items-center gap-3">
          <button
            onClick={fetchUsers}
            disabled={loading}
            className="p-2.5 rounded-xl border border-slate-200 dark:border-zinc-800 text-slate-600 dark:text-zinc-400 hover:bg-slate-50 dark:hover:bg-zinc-900 transition-colors"
            title="تحديث القائمة"
          >
            <RefreshCw className={`w-4 h-4 ${loading ? "animate-spin" : ""}`} />
          </button>
          <button
            onClick={handleOpenAddModal}
            className="inline-flex items-center gap-2 px-5 py-2.5 rounded-xl galaxy-nav-active font-bold text-sm transition-all duration-200 hover:opacity-95"
          >
            <UserPlus className="w-4 h-4" />
            <span>مستخدم جديد</span>
          </button>
        </div>
      </div>

      {/* Action Notification */}
      {actionMessage && (
        <div
          className={`p-4 rounded-xl text-sm font-bold flex items-center justify-between ${
            actionMessage.type === "success"
              ? "bg-emerald-50 dark:bg-emerald-950/40 text-emerald-800 dark:text-emerald-300 border border-emerald-200 dark:border-emerald-800"
              : "bg-rose-50 dark:bg-rose-950/40 text-rose-800 dark:text-rose-300 border border-rose-200 dark:border-rose-800"
          }`}
        >
          <div className="flex items-center gap-2.5">
            {actionMessage.type === "success" ? (
              <CheckCircle2 className="w-5 h-5 text-emerald-600 dark:text-emerald-400" />
            ) : (
              <AlertCircle className="w-5 h-5 text-rose-600 dark:text-rose-400" />
            )}
            <span>{actionMessage.text}</span>
          </div>
          <button
            onClick={() => setActionMessage(null)}
            className="text-xs underline hover:no-underline"
          >
            إغلاق
          </button>
        </div>
      )}

      {/* Stats Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-4 gap-4">
        <div className="bg-white dark:bg-[#070709] p-5 rounded-2xl border border-slate-200/80 dark:border-zinc-800 shadow-sm">
          <span className="text-xs font-bold text-slate-500 dark:text-zinc-400 block mb-1">
            إجمالي المستخدمين
          </span>
          <span className="text-2xl font-bold text-slate-900 dark:text-zinc-100">
            {users.length}
          </span>
        </div>
        <div className="bg-white dark:bg-[#070709] p-5 rounded-2xl border border-slate-200/80 dark:border-zinc-800 shadow-sm">
          <span className="text-xs font-bold text-emerald-600 dark:text-emerald-400 block mb-1">
            الحسابات النشطة
          </span>
          <span className="text-2xl font-bold text-emerald-700 dark:text-emerald-300">
            {users.filter((u) => u.isActive).length}
          </span>
        </div>
        <div className="bg-white dark:bg-[#070709] p-5 rounded-2xl border border-slate-200/80 dark:border-zinc-800 shadow-sm">
          <span className="text-xs font-bold text-indigo-600 dark:text-indigo-400 block mb-1">
            المديرون (Admins)
          </span>
          <span className="text-2xl font-bold text-indigo-700 dark:text-indigo-300">
            {users.filter((u) => u.role === "ADMIN").length}
          </span>
        </div>
        <div className="bg-white dark:bg-[#070709] p-5 rounded-2xl border border-slate-200/80 dark:border-zinc-800 shadow-sm">
          <span className="text-xs font-bold text-sky-600 dark:text-sky-400 block mb-1">
            المحررون والكُتّاب والسيو
          </span>
          <span className="text-2xl font-bold text-sky-700 dark:text-sky-300">
            {users.filter((u) => u.role !== "ADMIN").length}
          </span>
        </div>
      </div>

      {/* Filters & Search */}
      <div className="flex flex-col sm:flex-row items-stretch sm:items-center justify-between gap-4">
        <div className="relative flex-1 max-w-md">
          <Search className="w-4 h-4 text-slate-400 absolute start-3.5 top-1/2 -translate-y-1/2" />
          <input
            type="text"
            placeholder="بحث باسم المستخدم أو البريد أو الاسم..."
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            className="w-full ps-10 pe-4 py-2.5 rounded-xl border border-slate-200 dark:border-zinc-800 bg-white dark:bg-[#070709] text-sm text-slate-800 dark:text-zinc-200 focus:outline-none focus:border-cobalt"
          />
        </div>

        <div className="flex items-center gap-2 overflow-x-auto pb-1 sm:pb-0">
          {[
            { id: "ALL", label: "كافة الرتب" },
            { id: "ADMIN", label: "المديرون" },
            { id: "EDITOR", label: "المحررون" },
            { id: "AUTHOR", label: "الكُتّاب" },
            { id: "SEO_SPECIALIST", label: "أخصائيو السيو" },
          ].map((tab) => (
            <button
              key={tab.id}
              onClick={() => setRoleFilter(tab.id)}
              className={`px-3.5 py-1.5 rounded-xl text-xs font-bold transition-all whitespace-nowrap ${
                roleFilter === tab.id
                  ? "bg-cobalt text-white shadow-sm"
                  : "bg-white dark:bg-[#070709] text-slate-600 dark:text-zinc-400 border border-slate-200/80 dark:border-zinc-800 hover:bg-slate-50 dark:hover:bg-zinc-900"
              }`}
            >
              {tab.label}
            </button>
          ))}
        </div>
      </div>

      {/* Users Table */}
      <div className="bg-white dark:bg-[#070709] rounded-2xl border border-slate-200/80 dark:border-zinc-800 shadow-sm overflow-hidden transition-colors">
        <div className="overflow-x-auto">
          <table className="w-full text-start text-sm">
            <thead className="bg-slate-50/80 dark:bg-zinc-900/60 border-b border-slate-200/80 dark:border-zinc-800 text-xs font-bold text-slate-500 dark:text-zinc-400">
              <tr>
                <th className="py-4 px-6 text-start">اسم المستخدم (Username)</th>
                <th className="py-4 px-6 text-start">الاسم المعروض (Name)</th>
                <th className="py-4 px-6 text-start">البريد الإلكتروني</th>
                <th className="py-4 px-6 text-start">الرتبة والصلاحية</th>
                <th className="py-4 px-6 text-center">الحالة</th>
                <th className="py-4 px-6 text-end">إجراءات التحكم</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100 dark:divide-zinc-800/80">
              {loading ? (
                <tr>
                  <td colSpan={6} className="py-12 text-center text-slate-400">
                    <Loader2 className="w-6 h-6 animate-spin mx-auto mb-2 text-cobalt" />
                    <span>جارٍ تحميل المستخدمين...</span>
                  </td>
                </tr>
              ) : filteredUsers.length === 0 ? (
                <tr>
                  <td colSpan={6} className="py-12 text-center text-slate-400">
                    لا يوجد مستخدمون مطابقون لبحثك.
                  </td>
                </tr>
              ) : (
                filteredUsers.map((user) => {
                  const initials = (user.name || user.username || user.email)
                    .slice(0, 2)
                    .toUpperCase();
                  return (
                    <tr
                      key={user.id}
                      className="hover:bg-slate-50/60 dark:hover:bg-zinc-900/30 transition-colors"
                    >
                      {/* Username */}
                      <td className="py-4 px-6">
                        <div className="flex items-center gap-3">
                          <div className="w-9 h-9 rounded-full bg-gradient-to-tr from-cobalt to-aqua text-white font-bold text-xs flex items-center justify-center shrink-0 shadow-sm">
                            {initials}
                          </div>
                          <div>
                            <span className="font-mono font-bold text-slate-900 dark:text-zinc-100 flex items-center gap-1">
                              <AtSign className="w-3.5 h-3.5 text-aqua" />
                              {user.username || "admin"}
                            </span>
                            {user.isSystemRoot && (
                              <span className="text-[10px] galaxy-badge-nova px-2 py-0.5 rounded-full font-bold mt-0.5 inline-block">
                                رئيسي
                              </span>
                            )}
                          </div>
                        </div>
                      </td>

                      {/* Display Name */}
                      <td className="py-4 px-6 font-medium text-slate-800 dark:text-zinc-200">
                        <div>
                          <span>{user.name || "—"}</span>
                          {(user.firstName || user.lastName) && (
                            <span className="text-xs text-slate-400 block">
                              ({user.firstName || ""} {user.lastName || ""})
                            </span>
                          )}
                        </div>
                      </td>

                      {/* Email */}
                      <td className="py-4 px-6 text-slate-600 dark:text-zinc-400 font-mono text-xs">
                        <div className="flex items-center gap-1.5">
                          <Mail className="w-3.5 h-3.5 text-slate-400" />
                          <span>{user.email}</span>
                        </div>
                      </td>

                      {/* Role */}
                      <td className="py-4 px-6">{getRoleBadge(user.role)}</td>

                      {/* Active Status */}
                      <td className="py-4 px-6 text-center">
                        {user.isSystemRoot ? (
                          <span className="inline-flex items-center gap-1 px-2.5 py-1 rounded-full text-xs font-bold galaxy-badge-aurora">
                            <CheckCircle2 className="w-3.5 h-3.5" />
                            <span>دائم</span>
                          </span>
                        ) : (
                          <button
                            onClick={() => handleToggleStatus(user)}
                            className={`inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-bold transition-all ${
                              user.isActive
                                ? "galaxy-badge-aurora hover:opacity-90"
                                : "bg-slate-100 dark:bg-zinc-800 text-slate-500 dark:text-zinc-400 border border-slate-200 dark:border-zinc-700 hover:bg-slate-200"
                            }`}
                            title="تبديل الحالة"
                          >
                            {user.isActive ? (
                              <>
                                <CheckCircle2 className="w-3.5 h-3.5 text-emerald-200" />
                                <span>نشط</span>
                              </>
                            ) : (
                              <>
                                <XCircle className="w-3.5 h-3.5 text-slate-400" />
                                <span>معطل</span>
                              </>
                            )}
                          </button>
                        )}
                      </td>

                      {/* Actions */}
                      <td className="py-4 px-6 text-end">
                        <div className="flex items-center justify-end gap-1.5">
                          {!user.isSystemRoot && (
                            <>
                              {/* Quick Password Reset */}
                              <button
                                onClick={() => handleOpenPasswordModal(user)}
                                className="p-2 rounded-xl text-slate-600 dark:text-zinc-400 hover:text-amber-600 hover:bg-amber-50 dark:hover:bg-amber-950/30 transition-colors"
                                title="تغيير كلمة المرور"
                              >
                                <KeyRound className="w-4 h-4" />
                              </button>

                              {/* Edit User */}
                              <button
                                onClick={() => handleOpenEditModal(user)}
                                className="p-2 rounded-xl text-slate-600 dark:text-zinc-400 hover:text-cobalt hover:bg-slate-100 dark:hover:bg-zinc-800 transition-colors"
                                title="تعديل المستخدم"
                              >
                                <Edit2 className="w-4 h-4" />
                              </button>

                              {/* Delete User */}
                              <button
                                onClick={() => {
                                  setSelectedUser(user);
                                  setIsDeleteModalOpen(true);
                                }}
                                className="p-2 rounded-xl text-slate-600 dark:text-zinc-400 hover:text-rose-600 hover:bg-rose-50 dark:hover:bg-rose-950/30 transition-colors"
                                title="حذف المستخدم"
                              >
                                <Trash2 className="w-4 h-4" />
                              </button>
                            </>
                          )}
                        </div>
                      </td>
                    </tr>
                  );
                })
              )}
            </tbody>
          </table>
        </div>
      </div>

      {/* ======================================================== */}
      {/* 1. ADD USER MODAL (WORDPRESS STYLE)                      */}
      {/* ======================================================== */}
      {isAddModalOpen && (
        <div className="fixed inset-0 bg-slate-900/60 backdrop-blur-sm z-50 flex items-center justify-center p-4 overflow-y-auto">
          <div className="bg-white dark:bg-[#070709] rounded-3xl max-w-2xl w-full p-6 sm:p-8 border border-slate-200 dark:border-zinc-800 shadow-2xl relative my-8 animate-in fade-in zoom-in-95 duration-200 text-start">
            <div className="flex items-center justify-between pb-4 border-b border-slate-100 dark:border-zinc-800 mb-6">
              <div>
                <h3 className="text-xl font-bold text-slate-900 dark:text-zinc-100">
                  إضافة مستخدم جديد (Add New User)
                </h3>
                <p className="text-xs text-slate-500 dark:text-zinc-400 mt-1">
                  إنشاء حساب مستخدم جديد للوحة التحكم بنفس أسلوب WordPress.
                </p>
              </div>
              <button
                type="button"
                onClick={() => setIsAddModalOpen(false)}
                className="w-8 h-8 rounded-full bg-slate-100 dark:bg-zinc-800 text-slate-500 hover:bg-slate-200 flex items-center justify-center text-sm"
              >
                ✕
              </button>
            </div>

            {/* WordPress Info Banner */}
            <div className="mb-6 p-4 rounded-2xl bg-indigo-50/80 dark:bg-indigo-950/40 border border-indigo-100 dark:border-indigo-800/60 text-xs text-indigo-900 dark:text-indigo-300 leading-relaxed">
              <span className="font-bold block mb-1">📌 ملاحظة هامة:</span>
              الحقول الإلزامية هي فقط: <strong className="underline">اسم المستخدم</strong>، <strong className="underline">البريد الإلكتروني</strong>، و<strong className="underline">كلمة المرور</strong>. وباقي الحقول (الاسم، الموقع، النبذة) هي حقول اختيارية تماماً كما في ووردبريس.
            </div>

            <form onSubmit={handleCreateUser} className="space-y-6">
              {/* SECTION 1: REQUIRED FIELDS */}
              <div className="space-y-4">
                <h4 className="text-xs font-bold uppercase tracking-wider text-slate-400 dark:text-zinc-500 flex items-center gap-1.5">
                  <Lock className="w-3.5 h-3.5 text-cobalt" />
                  <span>بيانات الحساب الإلزامية (Required)</span>
                </h4>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  {/* Username (Required) */}
                  <div>
                    <label className="block text-xs font-bold text-slate-700 dark:text-zinc-300 mb-1.5">
                      اسم المستخدم (Username) <span className="text-rose-500">*</span>
                    </label>
                    <div className="relative">
                      <AtSign className="w-4 h-4 text-slate-400 absolute start-3 top-1/2 -translate-y-1/2" />
                      <input
                        type="text"
                        required
                        value={formData.username}
                        onChange={(e) =>
                          setFormData({ ...formData, username: e.target.value })
                        }
                        placeholder="مثال: ahmed_seo"
                        className="w-full ps-9 pe-4 py-2.5 rounded-xl border border-slate-200 dark:border-zinc-800 bg-white dark:bg-zinc-900 text-sm text-slate-800 dark:text-zinc-200 focus:outline-none focus:border-cobalt font-mono"
                      />
                    </div>
                    <span className="text-[10px] text-slate-400 mt-1 block">
                      حروف وأرقام إنجليزية فقط بدون مسافات.
                    </span>
                  </div>

                  {/* Email (Required) */}
                  <div>
                    <label className="block text-xs font-bold text-slate-700 dark:text-zinc-300 mb-1.5">
                      البريد الإلكتروني (Email) <span className="text-rose-500">*</span>
                    </label>
                    <div className="relative">
                      <Mail className="w-4 h-4 text-slate-400 absolute start-3 top-1/2 -translate-y-1/2" />
                      <input
                        type="email"
                        required
                        value={formData.email}
                        onChange={(e) =>
                          setFormData({ ...formData, email: e.target.value })
                        }
                        placeholder="user@example.com"
                        className="w-full ps-9 pe-4 py-2.5 rounded-xl border border-slate-200 dark:border-zinc-800 bg-white dark:bg-zinc-900 text-sm text-slate-800 dark:text-zinc-200 focus:outline-none focus:border-cobalt font-mono"
                      />
                    </div>
                  </div>
                </div>

                {/* Password (Required with Generator) */}
                <div>
                  <div className="flex items-center justify-between mb-1.5">
                    <label className="text-xs font-bold text-slate-700 dark:text-zinc-300">
                      كلمة المرور (Password) <span className="text-rose-500">*</span>
                    </label>
                    <button
                      type="button"
                      onClick={() =>
                        setFormData({
                          ...formData,
                          password: generateStrongPassword(),
                        })
                      }
                      className="text-xs font-bold text-cobalt hover:text-ocean flex items-center gap-1 transition-colors"
                    >
                      <Sparkles className="w-3.5 h-3.5 text-aqua" />
                      <span>توليد كلمة سر قوية تلقائياً 🎲</span>
                    </button>
                  </div>
                  <div className="relative flex items-center">
                    <Lock className="w-4 h-4 text-slate-400 absolute start-3 top-1/2 -translate-y-1/2" />
                    <input
                      type={showPassword ? "text" : "password"}
                      required
                      minLength={6}
                      value={formData.password}
                      onChange={(e) =>
                        setFormData({ ...formData, password: e.target.value })
                      }
                      placeholder="كلمة مرور قوية ومؤمنة..."
                      className="w-full ps-9 pe-20 py-2.5 rounded-xl border border-slate-200 dark:border-zinc-800 bg-white dark:bg-zinc-900 text-sm text-slate-800 dark:text-zinc-200 focus:outline-none focus:border-cobalt font-mono"
                    />
                    <div className="absolute end-2 top-1/2 -translate-y-1/2 flex items-center gap-1">
                      <button
                        type="button"
                        onClick={() => handleCopyPassword(formData.password)}
                        className="p-1.5 rounded-lg text-slate-400 hover:text-slate-600 dark:hover:text-zinc-200"
                        title="نسخ كلمة المرور"
                      >
                        {copiedPass ? (
                          <Check className="w-4 h-4 text-emerald-500" />
                        ) : (
                          <Copy className="w-4 h-4" />
                        )}
                      </button>
                      <button
                        type="button"
                        onClick={() => setShowPassword(!showPassword)}
                        className="p-1.5 rounded-lg text-slate-400 hover:text-slate-600 dark:hover:text-zinc-200"
                      >
                        {showPassword ? (
                          <EyeOff className="w-4 h-4" />
                        ) : (
                          <Eye className="w-4 h-4" />
                        )}
                      </button>
                    </div>
                  </div>
                </div>
              </div>

              {/* SECTION 2: OPTIONAL PROFILE FIELDS */}
              <div className="space-y-4 pt-4 border-t border-slate-100 dark:border-zinc-800">
                <h4 className="text-xs font-bold uppercase tracking-wider text-slate-400 dark:text-zinc-500 flex items-center gap-1.5">
                  <User className="w-3.5 h-3.5 text-aqua" />
                  <span>بيانات الملف الشخصي (اختيارية - Optional)</span>
                </h4>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  {/* First Name */}
                  <div>
                    <label className="block text-xs font-bold text-slate-700 dark:text-zinc-300 mb-1">
                      الاسم الأول (اختياري)
                    </label>
                    <input
                      type="text"
                      value={formData.firstName}
                      onChange={(e) =>
                        setFormData({ ...formData, firstName: e.target.value })
                      }
                      placeholder="مثال: أحمد"
                      className="w-full px-4 py-2 rounded-xl border border-slate-200 dark:border-zinc-800 bg-white dark:bg-zinc-900 text-sm text-slate-800 dark:text-zinc-200 focus:outline-none focus:border-cobalt"
                    />
                  </div>

                  {/* Last Name */}
                  <div>
                    <label className="block text-xs font-bold text-slate-700 dark:text-zinc-300 mb-1">
                      الاسم الأخير (اختياري)
                    </label>
                    <input
                      type="text"
                      value={formData.lastName}
                      onChange={(e) =>
                        setFormData({ ...formData, lastName: e.target.value })
                      }
                      placeholder="مثال: عبد الله"
                      className="w-full px-4 py-2 rounded-xl border border-slate-200 dark:border-zinc-800 bg-white dark:bg-zinc-900 text-sm text-slate-800 dark:text-zinc-200 focus:outline-none focus:border-cobalt"
                    />
                  </div>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  {/* Display Name */}
                  <div>
                    <label className="block text-xs font-bold text-slate-700 dark:text-zinc-300 mb-1">
                      الاسم المعروض علناً (Display Name)
                    </label>
                    <input
                      type="text"
                      value={formData.name}
                      onChange={(e) =>
                        setFormData({ ...formData, name: e.target.value })
                      }
                      placeholder="الاسم الذي سيظهر في لوحة التحكم"
                      className="w-full px-4 py-2 rounded-xl border border-slate-200 dark:border-zinc-800 bg-white dark:bg-zinc-900 text-sm text-slate-800 dark:text-zinc-200 focus:outline-none focus:border-cobalt"
                    />
                  </div>

                  {/* Website */}
                  <div>
                    <label className="block text-xs font-bold text-slate-700 dark:text-zinc-300 mb-1">
                      الموقع الإلكتروني (Website)
                    </label>
                    <div className="relative">
                      <Globe className="w-4 h-4 text-slate-400 absolute start-3 top-1/2 -translate-y-1/2" />
                      <input
                        type="url"
                        value={formData.website}
                        onChange={(e) =>
                          setFormData({ ...formData, website: e.target.value })
                        }
                        placeholder="https://example.com"
                        className="w-full ps-9 pe-4 py-2 rounded-xl border border-slate-200 dark:border-zinc-800 bg-white dark:bg-zinc-900 text-sm text-slate-800 dark:text-zinc-200 focus:outline-none focus:border-cobalt font-mono text-xs"
                      />
                    </div>
                  </div>
                </div>

                {/* Role */}
                <div>
                  <label className="block text-xs font-bold text-slate-700 dark:text-zinc-300 mb-1.5">
                    الرتبة والصلاحية (Role)
                  </label>
                  <select
                    value={formData.role}
                    onChange={(e) =>
                      setFormData({ ...formData, role: e.target.value })
                    }
                    className="w-full px-4 py-2.5 rounded-xl border border-slate-200 dark:border-zinc-800 bg-white dark:bg-zinc-900 text-sm font-bold text-slate-800 dark:text-zinc-200 focus:outline-none focus:border-cobalt"
                  >
                    <option value="ADMIN">مدير كامل الصلاحيات (Administrator - تحكم كامل في كل شيء)</option>
                    <option value="EDITOR">محرر (Editor - إدارة المقالات، المشاريع، الخدمات، والعملاء)</option>
                    <option value="AUTHOR">مؤلف / كاتب (Author - كتابة ونشر المقالات فقط)</option>
                    <option value="SEO_SPECIALIST">أخصائي سيو (SEO Specialist - تحسين محركات البحث والـ GEO والميتا)</option>
                  </select>
                </div>

                {/* Biographical Info */}
                <div>
                  <label className="block text-xs font-bold text-slate-700 dark:text-zinc-300 mb-1">
                    نبذة عن المستخدم (Biographical Info)
                  </label>
                  <textarea
                    rows={2}
                    value={formData.bio}
                    onChange={(e) =>
                      setFormData({ ...formData, bio: e.target.value })
                    }
                    placeholder="نبذة مختصرة أو ملاحظات عن هذا العضو..."
                    className="w-full px-4 py-2 rounded-xl border border-slate-200 dark:border-zinc-800 bg-white dark:bg-zinc-900 text-sm text-slate-800 dark:text-zinc-200 focus:outline-none focus:border-cobalt resize-none"
                  />
                </div>
              </div>

              {/* Modal Actions */}
              <div className="pt-4 flex items-center justify-end gap-3 border-t border-slate-100 dark:border-zinc-800">
                <button
                  type="button"
                  onClick={() => setIsAddModalOpen(false)}
                  className="px-5 py-2.5 rounded-xl border border-slate-200 dark:border-zinc-800 text-xs font-bold text-slate-600 dark:text-zinc-400 hover:bg-slate-50 dark:hover:bg-zinc-900 transition-colors"
                >
                  إلغاء
                </button>
                <button
                  type="submit"
                  disabled={submitting}
                  className="px-7 py-2.5 rounded-xl bg-cobalt hover:bg-ocean text-white text-xs font-bold shadow-md shadow-cobalt/20 transition-all flex items-center gap-2"
                >
                  {submitting && <Loader2 className="w-3.5 h-3.5 animate-spin" />}
                  <span>إضافة مستخدم جديد</span>
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* ======================================================== */}
      {/* 2. EDIT USER MODAL                                       */}
      {/* ======================================================== */}
      {isEditModalOpen && selectedUser && (
        <div className="fixed inset-0 bg-slate-900/60 backdrop-blur-sm z-50 flex items-center justify-center p-4 overflow-y-auto">
          <div className="bg-white dark:bg-[#070709] rounded-3xl max-w-2xl w-full p-6 sm:p-8 border border-slate-200 dark:border-zinc-800 shadow-2xl relative my-8 text-start animate-in fade-in zoom-in-95 duration-200">
            <div className="flex items-center justify-between pb-4 border-b border-slate-100 dark:border-zinc-800 mb-6">
              <div>
                <h3 className="text-xl font-bold text-slate-900 dark:text-zinc-100">
                  تعديل المستخدم: @{selectedUser.username || selectedUser.name}
                </h3>
                <p className="text-xs text-slate-500 dark:text-zinc-400 mt-1">
                  تحديث الملف الشخصي أو الرتبة أو تعيين كلمة مرور جديدة.
                </p>
              </div>
              <button
                type="button"
                onClick={() => setIsEditModalOpen(false)}
                className="w-8 h-8 rounded-full bg-slate-100 dark:bg-zinc-800 text-slate-500 hover:bg-slate-200 flex items-center justify-center text-sm"
              >
                ✕
              </button>
            </div>

            <form onSubmit={handleUpdateUser} className="space-y-6">
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label className="block text-xs font-bold text-slate-700 dark:text-zinc-300 mb-1">
                    اسم المستخدم (Username)
                  </label>
                  <input
                    type="text"
                    required
                    value={formData.username}
                    onChange={(e) =>
                      setFormData({ ...formData, username: e.target.value })
                    }
                    className="w-full px-4 py-2.5 rounded-xl border border-slate-200 dark:border-zinc-800 bg-white dark:bg-zinc-900 text-sm text-slate-800 dark:text-zinc-200 font-mono focus:outline-none focus:border-cobalt"
                  />
                </div>

                <div>
                  <label className="block text-xs font-bold text-slate-700 dark:text-zinc-300 mb-1">
                    البريد الإلكتروني (Email)
                  </label>
                  <input
                    type="email"
                    required
                    value={formData.email}
                    onChange={(e) =>
                      setFormData({ ...formData, email: e.target.value })
                    }
                    className="w-full px-4 py-2.5 rounded-xl border border-slate-200 dark:border-zinc-800 bg-white dark:bg-zinc-900 text-sm text-slate-800 dark:text-zinc-200 font-mono focus:outline-none focus:border-cobalt"
                  />
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label className="block text-xs font-bold text-slate-700 dark:text-zinc-300 mb-1">
                    الاسم الأول
                  </label>
                  <input
                    type="text"
                    value={formData.firstName}
                    onChange={(e) =>
                      setFormData({ ...formData, firstName: e.target.value })
                    }
                    className="w-full px-4 py-2 rounded-xl border border-slate-200 dark:border-zinc-800 bg-white dark:bg-zinc-900 text-sm text-slate-800 dark:text-zinc-200 focus:outline-none focus:border-cobalt"
                  />
                </div>
                <div>
                  <label className="block text-xs font-bold text-slate-700 dark:text-zinc-300 mb-1">
                    الاسم الأخير
                  </label>
                  <input
                    type="text"
                    value={formData.lastName}
                    onChange={(e) =>
                      setFormData({ ...formData, lastName: e.target.value })
                    }
                    className="w-full px-4 py-2 rounded-xl border border-slate-200 dark:border-zinc-800 bg-white dark:bg-zinc-900 text-sm text-slate-800 dark:text-zinc-200 focus:outline-none focus:border-cobalt"
                  />
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label className="block text-xs font-bold text-slate-700 dark:text-zinc-300 mb-1">
                    الاسم المعروض علناً (Display Name)
                  </label>
                  <input
                    type="text"
                    value={formData.name}
                    onChange={(e) =>
                      setFormData({ ...formData, name: e.target.value })
                    }
                    className="w-full px-4 py-2 rounded-xl border border-slate-200 dark:border-zinc-800 bg-white dark:bg-zinc-900 text-sm text-slate-800 dark:text-zinc-200 focus:outline-none focus:border-cobalt"
                  />
                </div>
                <div>
                  <label className="block text-xs font-bold text-slate-700 dark:text-zinc-300 mb-1">
                    الرتبة والصلاحية (Role)
                  </label>
                  <select
                    value={formData.role}
                    onChange={(e) =>
                      setFormData({ ...formData, role: e.target.value })
                    }
                    className="w-full px-4 py-2.5 rounded-xl border border-slate-200 dark:border-zinc-800 bg-white dark:bg-zinc-900 text-sm font-bold text-slate-800 dark:text-zinc-200 focus:outline-none focus:border-cobalt"
                  >
                    <option value="ADMIN">مدير كامل الصلاحيات (Administrator)</option>
                    <option value="EDITOR">محرر (Editor)</option>
                    <option value="AUTHOR">مؤلف / كاتب (Author)</option>
                    <option value="SEO_SPECIALIST">أخصائي سيو (SEO Specialist)</option>
                  </select>
                </div>
              </div>

              {/* Password change in edit */}
              <div className="p-4 rounded-2xl bg-slate-50 dark:bg-zinc-900/60 border border-slate-200 dark:border-zinc-800">
                <div className="flex items-center justify-between mb-1.5">
                  <label className="text-xs font-bold text-slate-700 dark:text-zinc-300 flex items-center gap-1.5">
                    <KeyRound className="w-3.5 h-3.5 text-amber-500" />
                    <span>تغيير كلمة المرور (اختياري)</span>
                  </label>
                  <button
                    type="button"
                    onClick={() =>
                      setFormData({
                        ...formData,
                        password: generateStrongPassword(),
                      })
                    }
                    className="text-xs font-bold text-cobalt hover:text-ocean flex items-center gap-1"
                  >
                    <Sparkles className="w-3.5 h-3.5 text-aqua" />
                    <span>توليد كلمة سر 🎲</span>
                  </button>
                </div>
                <input
                  type={showPassword ? "text" : "password"}
                  value={formData.password}
                  onChange={(e) =>
                    setFormData({ ...formData, password: e.target.value })
                  }
                  placeholder="اترك هذا الحقل فارغاً إذا كنت لا ترغب في تغيير كلمة المرور..."
                  className="w-full px-4 py-2.5 rounded-xl border border-slate-200 dark:border-zinc-800 bg-white dark:bg-[#070709] text-sm text-slate-800 dark:text-zinc-200 focus:outline-none focus:border-cobalt font-mono"
                />
                <span className="text-[10px] text-slate-400 mt-1 block">
                  إذا تركت هذا الحقل فارغاً، ستظل كلمة مرور المستخدم كما هي دون أي تغيير.
                </span>
              </div>

              {/* Actions */}
              <div className="pt-4 flex items-center justify-end gap-3 border-t border-slate-100 dark:border-zinc-800">
                <button
                  type="button"
                  onClick={() => setIsEditModalOpen(false)}
                  className="px-5 py-2.5 rounded-xl border border-slate-200 dark:border-zinc-800 text-xs font-bold text-slate-600 dark:text-zinc-400 hover:bg-slate-50 dark:hover:bg-zinc-900"
                >
                  إلغاء
                </button>
                <button
                  type="submit"
                  disabled={submitting}
                  className="px-7 py-2.5 rounded-xl bg-cobalt hover:bg-ocean text-white text-xs font-bold shadow-md shadow-cobalt/20 transition-all flex items-center gap-2"
                >
                  {submitting && <Loader2 className="w-3.5 h-3.5 animate-spin" />}
                  <span>حفظ التعديلات</span>
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* ======================================================== */}
      {/* 3. QUICK PASSWORD RESET MODAL                            */}
      {/* ======================================================== */}
      {isPasswordModalOpen && selectedUser && (
        <div className="fixed inset-0 bg-slate-900/60 backdrop-blur-sm z-50 flex items-center justify-center p-4">
          <div className="bg-white dark:bg-[#070709] rounded-3xl max-w-md w-full p-6 sm:p-8 border border-slate-200 dark:border-zinc-800 shadow-2xl relative text-start animate-in fade-in zoom-in-95 duration-200">
            <div className="w-12 h-12 rounded-full bg-amber-50 dark:bg-amber-950/40 border border-amber-200 dark:border-amber-800 text-amber-600 dark:text-amber-400 flex items-center justify-center mx-auto mb-4">
              <KeyRound className="w-6 h-6" />
            </div>

            <h3 className="text-lg font-bold text-slate-900 dark:text-zinc-100 text-center mb-1">
              إعادة تعيين كلمة المرور
            </h3>
            <p className="text-xs text-slate-500 dark:text-zinc-400 text-center mb-6">
              للمستخدم: <strong className="text-slate-800 dark:text-zinc-200">@{selectedUser.username || selectedUser.name}</strong> ({selectedUser.email})
            </p>

            <form onSubmit={handleQuickResetPassword} className="space-y-4">
              <div>
                <label className="block text-xs font-bold text-slate-700 dark:text-zinc-300 mb-1.5">
                  كلمة المرور الجديدة
                </label>
                <div className="relative flex items-center">
                  <input
                    type={showPassword ? "text" : "password"}
                    required
                    minLength={6}
                    value={quickPassword}
                    onChange={(e) => setQuickPassword(e.target.value)}
                    className="w-full ps-4 pe-20 py-2.5 rounded-xl border border-slate-200 dark:border-zinc-800 bg-slate-50 dark:bg-zinc-900 text-sm font-mono text-slate-900 dark:text-zinc-100 focus:outline-none focus:border-cobalt"
                  />
                  <div className="absolute end-2 top-1/2 -translate-y-1/2 flex items-center gap-1">
                    <button
                      type="button"
                      onClick={() => handleCopyPassword(quickPassword)}
                      className="p-1.5 rounded-lg text-slate-400 hover:text-slate-600"
                      title="نسخ"
                    >
                      {copiedPass ? (
                        <Check className="w-4 h-4 text-emerald-500" />
                      ) : (
                        <Copy className="w-4 h-4" />
                      )}
                    </button>
                    <button
                      type="button"
                      onClick={() => setShowPassword(!showPassword)}
                      className="p-1.5 rounded-lg text-slate-400 hover:text-slate-600"
                    >
                      {showPassword ? (
                        <EyeOff className="w-4 h-4" />
                      ) : (
                        <Eye className="w-4 h-4" />
                      )}
                    </button>
                  </div>
                </div>
              </div>

              <div className="flex items-center justify-between text-xs">
                <button
                  type="button"
                  onClick={() => setQuickPassword(generateStrongPassword())}
                  className="font-bold text-cobalt hover:underline flex items-center gap-1"
                >
                  <Sparkles className="w-3.5 h-3.5 text-aqua" />
                  <span>توليد كلمة سر أخرى 🎲</span>
                </button>
                {copiedPass && (
                  <span className="text-emerald-600 font-bold text-[11px]">
                    تم النسخ للحافظة!
                  </span>
                )}
              </div>

              <div className="pt-4 flex items-center justify-end gap-3">
                <button
                  type="button"
                  onClick={() => setIsPasswordModalOpen(false)}
                  className="px-4 py-2 rounded-xl border border-slate-200 dark:border-zinc-800 text-xs font-bold text-slate-600 dark:text-zinc-400 hover:bg-slate-50"
                >
                  إلغاء
                </button>
                <button
                  type="submit"
                  disabled={submitting}
                  className="px-5 py-2 rounded-xl bg-amber-600 hover:bg-amber-700 text-white text-xs font-bold shadow-sm flex items-center gap-2"
                >
                  {submitting && <Loader2 className="w-3.5 h-3.5 animate-spin" />}
                  <span>حفظ وتعيين كلمة المرور</span>
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* ======================================================== */}
      {/* 4. DELETE USER MODAL                                     */}
      {/* ======================================================== */}
      {isDeleteModalOpen && selectedUser && (
        <div className="fixed inset-0 bg-slate-900/60 backdrop-blur-sm z-50 flex items-center justify-center p-4">
          <div className="bg-white dark:bg-[#070709] rounded-3xl max-w-sm w-full p-6 text-center border border-slate-200 dark:border-zinc-800 shadow-2xl animate-in fade-in zoom-in-95 duration-200">
            <div className="w-12 h-12 rounded-full bg-rose-50 dark:bg-rose-950/40 border border-rose-200 dark:border-rose-800 text-rose-600 dark:text-rose-400 flex items-center justify-center mx-auto mb-4">
              <Trash2 className="w-6 h-6" />
            </div>
            <h3 className="text-lg font-bold text-slate-900 dark:text-zinc-100 mb-2">
              تأكيد حذف المستخدم؟
            </h3>
            <p className="text-xs text-slate-500 dark:text-zinc-400 mb-6 leading-relaxed">
              هل أنت متأكد من رغبتك في حذف الحساب الخاص بـ{" "}
              <strong className="text-slate-800 dark:text-zinc-200 font-bold font-mono">
                @{selectedUser.username || selectedUser.name}
              </strong>{" "}
              ({selectedUser.email})؟ هذا الإجراء لا يمكن التراجع عنه نهائياً.
            </p>
            <div className="flex items-center justify-center gap-3">
              <button
                type="button"
                onClick={() => setIsDeleteModalOpen(false)}
                className="px-4 py-2 rounded-xl border border-slate-200 dark:border-zinc-800 text-xs font-bold text-slate-600 dark:text-zinc-400 hover:bg-slate-50 dark:hover:bg-zinc-900"
              >
                إلغاء
              </button>
              <button
                type="button"
                disabled={submitting}
                onClick={handleDeleteUser}
                className="px-5 py-2 rounded-xl bg-rose-600 hover:bg-rose-700 text-white text-xs font-bold shadow-sm flex items-center gap-1.5"
              >
                {submitting && <Loader2 className="w-3.5 h-3.5 animate-spin" />}
                <span>نعم، حذف الحساب</span>
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
