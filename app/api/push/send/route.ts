import { NextRequest } from "next/server";
import { z } from "zod";
import { requireAdmin } from "@/lib/auth";
import { sendPushToUser, sendPushToAll } from "@/lib/push-notifications";

const sendSchema = z.object({
  title: z.string().min(1).max(200),
  body: z.string().min(1).max(500),
  url: z.string().optional(),
  icon: z.string().optional(),
  userId: z.string().optional(),
});

export async function POST(request: NextRequest) {
  try {
    await requireAdmin();
    const reqBody = await request.json();
    const parsed = sendSchema.safeParse(reqBody);
    if (!parsed.success) {
      return Response.json({ error: "Invalid input", details: parsed.error.flatten() }, { status: 400 });
    }

    const { title, body, url, icon, userId } = parsed.data;
    const payload = { title, body, url, icon };

    if (userId) {
      await sendPushToUser(userId, payload);
    } else {
      await sendPushToAll(payload);
    }

    return Response.json({ ok: true, target: userId || "all" });
  } catch (error: unknown) {
    if (error instanceof Error && error.message === "Unauthorized") {
      return Response.json({ error: "Unauthorized" }, { status: 401 });
    }
    if (error instanceof Error && error.message === "Forbidden") {
      return Response.json({ error: "Forbidden" }, { status: 403 });
    }
    console.error("Push send error:", error);
    return Response.json({ error: "Internal server error" }, { status: 500 });
  }
}
