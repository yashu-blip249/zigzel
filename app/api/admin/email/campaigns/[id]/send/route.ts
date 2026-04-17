import { NextRequest } from "next/server";
import { db } from "@/lib/db";
import { requireAdmin } from "@/lib/auth";
import { sendEmail } from "@/lib/email";

export async function POST(_request: NextRequest, { params }: { params: Promise<{ id: string }> }) {
  try {
    await requireAdmin();
    const { id } = await params;

    const campaign = await db.emailCampaign.findUnique({ where: { id } });
    if (!campaign) {
      return Response.json({ error: "Campaign not found" }, { status: 404 });
    }

    if (campaign.status === "sent") {
      return Response.json({ error: "Campaign already sent" }, { status: 409 });
    }

    const subscribers = await db.emailSubscriber.findMany({
      where: { status: "subscribed" },
      select: { email: true, unsubToken: true },
    });

    let sentCount = 0;
    for (const subscriber of subscribers) {
      try {
        const htmlWithUnsub = campaign.htmlContent.replace(
          /\{\{\{unsubscribe_url\}\}\}/g,
          `${process.env.NEXT_PUBLIC_SITE_URL}/api/newsletter/unsubscribe/${subscriber.unsubToken}`
        );

        await sendEmail({
          to: subscriber.email,
          subject: campaign.subject,
          html: htmlWithUnsub,
        });
        sentCount++;
      } catch {
        // Continue sending to other subscribers
      }
    }

    await db.emailCampaign.update({
      where: { id },
      data: {
        status: "sent",
        sentAt: new Date(),
        sentCount,
      },
    });

    return Response.json({ ok: true, sentCount, totalSubscribers: subscribers.length });
  } catch (error: unknown) {
    if (error instanceof Error && error.message === "Unauthorized") return Response.json({ error: "Unauthorized" }, { status: 401 });
    if (error instanceof Error && error.message === "Forbidden") return Response.json({ error: "Forbidden" }, { status: 403 });
    console.error("Admin campaign send error:", error);
    return Response.json({ error: "Internal server error" }, { status: 500 });
  }
}
