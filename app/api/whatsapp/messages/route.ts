import { NextRequest, NextResponse } from "next/server";
import { db } from "@/db";
import { messages, whatsappConnections, contacts } from "@/db/schema";
import { eq, and, desc } from "drizzle-orm";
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

export async function GET(request: NextRequest) {
  try {
    const userId = await getUserIdFromToken();
    const { searchParams } = new URL(request.url);
    const contactId = searchParams.get("contactId");
    const connectionId = searchParams.get("connectionId");
    const limit = parseInt(searchParams.get("limit") || "50");
    const offset = parseInt(searchParams.get("offset") || "0");

    // If contactId is provided, fetch messages for that contact
    if (contactId) {
      // First verify the contact belongs to the user
      const contactData = await db
        .select()
        .from(contacts)
        .innerJoin(
          whatsappConnections,
          eq(contacts.connectionId, whatsappConnections.id)
        )
        .where(
          and(
            eq(contacts.id, contactId),
            eq(whatsappConnections.userId, userId)
          )
        )
        .limit(1);

      if (!contactData || contactData.length === 0) {
        return NextResponse.json(
          { message: "Contact not found or unauthorized" },
          { status: 404 }
        );
      }

      // Fetch messages for this contact
      const result = await db
        .select()
        .from(messages)
        .where(eq(messages.contactId, contactId))
        .orderBy(desc(messages.createdAt))
        .limit(limit)
        .offset(offset);

      // Reverse to show oldest first
      const messagesList = result.reverse();

      // Get total count - simpler approach without SQL
      const allMessages = await db
        .select()
        .from(messages)
        .where(eq(messages.contactId, contactId));

      const total = allMessages.length;

      return NextResponse.json({
        messages: messagesList,
        pagination: {
          total: total,
          limit: limit,
          offset: offset,
        },
      });
    }

    // If connectionId is provided, fetch messages for that connection
    if (connectionId) {
      // Verify the connection belongs to the user
      const connectionData = await db
        .select()
        .from(whatsappConnections)
        .where(
          and(
            eq(whatsappConnections.id, connectionId),
            eq(whatsappConnections.userId, userId)
          )
        )
        .limit(1);

      if (!connectionData || connectionData.length === 0) {
        return NextResponse.json(
          { message: "Connection not found or unauthorized" },
          { status: 404 }
        );
      }

      // Fetch messages for this connection
      const result = await db
        .select()
        .from(messages)
        .where(eq(messages.connectionId, connectionId))
        .orderBy(desc(messages.createdAt))
        .limit(limit)
        .offset(offset);

      const messagesList = result.reverse();

      // Get total count - simpler approach without SQL
      const allMessages = await db
        .select()
        .from(messages)
        .where(eq(messages.connectionId, connectionId));

      const total = allMessages.length;

      return NextResponse.json({
        messages: messagesList,
        pagination: {
          total: total,
          limit: limit,
          offset: offset,
        },
      });
    }

    // If no specific filter, return error
    return NextResponse.json(
      { message: "Either contactId or connectionId is required" },
      { status: 400 }
    );

  } catch (error) {
    console.error("Error fetching messages:", error);
    
    if (error instanceof Error && error.message === "Unauthorized") {
      return NextResponse.json(
        { message: "Unauthorized" },
        { status: 401 }
      );
    }

    return NextResponse.json(
      { message: "Failed to fetch messages" },
      { status: 500 }
    );
  }
}

