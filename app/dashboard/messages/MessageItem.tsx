// components/whatsapp/MessageItem.tsx
import { MapPin, MessageSquare } from "lucide-react";
import { Message } from "./types";
import { MediaRenderer } from "./MediaRenderer";
import { parsePayload } from "./utils/mediaUtils";

interface MessageItemProps {
    message: Message;
    isInbound: boolean;
    mediaUrl: string | null;
    displayText: string;
    isMediaMessage: boolean;
    hasMediaContent: boolean;
    isLoadingMedia: boolean;
    onImageClick: (url: string) => void;
    onDownload: (url: string, filename: string) => void;
    formatTimestamp: (timestamp: string) => string;
    getStatusIcon: (status: string) => React.ReactNode;
}

export const MessageItem = ({
    message,
    isInbound,
    mediaUrl,
    displayText,
    isMediaMessage,
    hasMediaContent,
    isLoadingMedia,
    onImageClick,
    onDownload,
    formatTimestamp,
    getStatusIcon
}: MessageItemProps) => {
    const payload = parsePayload(message.payload);

    return (
        <div className={`flex ${isInbound ? "justify-start" : "justify-end"}`}>
            <div
                className={`max-w-[80%] rounded-lg p-3 ${isInbound
                    ? "bg-muted"
                    : "bg-primary text-primary-foreground"
                    }`}
            >
                {isMediaMessage && hasMediaContent && (
                    <div className="mb-2">
                        <MediaRenderer
                            message={message}
                            mediaUrl={mediaUrl}
                            displayText={displayText}
                            isLoadingMedia={isLoadingMedia}
                            onImageClick={onImageClick}
                            onDownload={onDownload}
                        />
                    </div>
                )}

                {message.type === "text" && displayText && (
                    <p className="text-sm whitespace-pre-wrap">{displayText}</p>
                )}

                {isMediaMessage && !mediaUrl && displayText && !isLoadingMedia && (
                    <p className="text-sm whitespace-pre-wrap">{displayText}</p>
                )}

                {message.type === "location" && payload && (
                    <div className="flex items-center gap-2">
                        <MapPin className="h-4 w-4" />
                        <div>
                            {payload.name && (
                                <p className="font-medium">{payload.name}</p>
                            )}
                            {payload.address && (
                                <p className="text-sm opacity-70">{payload.address}</p>
                            )}
                            {payload.latitude && payload.longitude && (
                                <p className="text-xs opacity-60">
                                    {payload.latitude}, {payload.longitude}
                                </p>
                            )}
                        </div>
                    </div>
                )}

                {message.type === "template" && payload && (
                    <div className="flex items-center gap-2">
                        <MessageSquare className="h-4 w-4" />
                        <span>Template: {payload.templateName || "Unknown"}</span>
                    </div>
                )}

                <div className="flex items-center justify-end gap-1 mt-1">
                    <span className="text-[10px] opacity-70">
                        {formatTimestamp(message.createdAt)}
                    </span>
                    {!isInbound && getStatusIcon(message.status)}
                </div>
            </div>
        </div>
    );
};