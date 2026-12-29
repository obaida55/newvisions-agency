import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { getSessionUser, hashPassword } from "@/lib/auth";

export async function GET(req: NextRequest) {
  try {
    const sessionUser = await getSessionUser(req);
    if (!sessionUser) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    let users: any[] = [];
    try {
      users = await prisma.user.findMany({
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
          createdAt: true,
          updatedAt: true,
        },
        orderBy: { createdAt: "desc" },
      });
    } catch (dbErr) {
      console.warn("[Users Fetch DB Notice]:", dbErr);
    }

    // Include the Master Admin in the listing so it is visible to the owner
    const masterAdmin = {
      id: 0,
      username: "admin",
      name: "مدير النظام الرئيسي (Master Admin)",
      firstName: "Master",
      lastName: "Admin",
      email: process.env.ADMIN_EMAIL || "admin@newvisions-agency.com",
      website: "https://newvisions-agency.com",
      bio: "حساب المدير الرئيسي للنظام والمالك المباشر لوكالة New Visions",
      role: "ADMIN",
      isActive: true,
      createdAt: new Date("2026-01-01T00:00:00.000Z"),
      updatedAt: new Date("2026-01-01T00:00:00.000Z"),
      isSystemRoot: true,
    };

    const allUsers = [
      masterAdmin,
      ...users.filter((u) => u.email !== masterAdmin.email && u.username !== "admin"),
    ];

    return NextResponse.json({
      success: true,
      users: allUsers,
    });
  } catch (error) {
    console.error("Error fetching users:", error);
    return NextResponse.json({ error: "Failed to fetch users" }, { status: 500 });
  }
}

export async function POST(req: NextRequest) {
  try {
    const sessionUser = await getSessionUser(req);
    if (!sessionUser || sessionUser.role !== "ADMIN") {
      return NextResponse.json(
        { error: "غير مصرح لك بإضافة مستخدمين. هذه الصلاحية للمدير فقط." },
        { status: 403 }
      );
    }

    const body = await req.json();
    const {
      username,
      email,
      password,
      firstName,
      lastName,
      name,
      website,
      bio,
      role,
      isActive,
    } = body;

    // 1. Validate REQUIRED fields only: username, email, password
    if (!username || typeof username !== "string" || !username.trim()) {
      return NextResponse.json({ error: "اسم المستخدم (Username) مطلوب" }, { status: 400 });
    }

    const cleanUsername = username.trim().toLowerCase();
    if (cleanUsername.length < 3) {
      return NextResponse.json(
        { error: "اسم المستخدم يجب أن يتكون من 3 أحرف على الأقل" },
        { status: 400 }
      );
    }
    if (!/^[a-zA-Z0-9_.-]+$/.test(cleanUsername)) {
      return NextResponse.json(
        { error: "اسم المستخدم يجب أن يحتوي فقط على أحرف إنجليزية وأرقام وعلامات (- _ .)" },
        { status: 400 }
      );
    }

    if (!email || typeof email !== "string" || !email.includes("@")) {
      return NextResponse.json(
        { error: "البريد الإلكتروني مطلوب ويجب أن يكون صالحاً" },
        { status: 400 }
      );
    }
    const cleanEmail = email.trim().toLowerCase();

    if (!password || typeof password !== "string" || password.trim().length < 6) {
      return NextResponse.json(
        { error: "كلمة المرور مطلوبة ويجب ألا تقل عن 6 أحرف" },
        { status: 400 }
      );
    }

    // 2. Prevent collision with Master Admin
    if (cleanUsername === "admin") {
      return NextResponse.json(
        { error: "اسم المستخدم 'admin' محجوز لحساب المدير الرئيسي للنظام" },
        { status: 400 }
      );
    }
    if (cleanEmail === (process.env.ADMIN_EMAIL || "admin@newvisions-agency.com").toLowerCase().trim()) {
      return NextResponse.json(
        { error: "هذا البريد الإلكتروني محجوز لحساب المدير الرئيسي للنظام" },
        { status: 400 }
      );
    }

    // 3. Check for existing username or email in database
    const existingUsername = await prisma.user.findFirst({
      where: { username: cleanUsername },
    });
    if (existingUsername) {
      return NextResponse.json(
        { error: "اسم المستخدم هذا مسجل بالفعل لمستخدم آخر" },
        { status: 400 }
      );
    }

    const existingEmail = await prisma.user.findUnique({
      where: { email: cleanEmail },
    });
    if (existingEmail) {
      return NextResponse.json(
        { error: "البريد الإلكتروني هذا مسجل بالفعل لمستخدم آخر" },
        { status: 400 }
      );
    }

    // 4. Optional fields calculation
    const cleanFirstName = firstName && typeof firstName === "string" ? firstName.trim() : null;
    const cleanLastName = lastName && typeof lastName === "string" ? lastName.trim() : null;
    let displayName = name && typeof name === "string" && name.trim() ? name.trim() : null;

    if (!displayName) {
      if (cleanFirstName && cleanLastName) {
        displayName = `${cleanFirstName} ${cleanLastName}`;
      } else if (cleanFirstName) {
        displayName = cleanFirstName;
      } else {
        displayName = cleanUsername;
      }
    }

    const validRole = ["ADMIN", "EDITOR", "AUTHOR", "SEO_SPECIALIST"].includes(role)
      ? role
      : "EDITOR";

    const passwordHash = hashPassword(password.trim());

    // 5. Create user in database
    const newUser = await prisma.user.create({
      data: {
        username: cleanUsername,
        email: cleanEmail,
        passwordHash,
        name: displayName,
        firstName: cleanFirstName,
        lastName: cleanLastName,
        website: website && typeof website === "string" && website.trim() ? website.trim() : null,
        bio: bio && typeof bio === "string" && bio.trim() ? bio.trim() : null,
        role: validRole,
        isActive: typeof isActive === "boolean" ? isActive : true,
      },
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
        createdAt: true,
      },
    });

    return NextResponse.json(
      {
        success: true,
        message: "تم إنشاء المستخدم بنجاح كما في ووردبريس",
        user: newUser,
      },
      { status: 201 }
    );
  } catch (error: any) {
    console.error("Error creating user:", error);
    return NextResponse.json(
      { error: error?.message || "Failed to create user" },
      { status: 500 }
    );
  }
}
