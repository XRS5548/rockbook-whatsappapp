import { NextRequest, NextResponse } from "next/server";
import { db } from "@/db";
import { messages, whatsappConnections, contacts } from "@/db/schema";
import { eq, and } from "drizzle-orm";
import { cookies } from "next/headers";
import jwt from "jsonwebtoken";
import { WhatsAppClient } from "@kapso/whatsapp-cloud-api";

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

export async function POST(request: NextRequest) {
  try {
    const userId = await getUserIdFromToken();
    const body = await request.json();
    const { 
      connectionId, 
      contactId, 
      phoneNumber, 
      message,
      type = "text",
      mediaUrl,
      caption,
      filename,
      templateName,
      templateLanguage,
      templateComponents,
      latitude,
      longitude,
      locationName,
      locationAddress,
      messageId,
      emoji,
      contacts: contactList,
      mediaId
    } = body;

    // Validate required fields
    if (!connectionId) {
      return NextResponse.json(
        { message: "Connection ID is required" },
        { status: 400 }
      );
    }

    if (!message && type === "text") {
      return NextResponse.json(
        { message: "Message text is required" },
        { status: 400 }
      );
    }

    if (!phoneNumber && !contactId) {
      return NextResponse.json(
        { message: "Either phone number or contact ID is required" },
        { status: 400 }
      );
    }

    // Get the connection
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

    const connection = connectionData[0];

    // Check if connection is active
    if (!connection.isActive) {
      return NextResponse.json(
        { message: "WhatsApp connection is inactive" },
        { status: 403 }
      );
    }

    // Get or create contact
    let contactIdToUse = contactId;
    let phoneNumberToUse = phoneNumber;

    if (contactId) {
      // Get contact by ID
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
          { message: "Contact not found" },
          { status: 404 }
        );
      }

      phoneNumberToUse = contactData[0].phoneNumber;
      contactIdToUse = contactData[0].id;
    } else if (phoneNumber) {
      // Check if contact exists, if not create it
      const existingContactData = await db
        .select()
        .from(contacts)
        .where(
          and(
            eq(contacts.connectionId, connectionId),
            eq(contacts.phoneNumber, phoneNumber)
          )
        )
        .limit(1);

      if (existingContactData && existingContactData.length > 0) {
        contactIdToUse = existingContactData[0].id;
      } else {
        // Create new contact
        const newContactData = await db
          .insert(contacts)
          .values({
            connectionId: connectionId,
            phoneNumber: phoneNumber,
            name: phoneNumber,
          })
          .returning();
        
        contactIdToUse = newContactData[0].id;
      }
    }

    // Initialize WhatsApp Client
    const client = new WhatsAppClient({
      accessToken: connection.accessToken,
    });

    // Prepare and send message based on type
    let response;
    let waMessageId;
    let messageText = message;

    try {
      switch (type) {
        case "text":
          response = await client.messages.sendText({
            phoneNumberId: connection.phoneNumberId,
            to: phoneNumberToUse,
            body: message,
          });
          waMessageId = response.messages?.[0]?.id;
          break;

        case "image":
          if (!mediaUrl && !mediaId) {
            return NextResponse.json(
              { message: "Media URL or Media ID is required for image messages" },
              { status: 400 }
            );
          }
          
          const imagePayload: any = {
            phoneNumberId: connection.phoneNumberId,
            to: phoneNumberToUse,
          };
          
          if (mediaId) {
            imagePayload.image = { id: mediaId, caption: caption || "" };
          } else {
            imagePayload.image = { link: mediaUrl, caption: caption || "" };
          }
          
          response = await client.messages.sendImage(imagePayload);
          waMessageId = response.messages?.[0]?.id;
          messageText = caption || "Image";
          break;

        case "video":
          if (!mediaUrl && !mediaId) {
            return NextResponse.json(
              { message: "Media URL or Media ID is required for video messages" },
              { status: 400 }
            );
          }
          
          const videoPayload: any = {
            phoneNumberId: connection.phoneNumberId,
            to: phoneNumberToUse,
          };
          
          if (mediaId) {
            videoPayload.video = { id: mediaId, caption: caption || "" };
          } else {
            videoPayload.video = { link: mediaUrl, caption: caption || "" };
          }
          
          response = await client.messages.sendVideo(videoPayload);
          waMessageId = response.messages?.[0]?.id;
          messageText = caption || "Video";
          break;

        case "audio":
          if (!mediaUrl && !mediaId) {
            return NextResponse.json(
              { message: "Media URL or Media ID is required for audio messages" },
              { status: 400 }
            );
          }
          
          const audioPayload: any = {
            phoneNumberId: connection.phoneNumberId,
            to: phoneNumberToUse,
          };
          
          if (mediaId) {
            audioPayload.audio = { id: mediaId };
          } else {
            audioPayload.audio = { link: mediaUrl };
          }
          
          response = await client.messages.sendAudio(audioPayload);
          waMessageId = response.messages?.[0]?.id;
          messageText = "Audio message";
          break;

        case "document":
          if (!mediaUrl && !mediaId) {
            return NextResponse.json(
              { message: "Media URL or Media ID is required for document messages" },
              { status: 400 }
            );
          }
          
          const documentPayload: any = {
            phoneNumberId: connection.phoneNumberId,
            to: phoneNumberToUse,
          };
          
          if (mediaId) {
            documentPayload.document = { 
              id: mediaId, 
              caption: caption || "",
              filename: filename || "document.pdf"
            };
          } else {
            documentPayload.document = { 
              link: mediaUrl, 
              caption: caption || "",
              filename: filename || "document.pdf"
            };
          }
          
          response = await client.messages.sendDocument(documentPayload);
          waMessageId = response.messages?.[0]?.id;
          messageText = caption || "Document";
          break;

        case "sticker":
          if (!mediaUrl && !mediaId) {
            return NextResponse.json(
              { message: "Media URL or Media ID is required for sticker messages" },
              { status: 400 }
            );
          }
          
          const stickerPayload: any = {
            phoneNumberId: connection.phoneNumberId,
            to: phoneNumberToUse,
          };
          
          if (mediaId) {
            stickerPayload.sticker = { id: mediaId };
          } else {
            stickerPayload.sticker = { link: mediaUrl };
          }
          
          response = await client.messages.sendSticker(stickerPayload);
          waMessageId = response.messages?.[0]?.id;
          messageText = "Sticker";
          break;

        case "location":
          if (!latitude || !longitude) {
            return NextResponse.json(
              { message: "Latitude and longitude are required for location messages" },
              { status: 400 }
            );
          }
          
          response = await client.messages.sendLocation({
            phoneNumberId: connection.phoneNumberId,
            to: phoneNumberToUse,
            location: {
              latitude: parseFloat(latitude),
              longitude: parseFloat(longitude),
              name: locationName || "",
              address: locationAddress || "",
            },
          });
          waMessageId = response.messages?.[0]?.id;
          messageText = `Location: ${latitude}, ${longitude}`;
          break;

        case "contact":
          if (!contactList || !Array.isArray(contactList) || contactList.length === 0) {
            return NextResponse.json(
              { message: "Contacts array is required for contact messages" },
              { status: 400 }
            );
          }
          
          response = await client.messages.sendContacts({
            phoneNumberId: connection.phoneNumberId,
            to: phoneNumberToUse,
            contacts: contactList,
          });
          waMessageId = response.messages?.[0]?.id;
          messageText = "Contact shared";
          break;

        case "reaction":
          if (!messageId || !emoji) {
            return NextResponse.json(
              { message: "Message ID and emoji are required for reactions" },
              { status: 400 }
            );
          }
          
          response = await client.messages.sendReaction({
            phoneNumberId: connection.phoneNumberId,
            to: phoneNumberToUse,
            reaction: {
              messageId: messageId,
              emoji: emoji,
            },
          });
          waMessageId = response.messages?.[0]?.id;
          messageText = `Reaction: ${emoji}`;
          break;

        case "template":
          if (!templateName) {
            return NextResponse.json(
              { message: "Template name is required for template messages" },
              { status: 400 }
            );
          }
          
          response = await client.messages.sendTemplate({
            phoneNumberId: connection.phoneNumberId,
            to: phoneNumberToUse,
            template: {
              name: templateName,
              language: {
                code: templateLanguage || "en",
              },
              components: templateComponents || [],
            },
          });
          waMessageId = response.messages?.[0]?.id;
          messageText = `Template: ${templateName}`;
          break;

        default:
          return NextResponse.json(
            { message: `Unsupported message type: ${type}` },
            { status: 400 }
          );
      }

      if (!waMessageId) {
        throw new Error("Failed to get message ID from WhatsApp");
      }

    } catch (error: any) {
      console.error("WhatsApp API Error:", error);
      
      // Check for specific WhatsApp API errors
      if (error.response?.data?.error) {
        const metaError = error.response.data.error;
        return NextResponse.json(
          { 
            message: `WhatsApp API Error: ${metaError.message || "Unknown error"}`,
            code: metaError.code,
            details: metaError
          },
          { status: 400 }
        );
      }
      
      throw error;
    }

    // Save message to database
    const newMessageData = await db
      .insert(messages)
      .values({
        connectionId: connectionId,
        contactId: contactIdToUse,
        waMessageId: waMessageId,
        direction: "outbound",
        type: type,
        text: messageText,
        payload: response,
        status: "sent",
      })
      .returning();

    return NextResponse.json(
      { 
        message: "Message sent successfully",
        data: {
          id: newMessageData[0].id,
          waMessageId: waMessageId,
          contactId: contactIdToUse,
          phoneNumber: phoneNumberToUse,
          type: type,
          text: messageText,
          status: "sent",
          createdAt: newMessageData[0].createdAt,
        }
      },
      { status: 200 }
    );

  } catch (error) {
    console.error("Error sending message:", error);
    
    if (error instanceof Error && error.message === "Unauthorized") {
      return NextResponse.json(
        { message: "Unauthorized" },
        { status: 401 }
      );
    }

    return NextResponse.json(
      { message: error instanceof Error ? error.message : "Failed to send message" },
      { status: 500 }
    );
  }
}