export async function POST(request: NextRequest) {
  try {
    const userId = await getUserIdFromToken();
    const body = await request.json();
    const { 
      contactId, 
      connectionId, 
      waMessageId, 
      direction, 
      type, 
      text, 
      payload, 
      status 
    } = body;

    // Validate required fields
    if (!contactId || !connectionId || !waMessageId || !direction || !type) {
      return NextResponse.json(
        { message: "Missing required fields: contactId, connectionId, waMessageId, direction, type" },
        { status: 400 }
      );
    }

    // Verify the connection belongs to the user
    const connectionData = await db
      .select()
      .from(whatsappConnections)
      .where(
        and(
          eq(whatsappConnections.id, connectionId),
          eq(whatsappConnections.userId, userId)
        )
      )
      .limit(1);

    if (!connectionData || connectionData.length === 0) {
      return NextResponse.json(
        { message: "Connection not found or unauthorized" },
        { status: 404 }
      );
    }

    // Verify the contact belongs to the connection
    const contactData = await db
      .select()
      .from(contacts)
      .where(
        and(
          eq(contacts.id, contactId),
          eq(contacts.connectionId, connectionId)
        )
      )
      .limit(1);

    if (!contactData || contactData.length === 0) {
      return NextResponse.json(
        { message: "Contact not found or unauthorized" },
        { status: 404 }
      );
    }

    // Check if message already exists
    const existingMessage = await db
      .select()
      .from(messages)
      .where(eq(messages.waMessageId, waMessageId))
      .limit(1);

    if (existingMessage && existingMessage.length > 0) {
      return NextResponse.json(
        { message: "Message already exists", data: existingMessage[0] },
        { status: 409 }
      );
    }

    // Create the message
    const newMessage = await db
      .insert(messages)
      .values({
        connectionId,
        contactId,
        waMessageId,
        direction,
        type,
        text: text || null,
        payload: payload || null,
        status: status || "sent",
      })
      .returning();

    return NextResponse.json(
      { message: "Message created successfully", data: newMessage[0] },
      { status: 201 }
    );

  } catch (error) {
    console.error("Error creating message:", error);
    
    if (error instanceof Error && error.message === "Unauthorized") {
      return NextResponse.json(
        { message: "Unauthorized" },
        { status: 401 }
      );
    }

    return NextResponse.json(
      { message: "Failed to create message" },
      { status: 500 }
    );
  }
}

export async function PATCH(request: NextRequest) {
  try {
    const userId = await getUserIdFromToken();
    const body = await request.json();
    const { messageId, status } = body;

    if (!messageId || !status) {
      return NextResponse.json(
        { message: "messageId and status are required" },
        { status: 400 }
      );
    }

    // Verify the message belongs to the user
    const messageData = await db
      .select()
      .from(messages)
      .innerJoin(
        whatsappConnections,
        eq(messages.connectionId, whatsappConnections.id)
      )
      .where(
        and(
          eq(messages.id, messageId),
          eq(whatsappConnections.userId, userId)
        )
      )
      .limit(1);

    if (!messageData || messageData.length === 0) {
      return NextResponse.json(
        { message: "Message not found or unauthorized" },
        { status: 404 }
      );
    }

    // Update the message status
    const updatedMessage = await db
      .update(messages)
      .set({ status })
      .where(eq(messages.id, messageId))
      .returning();

    return NextResponse.json(
      { message: "Message updated successfully", data: updatedMessage[0] },
      { status: 200 }
    );

  } catch (error) {
    console.error("Error updating message:", error);
    
    if (error instanceof Error && error.message === "Unauthorized") {
      return NextResponse.json(
        { message: "Unauthorized" },
        { status: 401 }
      );
    }

    return NextResponse.json(
      { message: "Failed to update message" },
      { status: 500 }
    );
  }
}

export async function DELETE(request: NextRequest) {
  try {
    const userId = await getUserIdFromToken();
    const { searchParams } = new URL(request.url);
    const messageId = searchParams.get("messageId");

    if (!messageId) {
      return NextResponse.json(
        { message: "messageId is required" },
        { status: 400 }
      );
    }

    // Verify the message belongs to the user
    const messageData = await db
      .select()
      .from(messages)
      .innerJoin(
        whatsappConnections,
        eq(messages.connectionId, whatsappConnections.id)
      )
      .where(
        and(
          eq(messages.id, messageId),
          eq(whatsappConnections.userId, userId)
        )
      )
      .limit(1);

    if (!messageData || messageData.length === 0) {
      return NextResponse.json(
        { message: "Message not found or unauthorized" },
        { status: 404 }
      );
    }

    // Delete the message
    await db
      .delete(messages)
      .where(eq(messages.id, messageId));

    return NextResponse.json(
      { message: "Message deleted successfully" },
      { status: 200 }
    );

  } catch (error) {
    console.error("Error deleting message:", error);
    
    if (error instanceof Error && error.message === "Unauthorized") {
      return NextResponse.json(
        { message: "Unauthorized" },
        { status: 401 }
      );
    }

    return NextResponse.json(
      { message: "Failed to delete message" },
      { status: 500 }
    );
  }
}