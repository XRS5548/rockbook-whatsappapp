import { normalizeWebhook, verifySignature } from "@kapso/whatsapp-cloud-api/server";
import { NextResponse } from "next/server";

// 1. GET Handler - Meta jab Webhook verify karega tab ye run hoga
export async function GET(req: Request) {
  const { searchParams } = new URL(req.url);
  const mode = searchParams.get("hub.mode");
  const token = searchParams.get("hub.verify_token");
  const challenge = searchParams.get("hub.challenge");

  const VERIFY_TOKEN = process.env.WEBHOOK_VERIFY_TOKEN;

  if (mode === "subscribe" && token === VERIFY_TOKEN) {
    // Agar token match hota hai, toh Meta ko challenge return karna zaroori hai
    return new NextResponse(challenge, { status: 200 });
  }

  return new NextResponse("Forbidden", { status: 403 });
}

// 2. POST Handler - Jab koi WhatsApp message bhejega tab ye run hoga
export async function POST(req: Request) {
  try {
    // Next.js mein raw body ko text ke form mein read karte hain
    const rawBodyText = await req.text();
    const signatureHeader = req.headers.get("x-hub-signature-256") || "";

    // Signature verify karna taaki pata chale request Meta se hi aayi hai
    const ok = verifySignature({
      appSecret: process.env.META_APP_SECRET!,
      rawBody: Buffer.from(rawBodyText, "utf8"), 
      signatureHeader: signatureHeader,
    });

    if (!ok) {
      return new NextResponse("Unauthorized", { status: 401 });
    }

    // String ko JSON mein convert karna
    const payload = JSON.parse(rawBodyText);
    
    // Payload ko events mein normalize karna
    const events = normalizeWebhook(payload);

    // Messages ko handle karein
    if (events.messages) {
      events.messages.forEach((message) => {
        console.log("Naya Message Aaya:", message);
        // Yahan aap apna database logic ya auto-reply logic likh sakte hain
      });
    }

    // Delivery/Read receipts ko handle karein
    if (events.statuses) {
      events.statuses.forEach((status) => {
        console.log("Message Status Update:", status);
      });
    }

    // Calls ko handle karein
    if (events.calls) {
      events.calls.forEach((call) => {
        console.log("Call Event:", call);
      });
    }

    // Meta ko 200 OK bhejna zaroori hai, warna wo messages bhejna band kar dega
    return new NextResponse("OK", { status: 200 });
    
  } catch (error) {
    console.error("Webhook Error:", error);
    return new NextResponse("Internal Server Error", { status: 500 });
  }
}