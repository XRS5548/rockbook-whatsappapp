// utils/mediaUtils.ts
import { Message } from "../types";

export const parsePayload = (payload: any): any => {
    if (!payload) return {};
    if (typeof payload === 'string') {
        try {
            return JSON.parse(payload);
        } catch {
            return {};
        }
    }
    return payload;
};

export const getMediaId = (payload: any): string | null => {
    const parsed = parsePayload(payload);
    if (!parsed) return null;

    if (parsed.image?.id) return parsed.image.id;
    if (parsed.video?.id) return parsed.video.id;
    if (parsed.document?.id) return parsed.document.id;
    if (parsed.audio?.id) return parsed.audio.id;
    if (parsed.sticker?.id) return parsed.sticker.id;

    if (typeof parsed === 'string' && /^\d+$/.test(parsed)) {
        return parsed;
    }
    if (parsed.id && /^\d+$/.test(parsed.id)) {
        return parsed.id;
    }

    return null;
};

export const getDisplayText = (message: Message): string => {
    if (message.text) return message.text;

    const payload = parsePayload(message.payload);
    if (!payload) return '';

    if (payload.text?.body) return payload.text.body;
    if (payload.caption) return payload.caption;
    if (payload.button?.text) return payload.button.text;
    if (payload.interactive?.button_reply?.title) return payload.interactive.button_reply.title;
    if (payload.interactive?.list_reply?.title) return payload.interactive.list_reply.title;
    if (payload.location?.name) return payload.location.name;

    return '';
};

export const hasMedia = (message: Message): boolean => {
    const payload = parsePayload(message.payload);
    if (!payload) return false;

    return !!(payload.mediaUrl || payload.url || payload.image || payload.video ||
        payload.document || payload.audio || payload.sticker || payload.kapso?.mediaUrl);
};

export const getFilename = (payload: any): string => {
    const parsed = parsePayload(payload);
    if (parsed.filename) return parsed.filename;
    if (parsed.document?.filename) return parsed.document.filename;
    return "Document";
};

// Add this function - it was missing
export const isMediaMessage = (message: Message): boolean => {
    const mediaTypes = ['image', 'video', 'audio', 'document', 'sticker'];
    if (message.type && mediaTypes.includes(message.type)) {
        return true;
    }
    
    const payload = parsePayload(message.payload);
    if (!payload) return false;
    
    // Check if payload has any media property
    return !!(payload.image || payload.video || payload.audio || 
              payload.document || payload.sticker || payload.mediaUrl);
};

// Add this function - gets message type
export const getMessageType = (message: Message): string => {
    if (message.type) return message.type;
    
    const payload = parsePayload(message.payload);
    if (!payload) return 'text';
    
    if (payload.image) return 'image';
    if (payload.video) return 'video';
    if (payload.audio) return 'audio';
    if (payload.document) return 'document';
    if (payload.sticker) return 'sticker';
    if (payload.location) return 'location';
    if (payload.contacts) return 'contact';
    if (payload.interactive) return 'interactive';
    if (payload.button) return 'button';
    if (payload.template) return 'template';
    
    return 'text';
};

// Add this function - gets preview text for any message
export const getMessagePreview = (message: Message): string => {
    if (message.text) return message.text;
    
    const payload = parsePayload(message.payload);
    if (!payload) return '';

    if (payload.caption) return payload.caption;
    if (payload.text?.body) return payload.text.body;
    if (payload.button?.text) return payload.button.text;
    if (payload.interactive?.button_reply?.title) return payload.interactive.button_reply.title;
    if (payload.interactive?.list_reply?.title) return payload.interactive.list_reply.title;
    if (payload.location?.name) return `📍 ${payload.location.name}`;
    if (payload.contacts?.length > 0) return `👤 ${payload.contacts[0].name?.first_name || 'Contact'}`;
    
    const type = getMessageType(message);
    if (type === 'image') return '📷 Photo';
    if (type === 'video') return '🎥 Video';
    if (type === 'audio') return '🎵 Audio';
    if (type === 'document') return `📄 ${getFilename(payload)}`;
    if (type === 'sticker') return '🏷️ Sticker';
    if (type === 'location') return '📍 Location';
    if (type === 'contact') return '👤 Contact';
    if (type === 'interactive') return '🔘 Interactive';
    if (type === 'button') return '🔘 Button';
    if (type === 'template') return '📋 Template';
    
    return '';
};