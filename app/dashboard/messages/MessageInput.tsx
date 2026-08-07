// components/whatsapp/MessageInput.tsx
import { RefObject } from "react";
import { Send, Paperclip, Image as ImageIcon, File, MapPin, MessageSquare, Loader2 } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import {
    DropdownMenu,
    DropdownMenuContent,
    DropdownMenuItem,
    DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";

interface MessageInputProps {
    value: string;
    onChange: (value: string) => void;
    onSend: (e: React.FormEvent) => void;
    onFileUpload: (e: React.ChangeEvent<HTMLInputElement>) => void;
    onLocationClick: () => void;
    onTemplateClick: () => void;
    isSending: boolean;
    isDisabled: boolean;
    inputRef: RefObject<HTMLInputElement>;
    fileInputRef: RefObject<HTMLInputElement>;
}

export const MessageInput = ({
    value,
    onChange,
    onSend,
    onFileUpload,
    onLocationClick,
    onTemplateClick,
    isSending,
    isDisabled,
    inputRef,
    fileInputRef
}: MessageInputProps) => {
    return (
        <form onSubmit={onSend} className="p-4 border-t bg-background flex-shrink-0">
            <div className="flex gap-2">
                <div className="flex-1 relative">
                    <Input
                        ref={inputRef}
                        placeholder="Type a message..."
                        value={value}
                        onChange={(e) => onChange(e.target.value)}
                        disabled={isSending || isDisabled}
                        className="pr-24"
                    />
                    <div className="absolute right-2 top-1/2 -translate-y-1/2 flex gap-1">
                        <DropdownMenu>
                            <DropdownMenuTrigger>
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
                                <DropdownMenuItem onClick={onLocationClick}>
                                    <MapPin className="h-4 w-4 mr-2" />
                                    Location
                                </DropdownMenuItem>
                                <DropdownMenuItem onClick={onTemplateClick}>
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
                            onChange={onFileUpload}
                            multiple={false}
                        />
                    </div>
                </div>
                <Button type="submit" size="icon" disabled={isSending || !value.trim() || isDisabled}>
                    {isSending ? (
                        <Loader2 className="h-4 w-4 animate-spin" />
                    ) : (
                        <Send className="h-4 w-4" />
                    )}
                </Button>
            </div>
            {isDisabled && (
                <p className="text-xs text-muted-foreground mt-2">
                    Please add a WhatsApp account to send messages
                </p>
            )}
        </form>
    );
};