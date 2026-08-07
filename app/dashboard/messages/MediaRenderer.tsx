// components/whatsapp/MediaRenderer.tsx
import { File, Loader2, Download } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Message } from "./types";
import { getFilename } from "./utils/mediaUtils";

interface MediaRendererProps {
    message: Message;
    mediaUrl: string | null;
    displayText: string;
    isLoadingMedia: boolean;
    onImageClick: (url: string) => void;
    onDownload: (url: string, filename: string) => void;
}

export const MediaRenderer = ({
    message,
    mediaUrl,
    displayText,
    isLoadingMedia,
    onImageClick,
    onDownload
}: MediaRendererProps) => {
    const filename = getFilename(message.payload);

    if (isLoadingMedia) {
        return (
            <div className="flex items-center gap-2 p-2">
                <Loader2 className="h-4 w-4 animate-spin" />
                <span className="text-sm">Loading media...</span>
            </div>
        );
    }

    if (!mediaUrl) {
        return (
            <div className="text-sm text-muted-foreground p-2">
                📷 {message.type.charAt(0).toUpperCase() + message.type.slice(1)}
            </div>
        );
    }

    switch (message.type) {
        case "image":
            return (
                <div>
                    <img
                        src={mediaUrl}
                        alt={displayText || "Image"}
                        className="max-w-full rounded-lg max-h-64 object-contain cursor-pointer hover:opacity-90 transition-opacity"
                        onClick={() => onImageClick(mediaUrl)}
                        onError={(e) => {
                            (e.target as HTMLImageElement).style.display = 'none';
                        }}
                    />
                    {displayText && <p className="text-sm mt-1">{displayText}</p>}
                </div>
            );

        case "video":
            return (
                <div>
                    <video src={mediaUrl} controls className="max-w-full rounded-lg max-h-64" />
                    {displayText && <p className="text-sm mt-1">{displayText}</p>}
                </div>
            );

        case "audio":
            return (
                <div>
                    <audio src={mediaUrl} controls className="w-full" />
                    {displayText && <p className="text-sm mt-1">{displayText}</p>}
                </div>
            );

        case "document":
            return (
                <div className="flex flex-col gap-2">
                    <div className="flex items-center gap-3 p-3 bg-background/10 rounded-lg">
                        <File className="h-8 w-8 flex-shrink-0" />
                        <div className="flex-1 min-w-0">
                            <p className="text-sm font-medium truncate">{filename}</p>
                            {displayText && <p className="text-xs opacity-70 truncate">{displayText}</p>}
                        </div>
                    </div>

                    <Button
                        variant="outline"
                        size="sm"
                        className="w-full"
                        onClick={() => onDownload(mediaUrl, filename)}
                    >
                        <Download className="h-4 w-4 mr-2" />
                        Download {filename}
                    </Button>
                </div>
            );

        case "sticker":
            return (
                <img
                    src={mediaUrl}
                    alt="Sticker"
                    className="max-w-full rounded-lg max-h-32 object-contain"
                />
            );

        default:
            return null;
    }
};