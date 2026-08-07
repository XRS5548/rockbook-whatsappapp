import { normalizeWebhook, verifySignature } from "@kapso/whatsapp-cloud-api/server";
import { NextRequest, NextResponse } from "next/server";
import { db } from "@/db";
import { whatsappConnections, messages, contacts } from "@/db/schema";
import { eq } from "drizzle-orm";

// Fix: Properly type the params
export async function GET(
   request: NextRequest, 
  { params }: { params: Promise<{ verifyToken: string }> }
) {
    try {
        const { searchParams } = new URL(request.url);
        const mode = searchParams.get("hub.mode");
        const token = searchParams.get("hub.verify_token");
        const challenge = searchParams.get("hub.challenge");

        const verifyToken = (await params).verifyToken;

        // Verify the token matches the one stored in database
        const [connection] = await db
            .select()
            .from(whatsappConnections)
            .where(eq(whatsappConnections.verifyToken, verifyToken))
            .limit(1);

        if (!connection) {
            return new NextResponse("Invalid verify token", { status: 403 });
        }

        if (mode === "subscribe" && token === verifyToken) {
            return new NextResponse(challenge, { status: 200 });
        }

        return new NextResponse("Forbidden", { status: 403 });
    } catch (error) {
        console.error("Webhook GET Error:", error);
        return new NextResponse("Internal Server Error", { status: 500 });
    }
}

export async function POST(
    request: NextRequest,
    { params }: { params: Promise<{ verifyToken: string }> }
) {
    try {
        const verifyToken = (await params).verifyToken;

        // Get the connection for this verify token
        const [connection] = await db
            .select()
            .from(whatsappConnections)
            .where(eq(whatsappConnections.verifyToken, verifyToken))
            .limit(1);

        if (!connection) {
            return new NextResponse("Invalid verify token", { status: 403 });
        }

        // Check if connection is active
        if (!connection.isActive) {
            return new NextResponse("Connection is inactive", { status: 403 });
        }

        // Read raw body
        const rawBodyText = await request.text();
        const signatureHeader = request.headers.get("x-hub-signature-256") || "";

        // Verify signature using the app secret from this connection
        const ok = verifySignature({
            appSecret: connection.appSecret,
            rawBody: Buffer.from(rawBodyText, "utf8"),
            signatureHeader: signatureHeader,
        });

        if (!ok) {
            console.error("Signature verification failed for connection:", connection.id);
            return new NextResponse("Unauthorized", { status: 401 });
        }

        // Parse payload
        const payload = JSON.parse(rawBodyText);
        const events = normalizeWebhook(payload);

        // Handle messages
        if (events.messages && events.messages.length > 0) {
            for (const message of events.messages) {
                try {
                    // Find or create contact
                    if (!message.from) {
                        throw new Error("Message 'from' phone number is missing");
                        // Ya fir aap yahan se early return bhi kar sakte hain: return;
                    }

                    // Ab TypeScript ko pata hai ki message.from 100% string hai
                    const [existingContact] = await db
                        .select()
                        .from(contacts)
                        .where(eq(contacts.phoneNumber, message.from))
                        .limit(1);

                    let contactId: string;

                    if (existingContact) {
                        contactId = existingContact.id;
                    } else {
                        const [newContact] = await db
                            .insert(contacts)
                            .values({
                                connectionId: connection.id,
                                phoneNumber: message.from,
                                name: message.from,
                            })
                            .returning({ id: contacts.id });

                        contactId = newContact.id;
                    }

                    // Save message to database
                    await db.insert(messages).values({
                        connectionId: connection.id,
                        contactId: contactId,
                        waMessageId: message.id,
                        direction: "inbound",
                        type: message.type || "text",
                        text: message.text?.body || null,
                        payload: message as any,
                        status: "delivered",
                    });

                    console.log(`📩 Message from ${message.from}:`, message.text?.body);
                } catch (error) {
                    console.error("Error processing message:", error);
                }
            }
        }

        // Handle status updates
        if (events.statuses && events.statuses.length > 0) {
            for (const status of events.statuses) {
                try {
                    // Update message status in database
                    await db
                        .update(messages)
                        .set({
                            status: status.status as any,
                        })
                        .where(eq(messages.waMessageId, status.id));

                    console.log(`📊 Status update for ${status.id}: ${status.status}`);
                } catch (error) {
                    console.error("Error updating status:", error);
                }
            }
        }

        // Handle calls
        if (events.calls && events.calls.length > 0) {
            for (const call of events.calls) {
                console.log(`📞 Call event:`, call);
                // Handle call events as needed
            }
        }

        return new NextResponse("OK", { status: 200 });
    } catch (error) {
        console.error("Webhook POST Error:", error);
        return new NextResponse("Internal Server Error", { status: 500 });
    }
}