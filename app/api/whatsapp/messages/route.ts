// app/api/whatsapp/messages/route.ts
import { NextRequest, NextResponse } from "next/server";
import { db } from "@/db";
import { messages, whatsappConnections, contacts } from "@/db/schema";
import { eq, and, desc } from "drizzle-orm";
import { cookies } from "next/headers";
import jwt from "jsonwebtoken";

const JWT_SECRET = process.env.JWT_SECRET || "your-secret-key-here";

// Helper function to extract media URL from various payload formats
function extractMediaUrl(payload: any): string | null {
  if (!payload) return null;
  
  // Check for direct media URLs
  if (payload.mediaUrl) return payload.mediaUrl;
  if (payload.url) return payload.url;
  
  // Check for Meta's format
  if (payload.image?.link) return payload.image.link;
  if (payload.image?.id) return payload.image.id; // Will need to be resolved
  if (payload.video?.link) return payload.video.link;
  if (payload.video?.id) return payload.video.id;
  if (payload.document?.link) return payload.document.link;
  if (payload.document?.id) return payload.document.id;
  if (payload.audio?.id) return payload.audio.id;
  if (payload.sticker?.id) return payload.sticker.id;
  
  // Check for Kapso's media_url extension
  if (payload.kapso?.mediaUrl) return payload.kapso.mediaUrl;
  
  return null;
}

// Helper to determine message type from payload
function getMessageType(payload: any): string {
  if (!payload) return "text";
  if (payload.image) return "image";
  if (payload.video) return "video";
  if (payload.document) return "document";
  if (payload.audio) return "audio";
  if (payload.sticker) return "sticker";
  if (payload.location) return "location";
  if (payload.contacts) return "contacts";
  if (payload.interactive) return "interactive";
  if (payload.reaction) return "reaction";
  if (payload.template) return "template";
  return "text";
}

// Helper to extract text content
function extractText(payload: any): string | null {
  if (!payload) return null;
  if (payload.text?.body) return payload.text.body;
  if (payload.text) return typeof payload.text === "string" ? payload.text : null;
  if (payload.button?.text) return payload.button.text;
  if (payload.interactive?.button_reply?.title) return payload.interactive.button_reply.title;
  if (payload.interactive?.list_reply?.title) return payload.interactive.list_reply.title;
  if (payload.caption) return payload.caption;
  return null;
}

export async function GET(request: NextRequest) {
  try {
    const userId = await getUserIdFromToken();
    const { searchParams } = new URL(request.url);
    const contactId = searchParams.get("contactId");
    const connectionId = searchParams.get("connectionId");
    const limit = parseInt(searchParams.get("limit") || "50");
    const offset = parseInt(searchParams.get("offset") || "0");

    if (contactId) {
      // Verify contact belongs to user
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

      // Fetch messages with properly parsed payloads
      const result = await db
        .select()
        .from(messages)
        .where(eq(messages.contactId, contactId))
        .orderBy(desc(messages.createdAt))
        .limit(limit)
        .offset(offset);

      // Parse and enhance messages for display
      const messagesList = result.reverse().map(msg => {
        const payload = typeof msg.payload === 'string' 
          ? JSON.parse(msg.payload) 
          : msg.payload;
        
        return {
          ...msg,
          payload,
          // Add computed fields for easier rendering
          mediaUrl: extractMediaUrl(payload),
          displayText: msg.text || extractText(payload) || null,
          messageType: msg.type || getMessageType(payload),
        };
      });

      // Get total count
      const allMessages = await db
        .select()
        .from(messages)
        .where(eq(messages.contactId, contactId));

      return NextResponse.json({
        messages: messagesList,
        pagination: {
          total: allMessages.length,
          limit,
          offset,
        },
      });
    }

    if (connectionId) {
      // Similar logic for connection-based queries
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

      const result = await db
        .select()
        .from(messages)
        .where(eq(messages.connectionId, connectionId))
        .orderBy(desc(messages.createdAt))
        .limit(limit)
        .offset(offset);

      const messagesList = result.reverse().map(msg => {
        const payload = typeof msg.payload === 'string' 
          ? JSON.parse(msg.payload) 
          : msg.payload;
        
        return {
          ...msg,
          payload,
          mediaUrl: extractMediaUrl(payload),
          displayText: msg.text || extractText(payload) || null,
          messageType: msg.type || getMessageType(payload),
        };
      });

      const allMessages = await db
        .select()
        .from(messages)
        .where(eq(messages.connectionId, connectionId));

      return NextResponse.json({
        messages: messagesList,
        pagination: {
          total: allMessages.length,
          limit,
          offset,
        },
      });
    }

    return NextResponse.json(
      { message: "Either contactId or connectionId is required" },
      { status: 400 }
    );

  } catch (error) {
    console.error("Error fetching messages:", error);
    if (error instanceof Error && error.message === "Unauthorized") {
      return NextResponse.json({ message: "Unauthorized" }, { status: 401 });
    }
    return NextResponse.json(
      { message: "Failed to fetch messages" },
      { status: 500 }
    );
  }
}

async function getUserIdFromToken(): Promise<string> {
  const cookieStore = cookies();
  const token = (await cookieStore).get("auth_token")?.value;
  if (!token) throw new Error("Unauthorized");
  try {
    const decoded = jwt.verify(token, JWT_SECRET) as { userId: string };
    return decoded.userId;
  } catch (error) {
    throw new Error("Invalid token");
  }
}