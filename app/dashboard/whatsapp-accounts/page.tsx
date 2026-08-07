"use client";

import { useState, useEffect } from "react";
import { useRouter } from "next/navigation";
import {
  Plus,
  Phone,
  Trash2,
  Copy,
  Check,
  Eye,
  EyeOff,
  AlertCircle,
  BookOpen,
} from "lucide-react";

import { Button } from "@/components/ui/button";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
} from "@/components/ui/alert-dialog";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Badge } from "@/components/ui/badge";
import { Alert, AlertDescription, AlertTitle } from "@/components/ui/alert";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { toast } from "sonner";
import { WhatsAppGuideModal } from "./WhatsAppGuideModal";

interface WhatsAppAccount {
  id: string;
  userId: string;
  phoneNumberId: string;
  wabaId: string;
  accessToken: string;
  appSecret: string;
  verifyToken: string;
  isActive: boolean;
  createdAt: string;
}

export default function WhatsAppAccountsPage() {
  const router = useRouter();
  const [accounts, setAccounts] = useState<WhatsAppAccount[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [isDialogOpen, setIsDialogOpen] = useState(false);
  const [isDeleteDialogOpen, setIsDeleteDialogOpen] = useState(false);
  const [selectedAccount, setSelectedAccount] = useState<WhatsAppAccount | null>(null);
  const [showSecret, setShowSecret] = useState<{ [key: string]: boolean }>({});
  const [copied, setCopied] = useState<{ [key: string]: boolean }>({});
  const [formData, setFormData] = useState({
    phoneNumberId: "",
    wabaId: "",
    accessToken: "",
    appSecret: "",
  });

  useEffect(() => {
    fetchAccounts();
  }, []);

  const fetchAccounts = async () => {
    try {
      const response = await fetch("/api/whatsapp/accounts");
      if (!response.ok) throw new Error("Failed to fetch accounts");
      const data = await response.json();
      setAccounts(data.accounts);
    } catch (error) {
      toast.error("Failed to load WhatsApp accounts");
    } finally {
      setIsLoading(false);
    }
  };

  const handleInputChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const { name, value } = e.target;
    setFormData((prev) => ({ ...prev, [name]: value }));
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    
    if (!formData.phoneNumberId || !formData.wabaId || !formData.accessToken || !formData.appSecret) {
      toast.error("All fields are required");
      return;
    }

    try {
      const response = await fetch("/api/whatsapp/accounts", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(formData),
      });

      if (!response.ok) {
        const error = await response.json();
        throw new Error(error.message || "Failed to create account");
      }

      toast.success("WhatsApp account added successfully!");
      setIsDialogOpen(false);
      setFormData({
        phoneNumberId: "",
        wabaId: "",
        accessToken: "",
        appSecret: "",
      });
      fetchAccounts();
    } catch (error) {
      toast.error(error instanceof Error ? error.message : "Failed to add account");
    }
  };

  const handleDelete = async () => {
    if (!selectedAccount) return;

    try {
      const response = await fetch(`/api/whatsapp/accounts/${selectedAccount.id}`, {
        method: "DELETE",
      });

      if (!response.ok) {
        const error = await response.json();
        throw new Error(error.message || "Failed to delete account");
      }

      toast.success("WhatsApp account deleted successfully!");
      setIsDeleteDialogOpen(false);
      setSelectedAccount(null);
      fetchAccounts();
    } catch (error) {
      toast.error(error instanceof Error ? error.message : "Failed to delete account");
    }
  };

  const handleToggleActive = async (account: WhatsAppAccount) => {
    try {
      const response = await fetch(`/api/whatsapp/accounts/${account.id}`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ isActive: !account.isActive }),
      });

      if (!response.ok) {
        const error = await response.json();
        throw new Error(error.message || "Failed to update account");
      }

      toast.success(`Account ${account.isActive ? "deactivated" : "activated"} successfully!`);
      fetchAccounts();
    } catch (error) {
      toast.error(error instanceof Error ? error.message : "Failed to update account");
    }
  };

  const copyToClipboard = (text: string, key: string) => {
    navigator.clipboard.writeText(text);
    setCopied({ ...copied, [key]: true });
    setTimeout(() => setCopied({ ...copied, [key]: false }), 2000);
  };

  const getWebhookUrl = (verifyToken: string) => {
    return `${window.location.origin}/api/webhook/${verifyToken}`;
  };

  if (isLoading) {
    return (
      <div className="flex items-center justify-center min-h-[400px]">
        <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-primary"></div>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between flex-wrap gap-4">
        <div>
          <h1 className="text-3xl font-bold tracking-tight">WhatsApp Accounts</h1>
          <p className="text-muted-foreground">
            Manage your WhatsApp Business API connections
          </p>
        </div>
        <div className="flex gap-2">
          <WhatsAppGuideModal />
          <Button onClick={() => setIsDialogOpen(true)}>
            <Plus className="mr-2 h-4 w-4" />
            Add Account
          </Button>
        </div>
      </div>

      {accounts.length === 0 ? (
        <Card>
          <CardContent className="flex flex-col items-center justify-center py-12">
            <Phone className="h-12 w-12 text-muted-foreground mb-4" />
            <h3 className="text-lg font-semibold mb-2">No WhatsApp accounts</h3>
            <p className="text-sm text-muted-foreground text-center max-w-sm">
              Connect your first WhatsApp Business API account to start sending and receiving messages.
            </p>
            <div className="flex gap-2 mt-4">
              <Button onClick={() => setIsDialogOpen(true)}>
                <Plus className="mr-2 h-4 w-4" />
                Add Your First Account
              </Button>
              <WhatsAppGuideModal />
            </div>
          </CardContent>
        </Card>
      ) : (
        <div className="grid gap-6">
          {accounts.map((account) => (
            <Card key={account.id}>
              <CardHeader>
                <div className="flex items-start justify-between">
                  <div className="space-y-1">
                    <div className="flex items-center gap-3">
                      <CardTitle className="text-lg">
                        WhatsApp Account
                      </CardTitle>
                      <Badge variant={account.isActive ? "default" : "secondary"}>
                        {account.isActive ? "Active" : "Inactive"}
                      </Badge>
                    </div>
                    <CardDescription>
                      Phone Number ID: {account.phoneNumberId}
                    </CardDescription>
                  </div>
                  <div className="flex gap-2">
                    <Button
                      variant="outline"
                      size="sm"
                      onClick={() => handleToggleActive(account)}
                    >
                      {account.isActive ? "Deactivate" : "Activate"}
                    </Button>
                    <Button
                      variant="destructive"
                      size="sm"
                      onClick={() => {
                        setSelectedAccount(account);
                        setIsDeleteDialogOpen(true);
                      }}
                    >
                      <Trash2 className="h-4 w-4" />
                    </Button>
                  </div>
                </div>
              </CardHeader>
              <CardContent>
                <div className="flex justify-end mb-4">
                  <WhatsAppGuideModal 
                    verifyToken={account.verifyToken}
                    webhookUrl={getWebhookUrl(account.verifyToken)}
                  />
                </div>
                <Tabs defaultValue="details" className="w-full">
                  <TabsList>
                    <TabsTrigger value="details">Details</TabsTrigger>
                    <TabsTrigger value="webhook">Webhook</TabsTrigger>
                  </TabsList>
                  <TabsContent value="details" className="space-y-4">
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                      <div>
                        <Label className="text-sm text-muted-foreground">WABA ID</Label>
                        <p className="font-mono text-sm">{account.wabaId}</p>
                      </div>
                      <div>
                        <Label className="text-sm text-muted-foreground">Phone Number ID</Label>
                        <p className="font-mono text-sm">{account.phoneNumberId}</p>
                      </div>
                      <div>
                        <Label className="text-sm text-muted-foreground">Access Token</Label>
                        <div className="flex items-center gap-2">
                          <p className="font-mono text-sm">
                            {showSecret[account.id] ? account.accessToken : "••••••••••••••••"}
                          </p>
                          <Button
                            variant="ghost"
                            size="sm"
                            onClick={() => setShowSecret({
                              ...showSecret,
                              [account.id]: !showSecret[account.id]
                            })}
                          >
                            {showSecret[account.id] ? (
                              <EyeOff className="h-4 w-4" />
                            ) : (
                              <Eye className="h-4 w-4" />
                            )}
                          </Button>
                          <Button
                            variant="ghost"
                            size="sm"
                            onClick={() => copyToClipboard(account.accessToken, `token-${account.id}`)}
                          >
                            {copied[`token-${account.id}`] ? (
                              <Check className="h-4 w-4 text-green-500" />
                            ) : (
                              <Copy className="h-4 w-4" />
                            )}
                          </Button>
                        </div>
                      </div>
                      <div>
                        <Label className="text-sm text-muted-foreground">App Secret</Label>
                        <div className="flex items-center gap-2">
                          <p className="font-mono text-sm">
                            {showSecret[`secret-${account.id}`] ? account.appSecret : "••••••••••••••••"}
                          </p>
                          <Button
                            variant="ghost"
                            size="sm"
                            onClick={() => setShowSecret({
                              ...showSecret,
                              [`secret-${account.id}`]: !showSecret[`secret-${account.id}`]
                            })}
                          >
                            {showSecret[`secret-${account.id}`] ? (
                              <EyeOff className="h-4 w-4" />
                            ) : (
                              <Eye className="h-4 w-4" />
                            )}
                          </Button>
                          <Button
                            variant="ghost"
                            size="sm"
                            onClick={() => copyToClipboard(account.appSecret, `secret-${account.id}`)}
                          >
                            {copied[`secret-${account.id}`] ? (
                              <Check className="h-4 w-4 text-green-500" />
                            ) : (
                              <Copy className="h-4 w-4" />
                            )}
                          </Button>
                        </div>
                      </div>
                      <div>
                        <Label className="text-sm text-muted-foreground">Created At</Label>
                        <p className="text-sm">
                          {new Date(account.createdAt).toLocaleDateString()}
                        </p>
                      </div>
                      <div>
                        <Label className="text-sm text-muted-foreground">Verify Token</Label>
                        <div className="flex items-center gap-2">
                          <p className="font-mono text-sm">{account.verifyToken}</p>
                          <Button
                            variant="ghost"
                            size="sm"
                            onClick={() => copyToClipboard(account.verifyToken, `verify-${account.id}`)}
                          >
                            {copied[`verify-${account.id}`] ? (
                              <Check className="h-4 w-4 text-green-500" />
                            ) : (
                              <Copy className="h-4 w-4" />
                            )}
                          </Button>
                        </div>
                      </div>
                    </div>
                  </TabsContent>
                  <TabsContent value="webhook">
                    <Alert>
                      <AlertCircle className="h-4 w-4" />
                      <AlertTitle>Webhook Configuration</AlertTitle>
                      <AlertDescription>
                        Use this URL and Verify Token to configure your WhatsApp Business API webhook
                      </AlertDescription>
                    </Alert>
                    <div className="mt-4 space-y-4">
                      <div>
                        <Label className="text-sm text-muted-foreground">Webhook URL</Label>
                        <div className="flex items-center gap-2 mt-1">
                          <Input
                            value={getWebhookUrl(account.verifyToken)}
                            readOnly
                            className="font-mono text-sm"
                          />
                          <Button
                            variant="outline"
                            size="sm"
                            onClick={() => copyToClipboard(getWebhookUrl(account.verifyToken), `webhook-${account.id}`)}
                          >
                            {copied[`webhook-${account.id}`] ? (
                              <Check className="h-4 w-4 text-green-500" />
                            ) : (
                              <Copy className="h-4 w-4" />
                            )}
                          </Button>
                        </div>
                      </div>
                      <div>
                        <Label className="text-sm text-muted-foreground">Verify Token</Label>
                        <div className="flex items-center gap-2 mt-1">
                          <Input
                            value={account.verifyToken}
                            readOnly
                            className="font-mono text-sm"
                          />
                          <Button
                            variant="outline"
                            size="sm"
                            onClick={() => copyToClipboard(account.verifyToken, `verify2-${account.id}`)}
                          >
                            {copied[`verify2-${account.id}`] ? (
                              <Check className="h-4 w-4 text-green-500" />
                            ) : (
                              <Copy className="h-4 w-4" />
                            )}
                          </Button>
                        </div>
                      </div>
                      <div className="bg-muted p-4 rounded-lg">
                        <h4 className="text-sm font-semibold mb-2">How to configure:</h4>
                        <ol className="text-sm text-muted-foreground space-y-1 list-decimal list-inside">
                          <li>Go to your Meta Developer Dashboard</li>
                          <li>Select your WhatsApp Business App</li>
                          <li>Go to Webhook settings</li>
                          <li>Paste the Webhook URL above</li>
                          <li>Paste the Verify Token above</li>
                          <li>Subscribe to messages, statuses, and calls events</li>
                        </ol>
                      </div>
                    </div>
                  </TabsContent>
                </Tabs>
              </CardContent>
            </Card>
          ))}
        </div>
      )}

      {/* Add Account Dialog */}
      <Dialog open={isDialogOpen} onOpenChange={setIsDialogOpen}>
        <DialogContent className="max-w-md">
          <DialogHeader>
            <DialogTitle>Add WhatsApp Account</DialogTitle>
            <DialogDescription>
              Enter your WhatsApp Business API credentials to connect your account.
            </DialogDescription>
          </DialogHeader>
          <form onSubmit={handleSubmit}>
            <div className="space-y-4 py-4">
              <div>
                <Label htmlFor="phoneNumberId">Phone Number ID</Label>
                <Input
                  id="phoneNumberId"
                  name="phoneNumberId"
                  placeholder="123456789012345"
                  value={formData.phoneNumberId}
                  onChange={handleInputChange}
                  required
                />
              </div>
              <div>
                <Label htmlFor="wabaId">WABA ID (WhatsApp Business Account ID)</Label>
                <Input
                  id="wabaId"
                  name="wabaId"
                  placeholder="123456789012345"
                  value={formData.wabaId}
                  onChange={handleInputChange}
                  required
                />
              </div>
              <div>
                <Label htmlFor="accessToken">Access Token</Label>
                <Input
                  id="accessToken"
                  name="accessToken"
                  type="password"
                  placeholder="EAA..."
                  value={formData.accessToken}
                  onChange={handleInputChange}
                  required
                />
              </div>
              <div>
                <Label htmlFor="appSecret">App Secret</Label>
                <Input
                  id="appSecret"
                  name="appSecret"
                  type="password"
                  placeholder="Your Meta App Secret"
                  value={formData.appSecret}
                  onChange={handleInputChange}
                  required
                />
              </div>
            </div>
            <DialogFooter>
              <Button type="button" variant="outline" onClick={() => setIsDialogOpen(false)}>
                Cancel
              </Button>
              <Button type="submit">Add Account</Button>
            </DialogFooter>
          </form>
        </DialogContent>
      </Dialog>

      {/* Delete Confirmation Dialog */}
      <AlertDialog open={isDeleteDialogOpen} onOpenChange={setIsDeleteDialogOpen}>
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle>Are you sure?</AlertDialogTitle>
            <AlertDialogDescription>
              This action cannot be undone. This will permanently delete the WhatsApp account
              and all associated data.
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel onClick={() => setSelectedAccount(null)}>Cancel</AlertDialogCancel>
            <AlertDialogAction onClick={handleDelete} className="bg-destructive text-destructive-foreground">
              Delete
            </AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
    </div>
  );
}