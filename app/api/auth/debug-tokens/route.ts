import { NextResponse } from "next/server";
import { tokenStore } from "@/lib/token-store";

// This route is for debugging only - REMOVE IN PRODUCTION
export async function GET() {
  // Only enable in development
  if (process.env.NODE_ENV !== "development") {
    return NextResponse.json({ error: "Not available" }, { status: 404 });
  }

  // Get all tokens (for debugging)
  const tokens: Record<string, any> = {};
  // @ts-ignore - accessing private property for debugging
  for (const [email, data] of tokenStore['tokens'].entries()) {
    tokens[email] = {
      token: data.token.substring(0, 10) + "...",
      expires: data.expires,
      isExpired: new Date() > data.expires,
    };
  }

  return NextResponse.json({
    tokenCount: Object.keys(tokens).length,
    tokens,
    timestamp: new Date().toISOString(),
  });
}