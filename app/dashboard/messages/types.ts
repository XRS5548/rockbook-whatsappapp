// types/index.ts
export interface Contact {
    id: string;
    phoneNumber: string;
    name: string | null;
    createdAt: string;
    lastMessage?: Message;
    unreadCount?: number;
}

export interface Message {
    id: string;
    waMessageId: string;
    direction: "inbound" | "outbound";
    type: string;
    text: string | null;
    payload: any;
    status: "sent" | "delivered" | "read" | "failed";
    createdAt: string;
}

export interface WhatsAppAccount {
    id: string;
    phoneNumberId: string;
    isActive: boolean;
}

export interface MediaFile {
    file: File;
    type: string;
    preview: string;
    progress: number;
}

export interface LocationData {
    latitude: string;
    longitude: string;
    name: string;
    address: string;
}

export interface TemplateData {
    name: string;
    language: string;
    components: any[];
}