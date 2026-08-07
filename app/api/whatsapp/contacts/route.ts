import { NextRequest, NextResponse } from "next/server";
import { db } from "@/db";
import { contacts, messages, whatsappConnections } from "@/db/schema";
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
        const connectionId = searchParams.get("connectionId");

        let contactsList = [];

        if (connectionId) {
            // Get contacts for specific connection
            const result = await db
                .select()
                .from(contacts)
                .where(eq(contacts.connectionId, connectionId));

            contactsList = result;
        } else {
            // Get all contacts for all user's connections
            const result = await db
                .select()
                .from(contacts)
                .innerJoin(
                    whatsappConnections,
                    eq(contacts.connectionId, whatsappConnections.id)
                )
                .where(eq(whatsappConnections.userId, userId));

            // Extract only the contact data from the joined result
            contactsList = result.map(row => row.contacts);
        }

        // Get last message for each contact
        const contactsWithLastMessage = await Promise.all(
            contactsList.map(async (contact) => {
                // Fetch last message for this contact
                const lastMessages = await db
                    .select()
                    .from(messages)
                    .where(eq(messages.contactId, contact.id))
                    .orderBy(desc(messages.createdAt)) // <--- Yahan change kiya hai
                    .limit(1);

                return {
                    ...contact,
                    lastMessage: lastMessages[0] || null,
                    unreadCount: 0,
                };
            })
        );

        return NextResponse.json({
            contacts: contactsWithLastMessage
        });
    } catch (error) {
        console.error("Error fetching contacts:", error);
        return NextResponse.json(
            { message: "Failed to fetch contacts" },
            { status: 500 }
        );
    }
}

export async function POST(request: NextRequest) {
    try {
        const userId = await getUserIdFromToken();
        const { connectionId, phoneNumber, name } = await request.json();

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
                { message: "Connection not found" },
                { status: 404 }
            );
        }

        // Check if contact already exists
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
            return NextResponse.json(
                { message: "Contact already exists", contact: existingContactData[0] },
                { status: 409 }
            );
        }

        const newContactData = await db
            .insert(contacts)
            .values({
                connectionId,
                phoneNumber,
                name: name || null,
            })
            .returning();

        return NextResponse.json(
            { message: "Contact created", contact: newContactData[0] },
            { status: 201 }
        );
    } catch (error) {
        console.error("Error creating contact:", error);
        return NextResponse.json(
            { message: "Failed to create contact" },
            { status: 500 }
        );
    }
}