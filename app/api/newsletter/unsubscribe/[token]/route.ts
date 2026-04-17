import { NextRequest, NextResponse } from "next/server";
import { db } from "@/lib/db";
import { absoluteUrl } from "@/lib/utils";

export async function GET(_request: NextRequest, { params }: { params: Promise<{ token: string }> }) {
  try {
    const { token } = await params;

    const subscriber = await db.emailSubscriber.findUnique({
      where: { unsubToken: token },
    });

    if (!subscriber) {
      return NextResponse.redirect(absoluteUrl("/unsubscribe?error=invalid_token"));
    }

    await db.emailSubscriber.update({
      where: { id: subscriber.id },
      data: {
        status: "unsubscribed",
        unsubscribedAt: new Date(),
      },
    });

    return NextResponse.redirect(absoluteUrl("/unsubscribe?success=true"));
  } catch (error) {
    console.error("Newsletter unsubscribe error:", error);
    return NextResponse.redirect(absoluteUrl("/unsubscribe?error=server_error"));
  }
}
