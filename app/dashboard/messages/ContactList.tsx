// components/whatsapp/ContactList.tsx
import { Search, Users, MessageSquare } from "lucide-react";
import { Input } from "@/components/ui/input";
import { ScrollArea } from "@/components/ui/scroll-area";
import { Avatar, AvatarFallback } from "@/components/ui/avatar";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Contact } from "./types";

interface ContactListProps {
    contacts: Contact[];
    selectedContact: Contact | null;
    searchQuery: string;
    onSearchChange: (query: string) => void;
    onContactSelect: (contact: Contact) => void;
    onNewChat: () => void;
    getInitials: (name: string | null, phone: string) => string;
    getDisplayName: (contact: Contact) => string;
    formatTimestamp: (timestamp: string) => string;
    getMessageTypeIcon: (type: string) => React.ReactNode;
}

export const ContactList = ({
    contacts,
    selectedContact,
    searchQuery,
    onSearchChange,
    onContactSelect,
    onNewChat,
    getInitials,
    getDisplayName,
    formatTimestamp,
    getMessageTypeIcon
}: ContactListProps) => {
    return (
        <div className="w-96 border-r bg-muted/10 flex flex-col">
            <div className="p-4 border-b bg-background">
                <div className="flex items-center justify-between mb-4">
                    <h2 className="text-lg font-semibold">Chats</h2>
                    <div className="flex gap-2">
                        <Button
                            variant="outline"
                            size="sm"
                            onClick={onNewChat}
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
                        onChange={(e) => onSearchChange(e.target.value)}
                        className="pl-9"
                    />
                </div>
            </div>

            <ScrollArea className="flex-1">
                {contacts.length === 0 ? (
                    <div className="flex flex-col items-center justify-center h-64 text-muted-foreground">
                        <MessageSquare className="h-12 w-12 mb-4 opacity-20" />
                        <p className="text-sm">No contacts found</p>
                        <p className="text-xs">Start a new chat to begin</p>
                    </div>
                ) : (
                    <div className="divide-y">
                        {contacts.map((contact) => (
                            <button
                                key={contact.id}
                                className={`w-full p-4 text-left hover:bg-muted/50 transition-colors ${selectedContact?.id === contact.id ? "bg-muted" : ""
                                    }`}
                                onClick={() => onContactSelect(contact)}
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
    );
};