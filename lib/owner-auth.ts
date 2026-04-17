import { NextRequest } from "next/server";

export function validateOwnerApiKey(request: NextRequest): boolean {
  const apiKey = request.headers.get("x-api-key") || request.headers.get("authorization")?.replace("Bearer ", "");
  const ownerKey = process.env.OWNER_API_KEY;
  if (!ownerKey || !apiKey) return false;
  return apiKey === ownerKey;
}

export function unauthorizedResponse() {
  return Response.json({ error: "Invalid API key" }, { status: 401 });
}
