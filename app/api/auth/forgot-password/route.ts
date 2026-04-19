import { NextResponse } from "next/server";
import crypto from "crypto";
import bcryptjs from "bcryptjs";
import { db } from "@/lib/db";
import { sendPasswordResetEmail } from "@/lib/email";

const ADMIN_EMAIL = "admin@zivowan.com";
const ADMIN_DEFAULT_PASSWORD = "ZivowanAdmin2026!";

export async function POST(req: Request) {
  try {
    const { email } = await req.json();

    if (!email) {
      return NextResponse.json({ message: "If an account exists, we'll send a reset link." }, { status: 200 });
    }

    // Init check: if admin user has no password, set the default one
    const adminUser = await db.user.findUnique({ where: { email: ADMIN_EMAIL } });
    if (adminUser && !adminUser.password) {
      const adminHash = await bcryptjs.hash(ADMIN_DEFAULT_PASSWORD, 10);
      await db.user.update({
        where: { email: ADMIN_EMAIL },
        data: { password: adminHash },
      });
    }

    const user = await db.user.findUnique({ where: { email } });

    if (user) {
      const resetToken = crypto.randomUUID();
      const tokenHash = crypto.createHash("sha256").update(resetToken).digest("hex");
      const expiry = new Date(Date.now() + 60 * 60 * 1000); // 1 hour

      await db.user.update({
        where: { id: user.id },
        data: {
          resetToken: tokenHash,
          resetTokenExpiry: expiry,
        },
      });

      await sendPasswordResetEmail(email, resetToken);
    }

    // Always return 200 to not reveal if email exists
    return NextResponse.json({ message: "If an account exists, we'll send a reset link." }, { status: 200 });
  } catch (error) {
    console.error("Forgot password error:", error);
    return NextResponse.json({ message: "If an account exists, we'll send a reset link." }, { status: 200 });
  }
}
