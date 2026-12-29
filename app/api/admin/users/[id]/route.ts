import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { getSessionUser, hashPassword } from "@/lib/auth";

export async function PATCH(
  req: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const sessionUser = await getSessionUser(req);
    if (!sessionUser || sessionUser.role !== "ADMIN") {
      return NextResponse.json(
        { error: "غير مصرح لك بتعديل المستخدمين" },
        { status: 403 }
      );
    }

    const { id } = await params;
    const userId = parseInt(id, 10);
    if (isNaN(userId) || userId <= 0) {
      return NextResponse.json(
        { error: "معرف مستخدم غير صالح أو لا يمكن تعديل حساب المدير الرئيسي من هنا" },
        { status: 400 }
      );
    }

    const existingUser = await prisma.user.findUnique({
      where: { id: userId },
    });
    if (!existingUser) {
      return NextResponse.json({ error: "المستخدم غير موجود" }, { status: 404 });
    }

    const body = await req.json();
    const {
      username,
      email,
      name,
      firstName,
      lastName,
      website,
      bio,
      role,
      isActive,
      password,
    } = body;

    const dataToUpdate: any = {};

    // 1. Update username if provided
    if (username && typeof username === "string" && username.trim()) {
      const cleanUsername = username.trim().toLowerCase();
      if (cleanUsername !== existingUser.username) {
        if (cleanUsername === "admin") {
          return NextResponse.json(
            { error: "اسم المستخدم 'admin' محجوز لحساب المدير الرئيسي" },
            { status: 400 }
          );
        }
        const duplicate = await prisma.user.findFirst({
          where: { username: cleanUsername, NOT: { id: userId } },
        });
        if (duplicate) {
          return NextResponse.json(
            { error: "اسم المستخدم هذا مسجل بالفعل لمستخدم آخر" },
            { status: 400 }
          );
        }
        dataToUpdate.username = cleanUsername;
      }
    }

    // 2. Update email if provided
    if (email && typeof email === "string" && email.includes("@")) {
      const cleanEmail = email.trim().toLowerCase();
      if (cleanEmail !== existingUser.email) {
        const duplicate = await prisma.user.findFirst({
          where: { email: cleanEmail, NOT: { id: userId } },
        });
        if (duplicate) {
          return NextResponse.json(
            { error: "البريد الإلكتروني هذا مسجل بالفعل لمستخدم آخر" },
            { status: 400 }
          );
        }
        dataToUpdate.email = cleanEmail;
      }
    }

    // 3. Optional profile fields
    if (firstName !== undefined) {
      dataToUpdate.firstName = firstName && typeof firstName === "string" ? firstName.trim() : null;
    }
    if (lastName !== undefined) {
      dataToUpdate.lastName = lastName && typeof lastName === "string" ? lastName.trim() : null;
    }
    if (name !== undefined) {
      dataToUpdate.name = name && typeof name === "string" ? name.trim() : null;
    }
    if (website !== undefined) {
      dataToUpdate.website = website && typeof website === "string" ? website.trim() : null;
    }
    if (bio !== undefined) {
      dataToUpdate.bio = bio && typeof bio === "string" ? bio.trim() : null;
    }

    // 4. Role & Status
    if (role && ["ADMIN", "EDITOR", "AUTHOR", "SEO_SPECIALIST"].includes(role)) {
      dataToUpdate.role = role;
    }
    if (typeof isActive === "boolean") {
      dataToUpdate.isActive = isActive;
    }

    // 5. Password Reset (Only if user entered a new password)
    if (password && typeof password === "string" && password.trim()) {
      const cleanPassword = password.trim();
      if (cleanPassword.length < 6) {
        return NextResponse.json(
          { error: "كلمة المرور الجديدة يجب ألا تقل عن 6 أحرف" },
          { status: 400 }
        );
      }
      dataToUpdate.passwordHash = hashPassword(cleanPassword);
    }

    const updated = await prisma.user.update({
      where: { id: userId },
      data: dataToUpdate,
      select: {
        id: true,
        username: true,
        name: true,
        firstName: true,
        lastName: true,
        email: true,
        website: true,
        bio: true,
        role: true,
        isActive: true,
        updatedAt: true,
      },
    });

    return NextResponse.json({
      success: true,
      message: "تم تحديث بيانات المستخدم وكلمة المرور بنجاح",
      user: updated,
    });
  } catch (error: any) {
    console.error("Error updating user:", error);
    return NextResponse.json(
      { error: error?.message || "Failed to update user" },
      { status: 500 }
    );
  }
}

export async function DELETE(
  req: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const sessionUser = await getSessionUser(req);
    if (!sessionUser || sessionUser.role !== "ADMIN") {
      return NextResponse.json(
        { error: "غير مصرح لك بحذف المستخدمين" },
        { status: 403 }
      );
    }

    const { id } = await params;
    const userId = parseInt(id, 10);
    if (isNaN(userId) || userId <= 0) {
      return NextResponse.json(
        { error: "لا يمكن حذف حساب النظام الرئيسي" },
        { status: 400 }
      );
    }

    await prisma.user.deleteMany({
      where: { id: userId },
    });

    return NextResponse.json({
      success: true,
      message: "تم حذف المستخدم بنجاح",
    });
  } catch (error: any) {
    console.error("Error deleting user:", error);
    return NextResponse.json(
      { error: error?.message || "Failed to delete user" },
      { status: 500 }
    );
  }
}
