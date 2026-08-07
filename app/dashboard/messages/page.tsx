// app/whatsapp/page.tsx
import ContactsPage from "./ContactsPage";

export const metadata = {
    title: "WhatsApp Dashboard",
    description: "Manage your WhatsApp contacts and messages",
};

export default function WhatsAppPage() {
    return (
        <div className="container mx-auto py-6 px-4">
            <div className="flex items-center justify-between mb-6">
                <div>
                    <h1 className="text-2xl font-bold">WhatsApp Dashboard</h1>
                    <p className="text-sm text-muted-foreground">
                        Send and receive WhatsApp messages
                    </p>
                </div>
            </div>
            <ContactsPage />
        </div>
    );
}