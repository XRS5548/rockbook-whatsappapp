// components/whatsapp/ChatArea.tsx
import { useEffect, useRef } from "react";
import { Loader2, MessageSquare } from "lucide-react";
import { ScrollArea } from "@/components/ui/scroll-area";
import { Message, Contact } from "./types";
import { MessageItem } from "./MessageItem";
import { 
    getDisplayText, 
    hasMedia, 
    isMediaMessage 
} from "./utils/mediaUtils";

interface ChatAreaProps {
    messages: Message[];
    selectedContact: Contact | null;
    isMessagesLoading: boolean;
    mediaLoading: Record<string, boolean>;
    getMediaUrlForMessage: (message: Message) => string | null;
    onImageClick: (url: string) => void;
    onDownload: (url: string, filename: string) => void;
    formatTimestamp: (timestamp: string) => string;
    getStatusIcon: (status: string) => React.ReactNode;
}

export const ChatArea = ({
    messages,
    selectedContact,
    isMessagesLoading,
    mediaLoading,
    getMediaUrlForMessage,
    onImageClick,
    onDownload,
    formatTimestamp,
    getStatusIcon
}: ChatAreaProps) => {
    const messagesEndRef = useRef<HTMLDivElement>(null);

    useEffect(() => {
        messagesEndRef.current?.scrollIntoView({ behavior: "smooth" });
    }, [messages]);

    if (!selectedContact) {
        return (
            <div className="flex-1 flex items-center justify-center bg-muted/5">
                <div className="text-center">
                    <MessageSquare className="h-16 w-16 mx-auto mb-4 text-muted-foreground opacity-20" />
                    <h3 className="text-lg font-semibold mb-2">Select a chat</h3>
                    <p className="text-sm text-muted-foreground">
                        Choose a contact from the sidebar to start messaging
                    </p>
                </div>
            </div>
        );
    }

    return (
        <div className="flex-1 overflow-hidden bg-muted/5">
            <ScrollArea className="h-full w-full">
                <div className="p-4">
                    {isMessagesLoading ? (
                        <div className="flex items-center justify-center h-full min-h-[200px]">
                            <Loader2 className="h-6 w-6 animate-spin text-muted-foreground" />
                        </div>
                    ) : messages.length === 0 ? (
                        <div className="flex flex-col items-center justify-center h-full min-h-[200px] text-muted-foreground">
                            <MessageSquare className="h-16 w-16 mb-4 opacity-20" />
                            <p className="text-sm">No messages yet</p>
                            <p className="text-xs">Send a message to start the conversation</p>
                        </div>
                    ) : (
                        <div className="space-y-2 pb-4">
                            {messages.map((message) => {
                                const isInbound = message.direction === "inbound";
                                const mediaUrl = getMediaUrlForMessage(message);
                                const displayText = getDisplayText(message);
                                const isMediaMsg = isMediaMessage(message);
                                const hasMediaContent = hasMedia(message);
                                const isLoadingMedia = mediaLoading[message.id] || false;

                                return (
                                    <MessageItem
                                        key={message.id}
                                        message={message}
                                        isInbound={isInbound}
                                        mediaUrl={mediaUrl}
                                        displayText={displayText}
                                        isMediaMessage={isMediaMsg}
                                        hasMediaContent={hasMediaContent}
                                        isLoadingMedia={isLoadingMedia}
                                        onImageClick={onImageClick}
                                        onDownload={onDownload}
                                        formatTimestamp={formatTimestamp}
                                        getStatusIcon={getStatusIcon}
                                    />
                                );
                            })}
                            <div ref={messagesEndRef} />
                        </div>
                    )}
                </div>
            </ScrollArea>
        </div>
    );
};