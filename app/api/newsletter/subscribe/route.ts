import { NextRequest } from "next/server";
import { z } from "zod";
import { db } from "@/lib/db";
import { generateCode } from "@/lib/utils";
import { sendNewsletterConfirmation } from "@/lib/email";

const subscribeSchema = z.object({
  email: z.string().email(),
  name: z.string().max(100).optional(),
});

export async function POST(request: NextRequest) {
  try {
    const body = await request.json();
    const parsed = subscribeSchema.safeParse(body);
    if (!parsed.success) {
      return Response.json({ error: "Invalid input", details: parsed.error.flatten() }, { status: 400 });
    }

    const { email, name } = parsed.data;

    const existing = await db.emailSubscriber.findUnique({ where: { email } });
    if (existing) {
      if (existing.status === "subscribed") {
        return Response.json({ message: "Already subscribed" });
      }
      if (existing.status === "pending") {
        return Response.json({ message: "Confirmation email already sent. Please check your inbox." });
      }
    }

    const confirmToken = generateCode(32);
    const unsubToken = generateCode(32);

    await db.emailSubscriber.upsert({
      where: { email },
      create: {
        email,
        name,
        status: "pending",
        confirmToken,
        unsubToken,
      },
      update: {
        name,
        status: "pending",
        confirmToken,
        unsubToken,
        unsubscribedAt: null,
      },
    });

    await sendNewsletterConfirmation(email, confirmToken);

    return Response.json({ message: "Confirmation email sent" }, { status: 201 });
  } catch (error) {
    console.error("Newsletter subscribe error:", error);
    return Response.json({ error: "Internal server error" }, { status: 500 });
  }
}
