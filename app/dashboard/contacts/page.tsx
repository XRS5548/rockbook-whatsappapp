"use client";

import { useState, useEffect, useRef, useCallback } from "react";
import {
    Search,
    Send,
    Phone,
    MoreVertical,
    Image as ImageIcon,
    Paperclip,
    Smile,
    Loader2,
    Check,
    CheckCheck,
    Clock,
    Users,
    MessageSquare,
    File,
    Video,
    Music,
    MapPin,
    X
} from "lucide-react";
import { format } from "date-fns";

import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { ScrollArea } from "@/components/ui/scroll-area";
import { Avatar, AvatarFallback } from "@/components/ui/avatar";
import { Badge } from "@/components/ui/badge";
import {
    DropdownMenu,
    DropdownMenuContent,
    DropdownMenuItem,
    DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import {
    Dialog,
    DialogContent,
    DialogDescription,
    DialogFooter,
    DialogHeader,
    DialogTitle,
} from "@/components/ui/dialog";
import { Label } from "@/components/ui/label";
import { toast } from "sonner";

interface Contact {
    id: string;
    phoneNumber: string;
    name: string | null;
    createdAt: string;
    lastMessage?: Message;
    unreadCount?: number;
}

interface Message {
    id: string;
    waMessageId: string;
    direction: "inbound" | "outbound";
    type: string;
    text: string | null;
    payload: any;
    status: "sent" | "delivered" | "read" | "failed";
    createdAt: string;
}

interface WhatsAppAccount {
    id: string;
    phoneNumberId: string;
    isActive: boolean;
}

interface MediaFile {
    file: File;
    type: string;
    preview: string;
    progress: number;
}

export default function ContactsPage() {
    const [contacts, setContacts] = useState<Contact[]>([]);
    const [selectedContact, setSelectedContact] = useState<Contact | null>(null);
    const [messages, setMessages] = useState<Message[]>([]);
    const [accounts, setAccounts] = useState<WhatsAppAccount[]>([]);
    const [selectedAccount, setSelectedAccount] = useState<string>("");
    const [searchQuery, setSearchQuery] = useState("");
    const [messageInput, setMessageInput] = useState("");
    const [isLoading, setIsLoading] = useState(true);
    const [isSending, setIsSending] = useState(false);
    const [isMessagesLoading, setIsMessagesLoading] = useState(false);
    const [showNewChatDialog, setShowNewChatDialog] = useState(false);
    const [showMediaDialog, setShowMediaDialog] = useState(false);
    const [newChatPhone, setNewChatPhone] = useState("");
    const [newChatName, setNewChatName] = useState("");
    const [mediaFiles, setMediaFiles] = useState<MediaFile[]>([]);
    const [mediaCaption, setMediaCaption] = useState("");
    const [mediaType, setMediaType] = useState<string>("image");
    const [locationData, setLocationData] = useState({
        latitude: "",
        longitude: "",
        name: "",
        address: "",
    });
    const [showLocationDialog, setShowLocationDialog] = useState(false);
    const [showTemplateDialog, setShowTemplateDialog] = useState(false);
    const [templateData, setTemplateData] = useState({
        name: "",
        language: "en",
        components: [] as any[],
    });
    const [expandedImage, setExpandedImage] = useState<string | null>(null);
    
    // State for media loading and caching
    const [mediaUrls, setMediaUrls] = useState<Record<string, string>>({});
    const [mediaLoading, setMediaLoading] = useState<Record<string, boolean>>({});

    const messagesEndRef = useRef<HTMLDivElement>(null);
    const inputRef = useRef<HTMLInputElement>(null);
    const fileInputRef = useRef<HTMLInputElement>(null);

    // Helper function to safely parse payload
    const parsePayload = (payload: any): any => {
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

    // Extract media ID from payload
    const getMediaId = (payload: any): string | null => {
        const parsed = parsePayload(payload);
        if (!parsed) return null;
        
        // Check for media IDs in various formats
        if (parsed.image?.id) return parsed.image.id;
        if (parsed.video?.id) return parsed.video.id;
        if (parsed.document?.id) return parsed.document.id;
        if (parsed.audio?.id) return parsed.audio.id;
        if (parsed.sticker?.id) return parsed.sticker.id;
        
        // Direct media ID (numeric string)
        if (typeof parsed === 'string' && /^\d+$/.test(parsed)) {
            return parsed;
        }
        if (parsed.id && /^\d+$/.test(parsed.id)) {
            return parsed.id;
        }
        
        return null;
    };

    // Function to fetch media from ID
    const fetchMedia = useCallback(async (mediaId: string, messageId: string) => {
        // Check if already loaded or loading
        if (mediaUrls[messageId] || mediaLoading[messageId]) return;
        
        setMediaLoading(prev => ({ ...prev, [messageId]: true }));
        
        try {
            // Use the media API with connectionId
            const response = await fetch(
                `/api/whatsapp/media/${mediaId}?connectionId=${selectedAccount}`
            );
            
            if (response.ok) {
                // Get the blob from response
                const blob = await response.blob();
                // Create object URL for the blob
                const url = URL.createObjectURL(blob);
                setMediaUrls(prev => ({
                    ...prev,
                    [messageId]: url
                }));
            } else {
                console.error('Failed to fetch media');
            }
        } catch (error) {
            console.error('Error fetching media:', error);
        } finally {
            setMediaLoading(prev => ({ ...prev, [messageId]: false }));
        }
    }, [selectedAccount, mediaUrls, mediaLoading]);

    // Helper to get media URL for a message
    const getMediaUrlForMessage = useCallback((message: Message): string | null => {
        // Check cache first
        if (mediaUrls[message.id]) {
            return mediaUrls[message.id];
        }

        const payload = parsePayload(message.payload);
        if (!payload) return null;

        // 1. Check for direct URLs (outbound messages with Cloudinary URLs)
        if (payload.mediaUrl && typeof payload.mediaUrl === 'string' && payload.mediaUrl.startsWith('http')) {
            return payload.mediaUrl;
        }
        if (payload.url && typeof payload.url === 'string' && payload.url.startsWith('http')) {
            return payload.url;
        }
        if (payload.kapso?.mediaUrl && typeof payload.kapso.mediaUrl === 'string' && payload.kapso.mediaUrl.startsWith('http')) {
            return payload.kapso.mediaUrl;
        }
        
        // Check link properties
        if (payload.image?.link && typeof payload.image.link === 'string' && payload.image.link.startsWith('http')) {
            return payload.image.link;
        }
        if (payload.video?.link && typeof payload.video.link === 'string' && payload.video.link.startsWith('http')) {
            return payload.video.link;
        }
        if (payload.document?.link && typeof payload.document.link === 'string' && payload.document.link.startsWith('http')) {
            return payload.document.link;
        }
        if (payload.audio?.link && typeof payload.audio.link === 'string' && payload.audio.link.startsWith('http')) {
            return payload.audio.link;
        }

        // 2. Check for media ID (inbound messages)
        const mediaId = getMediaId(payload);
        if (mediaId) {
            // Trigger fetch for this media ID
            fetchMedia(mediaId, message.id);
            return null; // Return null while loading
        }

        return null;
    }, [mediaUrls, fetchMedia]);

    // Helper to get display text from payload
    const getDisplayText = (message: Message): string => {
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

    // Helper to check if message has media
    const hasMedia = (message: Message): boolean => {
        const payload = parsePayload(message.payload);
        if (!payload) return false;

        return !!(payload.mediaUrl || payload.url || payload.image || payload.video ||
            payload.document || payload.audio || payload.sticker || payload.kapso?.mediaUrl);
    };

    // Helper to get filename from payload
    const getFilename = (payload: any): string => {
        const parsed = parsePayload(payload);
        if (parsed.filename) return parsed.filename;
        if (parsed.document?.filename) return parsed.document.filename;
        return "Document";
    };

    // Clean up blob URLs when component unmounts
    useEffect(() => {
        return () => {
            Object.values(mediaUrls).forEach(url => {
                if (url.startsWith('blob:')) {
                    URL.revokeObjectURL(url);
                }
            });
        };
    }, [mediaUrls]);

    // Fetch contacts and accounts
    useEffect(() => {
        fetchInitialData();
    }, []);

    // Fetch messages when contact is selected
    useEffect(() => {
        if (selectedContact) {
            fetchMessages(selectedContact.id);
        }
    }, [selectedContact]);

    // Scroll to bottom when messages change
    useEffect(() => {
        scrollToBottom();
    }, [messages]);

    const fetchInitialData = async () => {
        try {
            const [contactsRes, accountsRes] = await Promise.all([
                fetch("/api/whatsapp/contacts"),
                fetch("/api/whatsapp/accounts"),
            ]);

            if (contactsRes.ok) {
                const data = await contactsRes.json();
                setContacts(data.contacts || []);
                if (data.contacts && data.contacts.length > 0) {
                    setSelectedContact(data.contacts[0]);
                }
            }

            if (accountsRes.ok) {
                const data = await accountsRes.json();
                const activeAccounts = (data.accounts || []).filter((a: any) => a.isActive);
                setAccounts(activeAccounts);
                if (activeAccounts.length > 0) {
                    setSelectedAccount(activeAccounts[0].id);
                }
            }
        } catch (error) {
            toast.error("Failed to load data");
        } finally {
            setIsLoading(false);
        }
    };

    const fetchMessages = async (contactId: string) => {
        if (!contactId) return;
        setIsMessagesLoading(true);
        try {
            const response = await fetch(`/api/whatsapp/messages?contactId=${contactId}`);
            if (response.ok) {
                const data = await response.json();
                // Parse any string payloads
                const parsedMessages = (data.messages || []).map((msg: Message) => ({
                    ...msg,
                    payload: typeof msg.payload === 'string' ? JSON.parse(msg.payload) : msg.payload
                }));
                setMessages(parsedMessages);
            }
        } catch (error) {
            toast.error("Failed to load messages");
        } finally {
            setIsMessagesLoading(false);
        }
    };

    const handleSendMessage = async (e: React.FormEvent) => {
        e.preventDefault();
        if (!messageInput.trim() || !selectedContact || !selectedAccount) return;

        await sendMessage({
            type: "text",
            message: messageInput.trim(),
        });
    };

    const sendMessage = async (data: any) => {
        setIsSending(true);
        try {
            const payload = {
                connectionId: selectedAccount,
                contactId: selectedContact?.id,
                phoneNumber: selectedContact?.phoneNumber,
                ...data,
            };

            const response = await fetch("/api/whatsapp/send-message", {
                method: "POST",
                headers: { "Content-Type": "application/json" },
                body: JSON.stringify(payload),
            });

            const result = await response.json();

            if (!response.ok) {
                throw new Error(result.message || "Failed to send message");
            }

            // Add message to list optimistically
            const newMessage: Message = {
                id: result.data?.id || Date.now().toString(),
                waMessageId: result.data?.waMessageId || "",
                direction: "outbound",
                type: data.type || "text",
                text: data.message || data.caption || data.type,
                payload: null,
                status: "sent",
                createdAt: result.data?.createdAt || new Date().toISOString(),
            };

            setMessages(prev => [...prev, newMessage]);
            setMessageInput("");
            setMediaFiles([]);
            setMediaCaption("");
            setShowMediaDialog(false);
            setShowLocationDialog(false);
            setShowTemplateDialog(false);

            // Update last message in contact list
            setContacts(prev => prev.map(c =>
                c.id === selectedContact?.id
                    ? { ...c, lastMessage: newMessage }
                    : c
            ));

            toast.success("Message sent!");
        } catch (error) {
            toast.error(error instanceof Error ? error.message : "Failed to send message");
        } finally {
            setIsSending(false);
            inputRef.current?.focus();
        }
    };

    const handleFileUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
        const files = Array.from(e.target.files || []);
        if (files.length === 0) return;

        const file = files[0];
        const preview = URL.createObjectURL(file);

        let type = "document";
        if (file.type.startsWith("image/")) type = "image";
        else if (file.type.startsWith("video/")) type = "video";
        else if (file.type.startsWith("audio/")) type = "audio";
        else if (file.type === "application/pdf") type = "document";

        setMediaFiles([{
            file,
            type,
            preview,
            progress: 0,
        }]);
        setMediaType(type);
        setShowMediaDialog(true);

        // Reset file input
        if (fileInputRef.current) {
            fileInputRef.current.value = "";
        }
    };

    const handleSendMedia = async () => {
        if (mediaFiles.length === 0) return;

        const mediaFile = mediaFiles[0];

        setIsSending(true);

        try {
            // Step 1: Upload file to Cloudinary
            const formData = new FormData();
            formData.append('file', mediaFile.file);

            const uploadResponse = await fetch('/api/upload', {
                method: 'POST',
                body: formData,
            });

            if (!uploadResponse.ok) {
                const error = await uploadResponse.json();
                throw new Error(error.message || "Failed to upload file");
            }

            const uploadData = await uploadResponse.json();
            const publicUrl = uploadData.url;

            // Step 2: Send message with the public URL
            const payload: any = {
                connectionId: selectedAccount,
                contactId: selectedContact?.id,
                phoneNumber: selectedContact?.phoneNumber,
                type: mediaFile.type,
                mediaUrl: publicUrl,
                caption: mediaCaption || undefined,
            };

            // Add filename for documents
            if (mediaFile.type === "document") {
                payload.filename = mediaFile.file.name;
            }

            const response = await fetch("/api/whatsapp/send-message", {
                method: "POST",
                headers: { "Content-Type": "application/json" },
                body: JSON.stringify(payload),
            });

            const result = await response.json();

            if (!response.ok) {
                throw new Error(result.message || "Failed to send message");
            }

            // Add message to list optimistically
            const newMessage: Message = {
                id: result.data?.id || Date.now().toString(),
                waMessageId: result.data?.waMessageId || "",
                direction: "outbound",
                type: mediaFile.type,
                text: mediaCaption || `${mediaFile.type} sent`,
                payload: null,
                status: "sent",
                createdAt: result.data?.createdAt || new Date().toISOString(),
            };

            setMessages(prev => [...prev, newMessage]);

            // Update last message in contact list
            setContacts(prev => prev.map(c =>
                c.id === selectedContact?.id
                    ? { ...c, lastMessage: newMessage }
                    : c
            ));

            toast.success(`${mediaFile.type} sent successfully!`);

            // Clear media
            setMediaFiles([]);
            setMediaCaption("");
            setShowMediaDialog(false);

        } catch (error) {
            toast.error(error instanceof Error ? error.message : "Failed to send media");
        } finally {
            setIsSending(false);
        }
    };

    const handleSendLocation = async () => {
        if (!locationData.latitude || !locationData.longitude) {
            toast.error("Latitude and longitude are required");
            return;
        }

        await sendMessage({
            type: "location",
            latitude: parseFloat(locationData.latitude),
            longitude: parseFloat(locationData.longitude),
            locationName: locationData.name || undefined,
            locationAddress: locationData.address || undefined,
        });
    };

    const handleSendTemplate = async () => {
        if (!templateData.name) {
            toast.error("Template name is required");
            return;
        }

        await sendMessage({
            type: "template",
            templateName: templateData.name,
            templateLanguage: templateData.language,
            templateComponents: templateData.components,
        });
    };

    const scrollToBottom = () => {
        messagesEndRef.current?.scrollIntoView({ behavior: "smooth" });
    };

    const getStatusIcon = (status: string) => {
        switch (status) {
            case "sent":
                return <Check className="h-3 w-3" />;
            case "delivered":
                return <CheckCheck className="h-3 w-3" />;
            case "read":
                return <CheckCheck className="h-3 w-3 text-blue-500" />;
            case "failed":
                return <Clock className="h-3 w-3 text-red-500" />;
            default:
                return null;
        }
    };

    const getInitials = (name: string | null, phone: string) => {
        if (name) {
            return name.split(" ").map(n => n[0]).join("").toUpperCase().slice(0, 2);
        }
        if (phone) {
            return phone.slice(-4);
        }
        return "??";
    };

    const getDisplayName = (contact: Contact) => {
        if (!contact) return "Unknown";
        if (contact.name) return contact.name;
        if (contact.phoneNumber) return contact.phoneNumber;
        return "Unknown";
    };

    const formatTimestamp = (timestamp: string) => {
        if (!timestamp) return "";
        try {
            const date = new Date(timestamp);
            const now = new Date();
            if (date.toDateString() === now.toDateString()) {
                return format(date, "hh:mm a");
            }
            return format(date, "MMM d, hh:mm a");
        } catch (error) {
            return "";
        }
    };

    const getMessageTypeIcon = (type: string) => {
        switch (type) {
            case "image":
                return <ImageIcon className="h-4 w-4" />;
            case "video":
                return <Video className="h-4 w-4" />;
            case "audio":
                return <Music className="h-4 w-4" />;
            case "document":
                return <File className="h-4 w-4" />;
            case "location":
                return <MapPin className="h-4 w-4" />;
            default:
                return null;
        }
    };

    const filteredContacts = contacts.filter(contact => {
        if (!contact) return false;
        const displayName = getDisplayName(contact);
        const phoneNumber = contact.phoneNumber || "";
        const query = searchQuery.toLowerCase();
        return displayName.toLowerCase().includes(query) ||
            phoneNumber.includes(query);
    });

    const handleNewChat = async () => {
        if (!newChatPhone || !selectedAccount) {
            toast.error("Phone number and account are required");
            return;
        }

        try {
            const response = await fetch("/api/whatsapp/contacts", {
                method: "POST",
                headers: { "Content-Type": "application/json" },
                body: JSON.stringify({
                    connectionId: selectedAccount,
                    phoneNumber: newChatPhone,
                    name: newChatName || undefined,
                }),
            });

            if (!response.ok) {
                const error = await response.json();
                throw new Error(error.message || "Failed to create contact");
            }

            const data = await response.json();
            setContacts(prev => [data.contact, ...prev]);
            setSelectedContact(data.contact);
            setShowNewChatDialog(false);
            setNewChatPhone("");
            setNewChatName("");
            toast.success("Contact added!");
        } catch (error) {
            toast.error(error instanceof Error ? error.message : "Failed to create contact");
        }
    };

    if (isLoading) {
        return (
            <div className="flex items-center justify-center h-[600px]">
                <Loader2 className="h-8 w-8 animate-spin text-muted-foreground" />
            </div>
        );
    }

    return (
        <div className="flex h-[calc(100vh-120px)] overflow-hidden">
            {/* Left Sidebar - Contacts */}
            <div className="w-96 border-r bg-muted/10 flex flex-col">
                {/* Header */}
                <div className="p-4 border-b bg-background">
                    <div className="flex items-center justify-between mb-4">
                        <h2 className="text-lg font-semibold">Chats</h2>
                        <div className="flex gap-2">
                            <Button
                                variant="outline"
                                size="sm"
                                onClick={() => setShowNewChatDialog(true)}
                            >
                                <Users className="h-4 w-4 mr-1" />
                                New Chat
                            </Button>
                        </div>
                    </div>
                    <div className="relative">
                        <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
                        <Input
                            placeholder="Search contacts..."
                            value={searchQuery}
                            onChange={(e) => setSearchQuery(e.target.value)}
                            className="pl-9"
                        />
                    </div>
                </div>

                {/* Contact List */}
                <ScrollArea className="flex-1">
                    {filteredContacts.length === 0 ? (
                        <div className="flex flex-col items-center justify-center h-64 text-muted-foreground">
                            <MessageSquare className="h-12 w-12 mb-4 opacity-20" />
                            <p className="text-sm">No contacts found</p>
                            <p className="text-xs">Start a new chat to begin</p>
                        </div>
                    ) : (
                        <div className="divide-y">
                            {filteredContacts.map((contact) => (
                                <button
                                    key={contact.id}
                                    className={`w-full p-4 text-left hover:bg-muted/50 transition-colors ${selectedContact?.id === contact.id ? "bg-muted" : ""
                                        }`}
                                    onClick={() => {
                                        setSelectedContact(contact);
                                        fetchMessages(contact.id);
                                    }}
                                >
                                    <div className="flex items-center gap-3">
                                        <Avatar>
                                            <AvatarFallback className="bg-primary/10 text-primary">
                                                {getInitials(contact.name, contact.phoneNumber)}
                                            </AvatarFallback>
                                        </Avatar>
                                        <div className="flex-1 min-w-0">
                                            <div className="flex items-center justify-between">
                                                <p className="font-medium truncate">
                                                    {getDisplayName(contact)}
                                                </p>
                                                {contact.lastMessage && (
                                                    <span className="text-xs text-muted-foreground">
                                                        {formatTimestamp(contact.lastMessage.createdAt)}
                                                    </span>
                                                )}
                                            </div>
                                            <div className="flex items-center gap-2">
                                                {contact.lastMessage && contact.lastMessage.type !== "text" && (
                                                    <span className="text-xs text-muted-foreground">
                                                        {getMessageTypeIcon(contact.lastMessage.type)}
                                                    </span>
                                                )}
                                                <p className="text-sm text-muted-foreground truncate">
                                                    {contact.lastMessage?.text || "No messages yet"}
                                                </p>
                                                {contact.unreadCount && contact.unreadCount > 0 && (
                                                    <Badge variant="default" className="ml-auto">
                                                        {contact.unreadCount}
                                                    </Badge>
                                                )}
                                            </div>
                                        </div>
                                    </div>
                                </button>
                            ))}
                        </div>
                    )}
                </ScrollArea>
            </div>

            {/* Center - Chat Area */}
            {selectedContact ? (
                <div className="flex-1 flex flex-col bg-background">
                    {/* Chat Header */}
                    <div className="p-4 border-b bg-muted/5 flex items-center justify-between">
                        <div className="flex items-center gap-3">
                            <Avatar>
                                <AvatarFallback className="bg-primary/10 text-primary">
                                    {getInitials(selectedContact.name, selectedContact.phoneNumber)}
                                </AvatarFallback>
                            </Avatar>
                            <div>
                                <p className="font-semibold">{getDisplayName(selectedContact)}</p>
                                <p className="text-xs text-muted-foreground">
                                    {selectedContact.phoneNumber}
                                </p>
                            </div>
                        </div>
                        <div className="flex gap-1">
                            <Button variant="ghost" size="icon">
                                <Phone className="h-4 w-4" />
                            </Button>
                            <DropdownMenu>
                                <DropdownMenuTrigger >
                                    <Button variant="ghost" size="icon">
                                        <MoreVertical className="h-4 w-4" />
                                    </Button>
                                </DropdownMenuTrigger>
                                <DropdownMenuContent align="end">
                                    <DropdownMenuItem>View Profile</DropdownMenuItem>
                                    <DropdownMenuItem>Clear Chat</DropdownMenuItem>
                                    <DropdownMenuItem className="text-destructive">Block</DropdownMenuItem>
                                </DropdownMenuContent>
                            </DropdownMenu>
                        </div>
                    </div>

                    {/* Messages */}
                    <ScrollArea className="flex-1 p-4 bg-muted/5">
                        {isMessagesLoading ? (
                            <div className="flex items-center justify-center h-full">
                                <Loader2 className="h-6 w-6 animate-spin text-muted-foreground" />
                            </div>
                        ) : messages.length === 0 ? (
                            <div className="flex flex-col items-center justify-center h-full text-muted-foreground">
                                <MessageSquare className="h-16 w-16 mb-4 opacity-20" />
                                <p className="text-sm">No messages yet</p>
                                <p className="text-xs">Send a message to start the conversation</p>
                            </div>
                        ) : (
                            <div className="space-y-2">
                                {messages.map((message) => {
                                    const isInbound = message.direction === "inbound";
                                    const mediaUrl = getMediaUrlForMessage(message);
                                    const displayText = getDisplayText(message);
                                    const isMediaMessage = ['image', 'video', 'audio', 'document', 'sticker'].includes(message.type);
                                    const hasMediaContent = hasMedia(message);
                                    const isLoadingMedia = mediaLoading[message.id];

                                    return (
                                        <div
                                            key={message.id}
                                            className={`flex ${isInbound ? "justify-start" : "justify-end"}`}
                                        >
                                            <div
                                                className={`max-w-[70%] rounded-lg p-3 ${isInbound
                                                    ? "bg-muted"
                                                    : "bg-primary text-primary-foreground"
                                                    }`}
                                            >
                                                {/* Display media content */}
                                                {isMediaMessage && hasMediaContent && (
                                                    <div className="mb-2">
                                                        {isLoadingMedia ? (
                                                            <div className="flex items-center gap-2 p-2">
                                                                <Loader2 className="h-4 w-4 animate-spin" />
                                                                <span className="text-sm">Loading media...</span>
                                                            </div>
                                                        ) : mediaUrl ? (
                                                            <>
                                                                {message.type === "image" && (
                                                                    <div>
                                                                        <img
                                                                            src={mediaUrl}
                                                                            alt={displayText || "Image"}
                                                                            className="max-w-full rounded-lg max-h-64 object-contain cursor-pointer hover:opacity-90 transition-opacity"
                                                                            onClick={() => setExpandedImage(mediaUrl)}
                                                                            onError={(e) => {
                                                                                (e.target as HTMLImageElement).style.display = 'none';
                                                                            }}
                                                                        />
                                                                        {displayText && (
                                                                            <p className="text-sm mt-1">{displayText}</p>
                                                                        )}
                                                                    </div>
                                                                )}
                                                                {message.type === "video" && (
                                                                    <div>
                                                                        <video
                                                                            src={mediaUrl}
                                                                            controls
                                                                            className="max-w-full rounded-lg max-h-64"
                                                                        />
                                                                        {displayText && (
                                                                            <p className="text-sm mt-1">{displayText}</p>
                                                                        )}
                                                                    </div>
                                                                )}
                                                                {message.type === "audio" && (
                                                                    <div>
                                                                        <audio
                                                                            src={mediaUrl}
                                                                            controls
                                                                            className="w-full"
                                                                        />
                                                                        {displayText && (
                                                                            <p className="text-sm mt-1">{displayText}</p>
                                                                        )}
                                                                    </div>
                                                                )}
                                                                {message.type === "document" && (
                                                                    <a
                                                                        href={mediaUrl}
                                                                        target="_blank"
                                                                        rel="noopener noreferrer"
                                                                        className="flex items-center gap-3 p-2 bg-background/10 rounded-lg hover:bg-background/20 transition-colors"
                                                                    >
                                                                        <File className="h-8 w-8" />
                                                                        <div>
                                                                            <p className="text-sm font-medium">
                                                                                {getFilename(message.payload)}
                                                                            </p>
                                                                            {displayText && (
                                                                                <p className="text-xs opacity-70">{displayText}</p>
                                                                            )}
                                                                        </div>
                                                                    </a>
                                                                )}
                                                                {message.type === "sticker" && (
                                                                    <img
                                                                        src={mediaUrl}
                                                                        alt="Sticker"
                                                                        className="max-w-full rounded-lg max-h-32 object-contain"
                                                                    />
                                                                )}
                                                            </>
                                                        ) : (
                                                            <div className="text-sm text-muted-foreground p-2">
                                                                📷 {message.type.charAt(0).toUpperCase() + message.type.slice(1)}
                                                            </div>
                                                        )}
                                                    </div>
                                                )}

                                                {/* Display text content for text messages */}
                                                {message.type === "text" && displayText && (
                                                    <p className="text-sm whitespace-pre-wrap">{displayText}</p>
                                                )}

                                                {/* Display text for media messages that had no media URL */}
                                                {isMediaMessage && !mediaUrl && displayText && !isLoadingMedia && (
                                                    <p className="text-sm whitespace-pre-wrap">{displayText}</p>
                                                )}

                                                {/* Display location messages */}
                                                {message.type === "location" && message.payload && (
                                                    <div className="flex items-center gap-2">
                                                        <MapPin className="h-4 w-4" />
                                                        <div>
                                                            {parsePayload(message.payload).name && (
                                                                <p className="font-medium">{parsePayload(message.payload).name}</p>
                                                            )}
                                                            {parsePayload(message.payload).address && (
                                                                <p className="text-sm opacity-70">{parsePayload(message.payload).address}</p>
                                                            )}
                                                            {parsePayload(message.payload).latitude && parsePayload(message.payload).longitude && (
                                                                <p className="text-xs opacity-60">
                                                                    {parsePayload(message.payload).latitude}, {parsePayload(message.payload).longitude}
                                                                </p>
                                                            )}
                                                        </div>
                                                    </div>
                                                )}

                                                {/* Display template messages */}
                                                {message.type === "template" && (
                                                    <div className="flex items-center gap-2">
                                                        <MessageSquare className="h-4 w-4" />
                                                        <span>Template: {parsePayload(message.payload).templateName || "Unknown"}</span>
                                                    </div>
                                                )}

                                                {/* Message metadata */}
                                                <div className="flex items-center justify-end gap-1 mt-1">
                                                    <span className="text-[10px] opacity-70">
                                                        {formatTimestamp(message.createdAt)}
                                                    </span>
                                                    {!isInbound && getStatusIcon(message.status)}
                                                </div>
                                            </div>
                                        </div>
                                    );
                                })}
                                <div ref={messagesEndRef} />
                            </div>
                        )}
                    </ScrollArea>

                    {/* Message Input */}
                    <form onSubmit={handleSendMessage} className="p-4 border-t bg-background">
                        <div className="flex gap-2">
                            <div className="flex-1 relative">
                                <Input
                                    ref={inputRef}
                                    placeholder="Type a message..."
                                    value={messageInput}
                                    onChange={(e) => setMessageInput(e.target.value)}
                                    disabled={isSending || !selectedAccount}
                                    className="pr-24"
                                />
                                <div className="absolute right-2 top-1/2 -translate-y-1/2 flex gap-1">
                                    <DropdownMenu>
                                        <DropdownMenuTrigger >
                                            <Button type="button" variant="ghost" size="icon" className="h-8 w-8">
                                                <Paperclip className="h-4 w-4" />
                                            </Button>
                                        </DropdownMenuTrigger>
                                        <DropdownMenuContent align="end">
                                            <DropdownMenuItem onClick={() => fileInputRef.current?.click()}>
                                                <ImageIcon className="h-4 w-4 mr-2" />
                                                Photo/Video
                                            </DropdownMenuItem>
                                            <DropdownMenuItem onClick={() => {
                                                if (fileInputRef.current) {
                                                    fileInputRef.current.accept = ".pdf,.doc,.docx,.txt";
                                                    fileInputRef.current.click();
                                                }
                                            }}>
                                                <File className="h-4 w-4 mr-2" />
                                                Document
                                            </DropdownMenuItem>
                                            <DropdownMenuItem onClick={() => setShowLocationDialog(true)}>
                                                <MapPin className="h-4 w-4 mr-2" />
                                                Location
                                            </DropdownMenuItem>
                                            <DropdownMenuItem onClick={() => setShowTemplateDialog(true)}>
                                                <MessageSquare className="h-4 w-4 mr-2" />
                                                Template
                                            </DropdownMenuItem>
                                        </DropdownMenuContent>
                                    </DropdownMenu>
                                    <input
                                        ref={fileInputRef}
                                        type="file"
                                        accept="image/*,video/*,.pdf,.doc,.docx,.txt"
                                        className="hidden"
                                        onChange={handleFileUpload}
                                        multiple={false}
                                    />
                                </div>
                            </div>
                            <Button type="submit" size="icon" disabled={isSending || !messageInput.trim() || !selectedAccount}>
                                {isSending ? (
                                    <Loader2 className="h-4 w-4 animate-spin" />
                                ) : (
                                    <Send className="h-4 w-4" />
                                )}
                            </Button>
                        </div>
                        {!selectedAccount && (
                            <p className="text-xs text-muted-foreground mt-2">
                                Please add a WhatsApp account to send messages
                            </p>
                        )}
                    </form>
                </div>
            ) : (
                <div className="flex-1 flex items-center justify-center bg-muted/5">
                    <div className="text-center">
                        <MessageSquare className="h-16 w-16 mx-auto mb-4 text-muted-foreground opacity-20" />
                        <h3 className="text-lg font-semibold mb-2">Select a chat</h3>
                        <p className="text-sm text-muted-foreground">
                            Choose a contact from the sidebar to start messaging
                        </p>
                    </div>
                </div>
            )}

            {/* New Chat Dialog */}
            <Dialog open={showNewChatDialog} onOpenChange={setShowNewChatDialog}>
                <DialogContent>
                    <DialogHeader>
                        <DialogTitle>New Chat</DialogTitle>
                        <DialogDescription>
                            Start a new conversation with a WhatsApp contact
                        </DialogDescription>
                    </DialogHeader>
                    <div className="space-y-4 py-4">
                        <div>
                            <Label htmlFor="account">WhatsApp Account</Label>
                            <select
                                id="account"
                                className="w-full mt-1 rounded-md border border-input bg-background px-3 py-2 text-sm ring-offset-background focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2"
                                value={selectedAccount}
                                onChange={(e) => setSelectedAccount(e.target.value)}
                            >
                                {accounts.map((account) => (
                                    <option key={account.id} value={account.id}>
                                        {account.phoneNumberId}
                                    </option>
                                ))}
                            </select>
                        </div>
                        <div>
                            <Label htmlFor="phone">Phone Number</Label>
                            <Input
                                id="phone"
                                placeholder="1234567890"
                                value={newChatPhone}
                                onChange={(e) => setNewChatPhone(e.target.value.replace(/\D/g, ""))}
                            />
                        </div>
                        <div>
                            <Label htmlFor="name">Name (Optional)</Label>
                            <Input
                                id="name"
                                placeholder="Contact name"
                                value={newChatName}
                                onChange={(e) => setNewChatName(e.target.value)}
                            />
                        </div>
                    </div>
                    <DialogFooter>
                        <Button variant="outline" onClick={() => setShowNewChatDialog(false)}>
                            Cancel
                        </Button>
                        <Button onClick={handleNewChat}>Start Chat</Button>
                    </DialogFooter>
                </DialogContent>
            </Dialog>

            {/* Media Dialog */}
            <Dialog open={showMediaDialog} onOpenChange={setShowMediaDialog}>
                <DialogContent>
                    <DialogHeader>
                        <DialogTitle>Send Media</DialogTitle>
                        <DialogDescription>
                            Send {mediaType} to {selectedContact ? getDisplayName(selectedContact) : "contact"}
                        </DialogDescription>
                    </DialogHeader>
                    <div className="space-y-4 py-4">
                        {mediaFiles.length > 0 && (
                            <div className="relative">
                                <div className="border rounded-lg p-4 bg-muted/5">
                                    {mediaFiles[0].type === "image" && (
                                        <img
                                            src={mediaFiles[0].preview}
                                            alt="Preview"
                                            className="max-h-64 mx-auto rounded-lg object-contain"
                                        />
                                    )}
                                    {mediaFiles[0].type === "video" && (
                                        <video
                                            src={mediaFiles[0].preview}
                                            controls
                                            className="max-h-64 mx-auto rounded-lg"
                                        />
                                    )}
                                    {mediaFiles[0].type === "audio" && (
                                        <audio
                                            src={mediaFiles[0].preview}
                                            controls
                                            className="w-full"
                                        />
                                    )}
                                    {mediaFiles[0].type === "document" && (
                                        <div className="flex items-center gap-3 p-4">
                                            <File className="h-12 w-12 text-muted-foreground" />
                                            <div>
                                                <p className="font-medium">{mediaFiles[0].file.name}</p>
                                                <p className="text-sm text-muted-foreground">
                                                    {(mediaFiles[0].file.size / 1024).toFixed(1)} KB
                                                </p>
                                            </div>
                                        </div>
                                    )}
                                </div>
                                <Button
                                    type="button"
                                    variant="ghost"
                                    size="icon"
                                    className="absolute top-2 right-2"
                                    onClick={() => {
                                        setMediaFiles([]);
                                        setShowMediaDialog(false);
                                    }}
                                >
                                    <X className="h-4 w-4" />
                                </Button>
                            </div>
                        )}
                        <div>
                            <Label htmlFor="caption">Caption (Optional)</Label>
                            <Input
                                id="caption"
                                placeholder="Add a caption..."
                                value={mediaCaption}
                                onChange={(e) => setMediaCaption(e.target.value)}
                            />
                        </div>
                    </div>
                    <DialogFooter>
                        <Button variant="outline" onClick={() => setShowMediaDialog(false)}>
                            Cancel
                        </Button>
                        <Button onClick={handleSendMedia} disabled={isSending}>
                            {isSending ? (
                                <>
                                    <Loader2 className="h-4 w-4 mr-2 animate-spin" />
                                    Sending...
                                </>
                            ) : (
                                <>
                                    <Send className="h-4 w-4 mr-2" />
                                    Send
                                </>
                            )}
                        </Button>
                    </DialogFooter>
                </DialogContent>
            </Dialog>

            {/* Location Dialog */}
            <Dialog open={showLocationDialog} onOpenChange={setShowLocationDialog}>
                <DialogContent>
                    <DialogHeader>
                        <DialogTitle>Send Location</DialogTitle>
                        <DialogDescription>
                            Share your location with {selectedContact ? getDisplayName(selectedContact) : "contact"}
                        </DialogDescription>
                    </DialogHeader>
                    <div className="space-y-4 py-4">
                        <div className="grid grid-cols-2 gap-4">
                            <div>
                                <Label htmlFor="latitude">Latitude</Label>
                                <Input
                                    id="latitude"
                                    placeholder="-33.45"
                                    value={locationData.latitude}
                                    onChange={(e) => setLocationData({ ...locationData, latitude: e.target.value })}
                                />
                            </div>
                            <div>
                                <Label htmlFor="longitude">Longitude</Label>
                                <Input
                                    id="longitude"
                                    placeholder="-70.66"
                                    value={locationData.longitude}
                                    onChange={(e) => setLocationData({ ...locationData, longitude: e.target.value })}
                                />
                            </div>
                        </div>
                        <div>
                            <Label htmlFor="locationName">Location Name (Optional)</Label>
                            <Input
                                id="locationName"
                                placeholder="Santiago"
                                value={locationData.name}
                                onChange={(e) => setLocationData({ ...locationData, name: e.target.value })}
                            />
                        </div>
                        <div>
                            <Label htmlFor="locationAddress">Address (Optional)</Label>
                            <Input
                                id="locationAddress"
                                placeholder="Chile"
                                value={locationData.address}
                                onChange={(e) => setLocationData({ ...locationData, address: e.target.value })}
                            />
                        </div>
                    </div>
                    <DialogFooter>
                        <Button variant="outline" onClick={() => setShowLocationDialog(false)}>
                            Cancel
                        </Button>
                        <Button onClick={handleSendLocation} disabled={isSending}>
                            {isSending ? (
                                <>
                                    <Loader2 className="h-4 w-4 mr-2 animate-spin" />
                                    Sending...
                                </>
                            ) : (
                                <>
                                    <Send className="h-4 w-4 mr-2" />
                                    Send Location
                                </>
                            )}
                        </Button>
                    </DialogFooter>
                </DialogContent>
            </Dialog>

            {/* Template Dialog */}
            <Dialog open={showTemplateDialog} onOpenChange={setShowTemplateDialog}>
                <DialogContent>
                    <DialogHeader>
                        <DialogTitle>Send Template</DialogTitle>
                        <DialogDescription>
                            Send a WhatsApp template message
                        </DialogDescription>
                    </DialogHeader>
                    <div className="space-y-4 py-4">
                        <div>
                            <Label htmlFor="templateName">Template Name</Label>
                            <Input
                                id="templateName"
                                placeholder="hello_world"
                                value={templateData.name}
                                onChange={(e) => setTemplateData({ ...templateData, name: e.target.value })}
                            />
                        </div>
                        <div>
                            <Label htmlFor="templateLanguage">Language</Label>
                            <Input
                                id="templateLanguage"
                                placeholder="en"
                                value={templateData.language}
                                onChange={(e) => setTemplateData({ ...templateData, language: e.target.value })}
                            />
                        </div>
                    </div>
                    <DialogFooter>
                        <Button variant="outline" onClick={() => setShowTemplateDialog(false)}>
                            Cancel
                        </Button>
                        <Button onClick={handleSendTemplate} disabled={isSending}>
                            {isSending ? (
                                <>
                                    <Loader2 className="h-4 w-4 mr-2 animate-spin" />
                                    Sending...
                                </>
                            ) : (
                                <>
                                    <Send className="h-4 w-4 mr-2" />
                                    Send Template
                                </>
                            )}
                        </Button>
                    </DialogFooter>
                </DialogContent>
            </Dialog>

            {/* Image Expansion Dialog */}
            <Dialog open={!!expandedImage} onOpenChange={() => setExpandedImage(null)}>
                <DialogContent className="max-w-4xl">
                    {expandedImage && (
                        <div className="relative">
                            <img
                                src={expandedImage}
                                alt="Expanded view"
                                className="w-full h-auto rounded-lg"
                            />
                        </div>
                    )}
                </DialogContent>
            </Dialog>
        </div>
    );
}