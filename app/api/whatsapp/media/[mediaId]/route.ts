// app/api/whatsapp/media/[mediaId]/route.ts
import { WhatsAppClient } from "@kapso/whatsapp-cloud-api";
import { NextRequest, NextResponse } from "next/server";
import { db } from "@/db";
import { whatsappConnections } from "@/db/schema";
import { eq, and } from "drizzle-orm";
import { cookies } from "next/headers";
import jwt from "jsonwebtoken";

const JWT_SECRET = process.env.JWT_SECRET || "your-secret-key-here";

async function getUserIdFromToken(): Promise<string> {
    // FIX 1: Properly await cookies() for Next.js 14/15 compatibility
    const cookieStore = await cookies();
    const token = cookieStore.get("auth_token")?.value;
    
    if (!token) throw new Error("Unauthorized");
    
    try {
        const decoded = jwt.verify(token, JWT_SECRET) as { userId: string };
        return decoded.userId;
    } catch (error) {
        throw new Error("Invalid token");
    }
}

export async function GET(
    request: NextRequest,
    // FIX 2: params is a Promise in newer Next.js versions
    { params }: { params: Promise<{ mediaId: string }> } 
) {
    try {
        const { mediaId } = await params;
        const { searchParams } = new URL(request.url);
        const connectionId = searchParams.get("connectionId");

        if (!mediaId) {
            return new NextResponse("Media ID is required", { status: 400 });
        }

        if (!connectionId) {
            return new NextResponse("connectionId is required", { status: 400 });
        }

        let userId;
        try {
            userId = await getUserIdFromToken();
        } catch (error) {
            return new NextResponse("Unauthorized", { status: 401 });
        }

        const [conn] = await db
            .select()
            .from(whatsappConnections)
            .where(
                and(
                    eq(whatsappConnections.id, connectionId),
                    eq(whatsappConnections.userId, userId)
                )
            )
            .limit(1);

        if (!conn || !conn.isActive) {
            return new NextResponse("Connection not found or unauthorized", { status: 403 });
        }

        // Initialize WhatsApp client
        const client = new WhatsAppClient({
            accessToken: conn.accessToken,
        });

        try {
            // First, get media metadata
            const metadata = await client.media.get({
                mediaId: mediaId,
                phoneNumberId: conn.phoneNumberId,
            });

            // FIX 3: If metadata has a URL, REDIRECT the user. Do not send JSON!
            // Browser will automatically follow this redirect and load the image/file.
            if (metadata.url) {
                return NextResponse.redirect(metadata.url);
            }

            // FIX 4: Use 'as: "response"' to get a ready-to-send Web Response
            const response = await client.media.download({
                mediaId: mediaId,
                phoneNumberId: conn.phoneNumberId,
                as: "response" 
            });

            // Forward the exact response from Meta to the frontend
            return response as Response;

        } catch (error: any) {
            console.error("Error fetching media from WhatsApp:", error);
            
            if (error.message?.includes("invalid") || error.message?.includes("not found")) {
                return new NextResponse("Media not found or expired", { status: 404 });
            }
            
            if (error.message?.includes("token") || error.message?.includes("access")) {
                return new NextResponse("Access token is invalid", { status: 401 });
            }
            
            return new NextResponse("Failed to fetch media", { status: 500 });
        }

    } catch (error) {
        console.error("Media API Error:", error);
        return new NextResponse("Internal server error", { status: 500 });
    }
}