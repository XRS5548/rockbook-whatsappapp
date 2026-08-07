import { NextRequest, NextResponse } from "next/server";
import { db } from "@/db";
import { whatsappConnections } from "@/db/schema";
import { eq, and } from "drizzle-orm";
import { cookies } from "next/headers";
import jwt from "jsonwebtoken";

const JWT_SECRET = process.env.JWT_SECRET || "your-secret-key-here";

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

export async function DELETE(
  request: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const userId = await getUserIdFromToken();
    const accountId = (await params).id;

    await db
      .delete(whatsappConnections)
      .where(
        and(
          eq(whatsappConnections.id, accountId),
          eq(whatsappConnections.userId, userId)
        )
      );

    return NextResponse.json(
      { message: "Account deleted successfully" },
      { status: 200 }
    );
  } catch (error) {
    console.error("Error deleting account:", error);
    return NextResponse.json(
      { message: "Failed to delete account" },
      { status: 500 }
    );
  }
}

export async function PATCH(
  request: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const userId = await getUserIdFromToken();
    const accountId = (await params).id;
    const { isActive } = await request.json();

    const [updatedAccount] = await db
      .update(whatsappConnections)
      .set({ isActive })
      .where(
        and(
          eq(whatsappConnections.id, accountId),
          eq(whatsappConnections.userId, userId)
        )
      )
      .returning();

    return NextResponse.json(
      { message: "Account updated successfully", account: updatedAccount },
      { status: 200 }
    );
  } catch (error) {
    console.error("Error updating account:", error);
    return NextResponse.json(
      { message: "Failed to update account" },
      { status: 500 }
    );
  }
}