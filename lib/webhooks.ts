import crypto from "crypto";
import { db } from "@/lib/db";

export type WebhookEvent =
  | "product.created"
  | "product.published"
  | "product.updated"
  | "product.deleted"
  | "order.completed"
  | "order.refunded"
  | "order.disputed"
  | "customer.created"
  | "seller.approved"
  | "review.submitted"
  | "download.completed";

function signPayload(payload: string, secret: string): string {
  return crypto
    .createHmac("sha256", secret)
    .update(payload, "utf8")
    .digest("hex");
}

export async function sendWebhook(event: WebhookEvent, payload: Record<string, unknown>) {
  const endpoints = await db.webhookEndpoint.findMany({
    where: {
      isActive: true,
      events: { has: event },
    },
  });

  const results = await Promise.allSettled(
    endpoints.map((endpoint) => deliverWebhook(endpoint, event, payload))
  );

  return results;
}

async function deliverWebhook(
  endpoint: { id: string; url: string; secret: string; failureCount: number },
  event: WebhookEvent,
  payload: Record<string, unknown>,
  retryCount = 0
): Promise<void> {
  const body = JSON.stringify({ event, data: payload, timestamp: new Date().toISOString() });
  const signature = signPayload(body, endpoint.secret);
  const startTime = Date.now();

  let statusCode: number | null = null;
  let responseBody: string | null = null;
  let success = false;

  try {
    const controller = new AbortController();
    const timeout = setTimeout(() => controller.abort(), 10000);

    const res = await fetch(endpoint.url, {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        "X-Zivowan-Signature": `sha256=${signature}`,
        "X-Zivowan-Event": event,
        "X-Zivowan-Delivery": crypto.randomUUID(),
      },
      body,
      signal: controller.signal,
    });

    clearTimeout(timeout);
    statusCode = res.status;
    responseBody = await res.text().catch(() => null);
    success = res.ok;
  } catch (err) {
    responseBody = err instanceof Error ? err.message : "Unknown error";
  }

  const duration = Date.now() - startTime;

  await db.webhookDelivery.create({
    data: {
      endpointId: endpoint.id,
      event,
      payload: payload as object,
      statusCode,
      responseBody,
      duration,
      success,
      retryCount,
    },
  });

  if (!success) {
    const newFailureCount = endpoint.failureCount + 1;
    await db.webhookEndpoint.update({
      where: { id: endpoint.id },
      data: {
        failureCount: newFailureCount,
        isActive: newFailureCount < 10,
        lastCalledAt: new Date(),
      },
    });

    if (retryCount < 3) {
      const delay = Math.pow(2, retryCount) * 1000;
      await new Promise((r) => setTimeout(r, delay));
      return deliverWebhook(endpoint, event, payload, retryCount + 1);
    }
  } else {
    await db.webhookEndpoint.update({
      where: { id: endpoint.id },
      data: { failureCount: 0, lastCalledAt: new Date() },
    });
  }
}
