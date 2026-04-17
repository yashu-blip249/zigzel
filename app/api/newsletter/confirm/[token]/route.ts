import { NextRequest, NextResponse } from "next/server";
import { db } from "@/lib/db";
import { absoluteUrl } from "@/lib/utils";

export async function GET(_request: NextRequest, { params }: { params: Promise<{ token: string }> }) {
  try {
    const { token } = await params;

    const subscriber = await db.emailSubscriber.findUnique({
      where: { confirmToken: token },
    });

    if (!subscriber) {
      return NextResponse.redirect(absoluteUrl("/?subscribe_error=invalid_token"));
    }

    await db.emailSubscriber.update({
      where: { id: subscriber.id },
      data: {
        status: "subscribed",
        confirmedAt: new Date(),
      },
    });

    return NextResponse.redirect(absoluteUrl("/?subscribed=true"));
  } catch (error) {
    console.error("Newsletter confirm error:", error);
    return NextResponse.redirect(absoluteUrl("/?subscribe_error=server_error"));
  }
}
