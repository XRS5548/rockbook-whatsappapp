import { NextRequest, NextResponse } from "next/server";
import { db } from "@/db";
import { whatsappConnections } from "@/db/schema";
import { eq } from "drizzle-orm";
import { cookies } from "next/headers";
import jwt from "jsonwebtoken";
import crypto from "crypto";

const JWT_SECRET = process.env.JWT_SECRET || "your-secret-key-here";

// Get user ID from JWT token
async function getUserIdFromToken(): Promise<string> {
  const cookieStore = cookies();
  const token = (await cookieStore).get("auth_token")?.value;
  
  if (!token) {
    throw new Error("Unauthorized");
  }

  try {
    const decoded = jwt.verify(token, JWT_SECRET) as { userId: string };
    return decoded.userId;
  } catch (error) {
    throw new Error("Invalid token");
  }
}

export async function GET(request: NextRequest) {
  try {
    const userId = await getUserIdFromToken();

    const accounts = await db
      .select()
      .from(whatsappConnections)
      .where(eq(whatsappConnections.userId, userId));

    return NextResponse.json({ accounts });
  } catch (error) {
    console.error("Error fetching accounts:", error);
    return NextResponse.json(
      { message: "Failed to fetch accounts" },
      { status: 500 }
    );
  }
}

export async function POST(request: NextRequest) {
  try {
    const userId = await getUserIdFromToken();
    const { phoneNumberId, wabaId, accessToken, appSecret } = await request.json();

    // Generate unique verify token
    const verifyToken = crypto.randomBytes(32).toString("hex");

    const [newAccount] = await db
      .insert(whatsappConnections)
      .values({
        userId,
        phoneNumberId,
        wabaId,
        accessToken,
        appSecret,
        verifyToken,
        isActive: true,
      })
      .returning();

    return NextResponse.json(
      { message: "Account created successfully", account: newAccount },
      { status: 201 }
    );
  } catch (error) {
    console.error("Error creating account:", error);
    return NextResponse.json(
      { message: "Failed to create account" },
      { status: 500 }
    );
  }
}