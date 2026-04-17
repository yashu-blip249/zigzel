import { db } from "@/lib/db";
import { requireAuth } from "@/lib/auth";
import { generateCode } from "@/lib/utils";

export async function POST() {
  try {
    const session = await requireAuth();

    const existing = await db.affiliate.findUnique({
      where: { userId: session.user.id },
    });

    if (existing) {
      return Response.json({ error: "You are already an affiliate", affiliate: existing }, { status: 409 });
    }

    let code: string;
    let codeExists = true;
    do {
      code = generateCode(8);
      const found = await db.affiliate.findUnique({ where: { code } });
      codeExists = !!found;
    } while (codeExists);

    const affiliate = await db.affiliate.create({
      data: {
        userId: session.user.id,
        code,
      },
    });

    return Response.json({ affiliate }, { status: 201 });
  } catch (error: unknown) {
    if (error instanceof Error && error.message === "Unauthorized") {
      return Response.json({ error: "Unauthorized" }, { status: 401 });
    }
    console.error("Affiliate join error:", error);
    return Response.json({ error: "Internal server error" }, { status: 500 });
  }
}
