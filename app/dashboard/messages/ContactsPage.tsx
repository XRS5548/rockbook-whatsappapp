// components/whatsapp/ContactsPage.tsx
"use client";

import { useState, useEffect, useCallback, useRef } from "react";
import { format } from "date-fns";
import {
    Check,
    CheckCheck,
    Clock,
    Phone,
    MoreVertical,
    Loader2,
    Send,
    Image as ImageIcon,
    File,
    Paperclip,
    MapPin,
    MessageSquare,
    Video,
    Music,
    X,
    Download,
    ExternalLink,
    RefreshCw,
    Pause,
    PlayCircle
} from "lucide-react";
import { toast } from "sonner";

import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Avatar, AvatarFallback } from "@/components/ui/avatar";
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

import { Contact, Message, WhatsAppAccount, MediaFile, LocationData, TemplateData } from "./types";
import { ContactList } from "./ContactList";
import { ChatArea } from "./ChatArea";
import { MessageInput } from "./MessageInput";
import { useAutoRefresh } from "./hooks/useAutoRefresh";
import { parsePayload, getMediaId, getFilename, hasMedia, getDisplayText, isMediaMessage } from "./utils/mediaUtils";
import { Play } from "next/font/google";

export default function ContactsPage() {
    // State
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
    const [mediaUrls, setMediaUrls] = useState<Record<string, string>>({});
    const [mediaLoading, setMediaLoading] = useState<Record<string, boolean>>({});
    const [expandedImage, setExpandedImage] = useState<string | null>(null);

    // Dialog states
    const [showNewChatDialog, setShowNewChatDialog] = useState(false);
    const [showMediaDialog, setShowMediaDialog] = useState(false);
    const [showLocationDialog, setShowLocationDialog] = useState(false);
    const [showTemplateDialog, setShowTemplateDialog] = useState(false);
    const [newChatPhone, setNewChatPhone] = useState("");
    const [newChatName, setNewChatName] = useState("");
    const [mediaFiles, setMediaFiles] = useState<MediaFile[]>([]);
    const [mediaCaption, setMediaCaption] = useState("");
    const [mediaType, setMediaType] = useState<string>("image");
    const [locationData, setLocationData] = useState<LocationData>({
        latitude: "",
        longitude: "",
        name: "",
        address: "",
    });
    const [templateData, setTemplateData] = useState<TemplateData>({
        name: "",
        language: "en",
        components: [],
    });

    const inputRef = useRef<HTMLInputElement>(null);
    const fileInputRef = useRef<HTMLInputElement>(null);
    const messagesEndRef = useRef<HTMLDivElement>(null);
    const selectedContactIdRef = useRef<string | null>(null);

    // Scroll to bottom
    const scrollToBottom = () => {
        setTimeout(() => {
            messagesEndRef.current?.scrollIntoView({ behavior: "smooth" });
        }, 100);
    };

    useEffect(() => {
        scrollToBottom();
    }, [messages]);

    // Download handler
    const handleDownload = async (url: string, filename: string) => {
        try {
            if (url.startsWith('blob:')) {
                const link = document.createElement('a');
                link.href = url;
                link.download = filename;
                document.body.appendChild(link);
                link.click();
                document.body.removeChild(link);
                toast.success("Download started!");
                return;
            }

            const response = await fetch(url);
            if (!response.ok) throw new Error('Download failed');

            const blob = await response.blob();
            const blobUrl = window.URL.createObjectURL(blob);
            const link = document.createElement('a');
            link.href = blobUrl;
            link.download = filename;
            document.body.appendChild(link);
            link.click();
            document.body.removeChild(link);
            window.URL.revokeObjectURL(blobUrl);
            toast.success("Download started!");
        } catch (error) {
            console.error('Download error:', error);
            window.open(url, '_blank');
            toast.error("Download failed, opened in new tab");
        }
    };

    // Fetch media
    const fetchMedia = useCallback(async (mediaId: string, messageId: string) => {
        if (mediaUrls[messageId] || mediaLoading[messageId]) return;

        setMediaLoading(prev => ({ ...prev, [messageId]: true }));

        try {
            const response = await fetch(
                `/api/whatsapp/media/${mediaId}?connectionId=${selectedAccount}`
            );

            if (response.ok) {
                const blob = await response.blob();
                const url = URL.createObjectURL(blob);
                setMediaUrls(prev => ({ ...prev, [messageId]: url }));
            } else {
                console.error('Failed to fetch media');
            }
        } catch (error) {
            console.error('Error fetching media:', error);
        } finally {
            setMediaLoading(prev => ({ ...prev, [messageId]: false }));
        }
    }, [selectedAccount, mediaUrls, mediaLoading]);

    // Get media URL for message
    // Get media URL for message
    const getMediaUrlForMessage = useCallback((message: Message): string | null => {
        const payload = parsePayload(message.payload);
        if (!payload) return null;

        if (payload.mediaUrl && typeof payload.mediaUrl === 'string' && payload.mediaUrl.startsWith('http')) {
            return payload.mediaUrl;
        }
        if (payload.url && typeof payload.url === 'string' && payload.url.startsWith('http')) {
            return payload.url;
        }
        if (payload.kapso?.mediaUrl && typeof payload.kapso.mediaUrl === 'string' && payload.kapso.mediaUrl.startsWith('http')) {
            return payload.kapso.mediaUrl;
        }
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

        const mediaId = getMediaId(payload);
        // Agar mediaId aur selectedAccount available hai, toh direct API URL de do
        if (mediaId && selectedAccount) {
            return `/api/whatsapp/media/${mediaId}?connectionId=${selectedAccount}`;
        }

        return null;
    }, [selectedAccount]);

    // Fetch messages - MAIN FUNCTION
    const fetchMessages = useCallback(async (contactId: string) => {
        if (!contactId) {
            console.log('No contactId provided to fetchMessages');
            return;
        }

        console.log('🔄 Fetching messages for contact:', contactId);
        setIsMessagesLoading(true);

        try {
            const response = await fetch(`/api/whatsapp/messages?contactId=${contactId}`);

            if (response.ok) {
                const data = await response.json();
                const parsedMessages = (data.messages || []).map((msg: Message) => ({
                    ...msg,
                    payload: typeof msg.payload === 'string' ? JSON.parse(msg.payload) : msg.payload
                }));
                console.log(`✅ Fetched ${parsedMessages.length} messages`);
                setMessages(parsedMessages);
                return parsedMessages;
            } else {
                console.error('❌ Failed to fetch messages:', response.status);
                toast.error("Failed to load messages");
            }
        } catch (error) {
            console.error('❌ Fetch messages error:', error);
            toast.error("Failed to load messages");
        } finally {
            setIsMessagesLoading(false);
        }
    }, []);

    // Fetch initial data
    const fetchInitialData = async () => {
        try {
            console.log('🔄 Fetching initial data...');
            const [contactsRes, accountsRes] = await Promise.all([
                fetch("/api/whatsapp/contacts"),
                fetch("/api/whatsapp/accounts"),
            ]);

            if (contactsRes.ok) {
                const data = await contactsRes.json();
                console.log(`✅ Loaded ${data.contacts?.length || 0} contacts`);
                setContacts(data.contacts || []);
                if (data.contacts && data.contacts.length > 0) {
                    const firstContact = data.contacts[0];
                    setSelectedContact(firstContact);
                    selectedContactIdRef.current = firstContact.id;
                    await fetchMessages(firstContact.id);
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
            console.error('❌ Fetch initial data error:', error);
            toast.error("Failed to load data");
        } finally {
            setIsLoading(false);
        }
    };

    // Send message
    const sendMessage = async (data: any) => {
        setIsSending(true);
        try {
            const payload = {
                connectionId: selectedAccount,
                contactId: selectedContact?.id,
                phoneNumber: selectedContact?.phoneNumber,
                ...data,
            };

            console.log('📤 Sending message payload:', payload);

            const response = await fetch("/api/whatsapp/send-message", {
                method: "POST",
                headers: { "Content-Type": "application/json" },
                body: JSON.stringify(payload),
            });

            const result = await response.json();

            if (!response.ok) {
                throw new Error(result.message || "Failed to send message");
            }

            const newMessage: Message = {
                id: result.data?.id || Date.now().toString(),
                waMessageId: result.data?.waMessageId || "",
                direction: "outbound",
                type: data.type || "text",
                text: data.message || data.caption || data.type,
                payload: result.data?.payload || null,
                status: result.data?.status || "sent",
                createdAt: result.data?.createdAt || new Date().toISOString(),
            };

            setMessages(prev => [...prev, newMessage]);

            setContacts(prev => prev.map(c =>
                c.id === selectedContact?.id
                    ? { ...c, lastMessage: newMessage }
                    : c
            ));

            setMessageInput("");
            setMediaFiles([]);
            setMediaCaption("");
            setShowMediaDialog(false);
            setShowLocationDialog(false);
            setShowTemplateDialog(false);

            toast.success("Message sent!");
            scrollToBottom();

        } catch (error) {
            console.error('❌ Send message error:', error);
            toast.error(error instanceof Error ? error.message : "Failed to send message");
        } finally {
            setIsSending(false);
            inputRef.current?.focus();
        }
    };

    // Handle send message
    const handleSendMessage = async (e: React.FormEvent) => {
        e.preventDefault();
        e.stopPropagation();

        if (!messageInput.trim() || !selectedContact || !selectedAccount) {
            console.log('Cannot send:', {
                messageInput: messageInput.trim(),
                selectedContact: !!selectedContact,
                selectedAccount: !!selectedAccount
            });
            return;
        }

        await sendMessage({
            type: "text",
            message: messageInput.trim(),
        });
    };

    // Handle file upload
    const handleFileUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
        const files = Array.from(e.target.files || []);
        if (files.length === 0) return;

        const file = files[0];
        const preview = URL.createObjectURL(file);

        let type = "document";
        if (file.type.startsWith("image/")) type = "image";
        else if (file.type.startsWith("video/")) type = "video";
        else if (file.type.startsWith("audio/")) type = "audio";

        setMediaFiles([{
            file,
            type,
            preview,
            progress: 0,
        }]);
        setMediaType(type);
        setShowMediaDialog(true);

        if (fileInputRef.current) {
            fileInputRef.current.value = "";
        }
    };

    // Handle send media
    const handleSendMedia = async () => {
        if (mediaFiles.length === 0) return;

        const mediaFile = mediaFiles[0];
        setIsSending(true);

        try {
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

            const payload: any = {
                connectionId: selectedAccount,
                contactId: selectedContact?.id,
                phoneNumber: selectedContact?.phoneNumber,
                type: mediaFile.type,
                mediaUrl: publicUrl,
                caption: mediaCaption || undefined,
            };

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

            const newMessage: Message = {
                id: result.data?.id || Date.now().toString(),
                waMessageId: result.data?.waMessageId || "",
                direction: "outbound",
                type: mediaFile.type,
                text: mediaCaption || `${mediaFile.type} sent`,
                payload: result.data?.payload || null,
                status: result.data?.status || "sent",
                createdAt: result.data?.createdAt || new Date().toISOString(),
            };

            setMessages(prev => [...prev, newMessage]);
            setContacts(prev => prev.map(c =>
                c.id === selectedContact?.id
                    ? { ...c, lastMessage: newMessage }
                    : c
            ));

            toast.success(`${mediaFile.type} sent successfully!`);
            setMediaFiles([]);
            setMediaCaption("");
            setShowMediaDialog(false);

            scrollToBottom();

        } catch (error) {
            console.error('Send media error:', error);
            toast.error(error instanceof Error ? error.message : "Failed to send media");
        } finally {
            setIsSending(false);
        }
    };

    // Handle send location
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
        setShowLocationDialog(false);
        setLocationData({
            latitude: "",
            longitude: "",
            name: "",
            address: "",
        });
    };

    // Handle send template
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
        setShowTemplateDialog(false);
        setTemplateData({
            name: "",
            language: "en",
            components: [],
        });
    };

    // Handle new chat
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
            selectedContactIdRef.current = data.contact.id;
            setShowNewChatDialog(false);
            setNewChatPhone("");
            setNewChatName("");
            toast.success("Contact added!");
        } catch (error) {
            console.error('New chat error:', error);
            toast.error(error instanceof Error ? error.message : "Failed to create contact");
        }
    };

    // Helper functions
    const getStatusIcon = (status: string) => {
        switch (status) {
            case "sent": return <Check className="h-3 w-3" />;
            case "delivered": return <CheckCheck className="h-3 w-3" />;
            case "read": return <CheckCheck className="h-3 w-3 text-blue-500" />;
            case "failed": return <Clock className="h-3 w-3 text-red-500" />;
            default: return null;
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
            case "image": return <ImageIcon className="h-4 w-4" />;
            case "video": return <Video className="h-4 w-4" />;
            case "audio": return <Music className="h-4 w-4" />;
            case "document": return <File className="h-4 w-4" />;
            case "location": return <MapPin className="h-4 w-4" />;
            default: return null;
        }
    };

    // AUTO REFRESH - FIXED
    const [autoRefreshEnabled, setAutoRefreshEnabled] = useState(false);
    const [isRefreshing, setIsRefreshing] = useState(false);
    const autoRefreshIntervalRef = useRef<NodeJS.Timeout | null>(null);

    // Refresh function
    const refreshMessagesHandler = useCallback(async () => {
        const contactId = selectedContactIdRef.current || selectedContact?.id;

        if (!contactId) {
            console.log('⏭️ No contact selected, skipping refresh');
            return;
        }

        console.log('🔄 Auto-refresh triggered for contact:', contactId);
        setIsRefreshing(true);

        try {
            await fetchMessages(contactId);
            console.log('✅ Auto-refresh completed');
        } catch (error) {
            console.error('❌ Auto-refresh failed:', error);
        } finally {
            setIsRefreshing(false);
        }
    }, [fetchMessages, selectedContact]);

    // Manual refresh
    const handleManualRefresh = useCallback(async () => {
        console.log('🔄 Manual refresh triggered');
        await refreshMessagesHandler();
    }, [refreshMessagesHandler]);

    // Toggle auto refresh
    const toggleAutoRefresh = useCallback(() => {
        setAutoRefreshEnabled(prev => {
            const newState = !prev;
            console.log(`Auto-refresh ${newState ? 'enabled' : 'disabled'}`);
            return newState;
        });
    }, []);

    // Setup auto-refresh interval
    useEffect(() => {
        if (autoRefreshEnabled && selectedContact) {
            console.log('✅ Auto-refresh started (5s interval)');

            // Clear existing interval
            if (autoRefreshIntervalRef.current) {
                clearInterval(autoRefreshIntervalRef.current);
                autoRefreshIntervalRef.current = null;
            }

            // Start new interval
            autoRefreshIntervalRef.current = setInterval(() => {
                refreshMessagesHandler();
            }, 5000);

            // Immediate first refresh
            refreshMessagesHandler();

            return () => {
                if (autoRefreshIntervalRef.current) {
                    clearInterval(autoRefreshIntervalRef.current);
                    autoRefreshIntervalRef.current = null;
                }
            };
        } else {
            if (autoRefreshIntervalRef.current) {
                clearInterval(autoRefreshIntervalRef.current);
                autoRefreshIntervalRef.current = null;
                console.log('⏸️ Auto-refresh stopped');
            }
        }
    }, [autoRefreshEnabled, selectedContact, refreshMessagesHandler]);

    // Update ref when selected contact changes
    useEffect(() => {
        if (selectedContact) {
            selectedContactIdRef.current = selectedContact.id;
        }
    }, [selectedContact]);

    // Effects
    useEffect(() => {
        fetchInitialData();
    }, []);

    useEffect(() => {
        if (selectedContact) {
            fetchMessages(selectedContact.id);
        }
    }, [selectedContact]);

    useEffect(() => {
        return () => {
            Object.values(mediaUrls).forEach(url => {
                if (url.startsWith('blob:')) {
                    URL.revokeObjectURL(url);
                }
            });
            if (autoRefreshIntervalRef.current) {
                clearInterval(autoRefreshIntervalRef.current);
                autoRefreshIntervalRef.current = null;
            }
        };
    }, [mediaUrls]);

    if (isLoading) {
        return (
            <div className="flex items-center justify-center h-[600px]">
                <Loader2 className="h-8 w-8 animate-spin text-muted-foreground" />
            </div>
        );
    }

    return (
        <div className="flex h-[calc(100vh-120px)] overflow-hidden">
            <ContactList
                contacts={contacts}
                selectedContact={selectedContact}
                searchQuery={searchQuery}
                onSearchChange={setSearchQuery}
                onContactSelect={(contact) => {
                    setSelectedContact(contact);
                    selectedContactIdRef.current = contact.id;
                    fetchMessages(contact.id);
                }}
                onNewChat={() => setShowNewChatDialog(true)}
                getInitials={getInitials}
                getDisplayName={getDisplayName}
                formatTimestamp={formatTimestamp}
                getMessageTypeIcon={getMessageTypeIcon}
            />

            {selectedContact ? (
                <div className="flex-1 flex flex-col bg-background min-h-0">
                    {/* Chat Header */}
                    <div className="p-4 border-b bg-muted/5 flex items-center justify-between flex-shrink-0">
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
                        <div className="flex items-center gap-2">
                            {/* Auto Refresh Toggle - Custom */}
                            <div className="flex items-center gap-1">
                                <Button
                                    variant={autoRefreshEnabled ? "default" : "outline"}
                                    size="sm"
                                    onClick={toggleAutoRefresh}
                                    className="relative min-w-[100px]"
                                >
                                    {isRefreshing ? (
                                        <RefreshCw className="h-4 w-4 animate-spin mr-2" />
                                    ) : autoRefreshEnabled ? (
                                        <PlayCircle className="h-4 w-4 mr-2" />
                                    ) : (
                                        <Pause className="h-4 w-4 mr-2" />
                                    )}
                                    <span className="text-xs">
                                        {autoRefreshEnabled ? "Auto 5s" : "Paused"}
                                    </span>
                                    {autoRefreshEnabled && (
                                        <span className="absolute -top-1 -right-1 h-2.5 w-2.5 bg-green-500 rounded-full animate-pulse" />
                                    )}
                                </Button>
                                <Button
                                    variant="outline"
                                    size="sm"
                                    onClick={handleManualRefresh}
                                    disabled={isRefreshing}
                                    className="px-2"
                                >
                                    <RefreshCw className={`h-4 w-4 ${isRefreshing ? 'animate-spin' : ''}`} />
                                </Button>
                            </div>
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
                    <ChatArea
                        messages={messages}
                        selectedContact={selectedContact}
                        isMessagesLoading={isMessagesLoading}
                        mediaLoading={mediaLoading}
                        getMediaUrlForMessage={getMediaUrlForMessage}
                        onImageClick={setExpandedImage}
                        onDownload={handleDownload}
                        formatTimestamp={formatTimestamp}
                        getStatusIcon={getStatusIcon}
                    />

                    {/* Message Input */}
                    <MessageInput
                        value={messageInput}
                        onChange={setMessageInput}
                        onSend={handleSendMessage}
                        onFileUpload={handleFileUpload}
                        onLocationClick={() => setShowLocationDialog(true)}
                        onTemplateClick={() => setShowTemplateDialog(true)}
                        isSending={isSending}
                        isDisabled={!selectedAccount}
                        inputRef={inputRef as any}
                        fileInputRef={fileInputRef as any}
                    />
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

            {/* All Dialogs remain same */}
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
            <Dialog
                open={!!expandedImage}
                onOpenChange={(open) => {
                    if (!open) setExpandedImage(null);
                }}
            >
                <DialogContent className="max-w-4xl">
                    {expandedImage && (
                        <div className="relative">
                            <img
                                src={expandedImage}
                                alt="Expanded view"
                                className="w-full h-auto rounded-lg max-h-[80vh] object-contain"
                            />
                            <div className="absolute bottom-4 right-4 flex gap-2">
                                <a
                                    href={expandedImage}
                                    download="image.jpg"
                                    target="_blank"
                                    rel="noopener noreferrer"
                                >
                                    <Button variant="secondary" size="sm">
                                        <Download className="h-4 w-4 mr-2" />
                                        Download
                                    </Button>
                                </a>
                                <a
                                    href={expandedImage}
                                    target="_blank"
                                    rel="noopener noreferrer"
                                >
                                    <Button variant="secondary" size="sm">
                                        <ExternalLink className="h-4 w-4 mr-2" />
                                        Open
                                    </Button>
                                </a>
                            </div>
                        </div>
                    )}
                </DialogContent>
            </Dialog>
        </div>
    );
}