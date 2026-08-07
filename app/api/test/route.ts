import { WhatsAppClient } from "@kapso/whatsapp-cloud-api";
import { NextRequest, NextResponse } from "next/server";

export async function GET(request: NextRequest) {

    const messageid = "wamid.HBgMOTE2Mzc4Njk1NTQ4FQIAEhggQUNCMDJEQjkxODk4NzQ2ODkyNzdCOUM2MzEzRDE0MDQA"
    const client = new WhatsAppClient({
        accessToken: "EAAY3ylkvza8BRkOTxJ5pjke3Y5cd5oQJgZCLNcgMSk1hdfMugDBuKKTZB8UNFoGXlZAg8OQQFksoHXOFYTDFArwwWx6qZBkRCNbz9WZA43ED7lZBLNkkqJvSHWLnodIDT04ZAeHcodk3srrlOrM9Kz8A42Ukndk9CHaRbcGDF0BqGtJR7kFcrursICCOiNlhxjnJwZDZD",
        // or route via Kapso proxy:
        // baseUrl: "https://api.kapso.ai/meta/whatsapp",
        // kapsoApiKey: process.env.KAPSO_API_KEY,
    });

    const response = client.media.get({
        mediaId:"1456863486503816",
        phoneNumberId:"1155502984306846"
    })
    return NextResponse.json({
        url: (await response).url
    })
}