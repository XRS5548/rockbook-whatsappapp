"use client";

import { useState } from "react";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import {
  Alert,
  AlertDescription,
  AlertTitle,
} from "@/components/ui/alert";
import {
  BookOpen,
  Link2,
  Key,
  Smartphone,
  Settings,
  CheckCircle2,
  AlertCircle,
  ExternalLink,
  Copy,
  Check,
  ArrowRight,
} from "lucide-react";

interface WhatsAppGuideModalProps {
  verifyToken?: string;
  webhookUrl?: string;
}

export function WhatsAppGuideModal({ verifyToken, webhookUrl }: WhatsAppGuideModalProps) {
  const [copied, setCopied] = useState<{ [key: string]: boolean }>({});

  const copyToClipboard = (text: string, key: string) => {
    navigator.clipboard.writeText(text);
    setCopied({ ...copied, [key]: true });
    setTimeout(() => setCopied({ ...copied, [key]: false }), 2000);
  };

  return (
    <Dialog>
      <DialogTrigger >
        <Button variant="outline">
          <BookOpen className="mr-2 h-4 w-4" />
          Setup Guide
        </Button>
      </DialogTrigger>
      <DialogContent className="max-w-3xl max-h-[90vh] overflow-y-auto">
        <DialogHeader>
          <DialogTitle className="text-2xl">WhatsApp Business API Setup Guide</DialogTitle>
          <DialogDescription>
            Complete guide to set up your WhatsApp Business API webhook
          </DialogDescription>
        </DialogHeader>

        <div className="space-y-6 py-4">
          <Tabs defaultValue="prerequisites" className="w-full">
            <TabsList className="grid w-full grid-cols-3">
              <TabsTrigger value="prerequisites">Prerequisites</TabsTrigger>
              <TabsTrigger value="setup">Setup Steps</TabsTrigger>
              <TabsTrigger value="webhook">Webhook Config</TabsTrigger>
            </TabsList>

            {/* Prerequisites Tab */}
            <TabsContent value="prerequisites" className="space-y-4">
              <Alert>
                <AlertCircle className="h-4 w-4" />
                <AlertTitle>Before You Start</AlertTitle>
                <AlertDescription>
                  Make sure you have the following ready before proceeding
                </AlertDescription>
              </Alert>

              <div className="grid gap-4">
                <Card>
                  <CardHeader className="pb-3">
                    <div className="flex items-center gap-2">
                      <Smartphone className="h-5 w-5 text-primary" />
                      <CardTitle className="text-base">Meta Business Account</CardTitle>
                    </div>
                    <CardDescription>
                      You need an active Meta Business Account
                    </CardDescription>
                  </CardHeader>
                  <CardContent>
                    <ul className="text-sm space-y-2 list-disc list-inside text-muted-foreground">
                      <li>Go to <a href="https://business.facebook.com" target="_blank" rel="noopener noreferrer" className="text-primary hover:underline">Meta Business Suite</a></li>
                      <li>Create or verify your business account</li>
                      <li>Have your business verification ready</li>
                    </ul>
                  </CardContent>
                </Card>

                <Card>
                  <CardHeader className="pb-3">
                    <div className="flex items-center gap-2">
                      <Settings className="h-5 w-5 text-primary" />
                      <CardTitle className="text-base">WhatsApp Business Account (WABA)</CardTitle>
                    </div>
                    <CardDescription>
                      Create a WhatsApp Business Account
                    </CardDescription>
                  </CardHeader>
                  <CardContent>
                    <ul className="text-sm space-y-2 list-disc list-inside text-muted-foreground">
                      <li>Go to <a href="https://developers.facebook.com" target="_blank" rel="noopener noreferrer" className="text-primary hover:underline">Meta Developers</a></li>
                      <li>Create a new WhatsApp Business App</li>
                      <li>Set up your WABA and phone number</li>
                      <li>Get your Phone Number ID and WABA ID</li>
                    </ul>
                  </CardContent>
                </Card>

                <Card>
                  <CardHeader className="pb-3">
                    <div className="flex items-center gap-2">
                      <Key className="h-5 w-5 text-primary" />
                      <CardTitle className="text-base">API Credentials</CardTitle>
                    </div>
                    <CardDescription>
                      You'll need the following credentials
                    </CardDescription>
                  </CardHeader>
                  <CardContent>
                    <ul className="text-sm space-y-2 list-disc list-inside text-muted-foreground">
                      <li><strong>Phone Number ID</strong> - Your WhatsApp phone number ID</li>
                      <li><strong>WABA ID</strong> - Your WhatsApp Business Account ID</li>
                      <li><strong>Access Token</strong> - Permanent or temporary access token</li>
                      <li><strong>App Secret</strong> - Your Meta App Secret</li>
                    </ul>
                  </CardContent>
                </Card>
              </div>
            </TabsContent>

            {/* Setup Steps Tab */}
            <TabsContent value="setup" className="space-y-4">
              <Alert className="bg-primary/5 border-primary/20">
                <AlertCircle className="h-4 w-4 text-primary" />
                <AlertTitle>Step-by-Step Setup</AlertTitle>
                <AlertDescription>
                  Follow these steps to set up your WhatsApp Business API
                </AlertDescription>
              </Alert>

              <div className="space-y-4">
                <Card>
                  <CardHeader className="pb-3">
                    <div className="flex items-center gap-2">
                      <Badge variant="outline" className="rounded-full">1</Badge>
                      <CardTitle className="text-base">Create Meta Developer App</CardTitle>
                    </div>
                  </CardHeader>
                  <CardContent>
                    <ol className="text-sm space-y-2 list-decimal list-inside text-muted-foreground">
                      <li>Visit <a href="https://developers.facebook.com/apps/" target="_blank" rel="noopener noreferrer" className="text-primary hover:underline">Meta Developer Apps</a></li>
                      <li>Click "Create App" and select "Business"</li>
                      <li>Add WhatsApp product to your app</li>
                      <li>Complete the basic setup</li>
                    </ol>
                  </CardContent>
                </Card>

                <Card>
                  <CardHeader className="pb-3">
                    <div className="flex items-center gap-2">
                      <Badge variant="outline" className="rounded-full">2</Badge>
                      <CardTitle className="text-base">Get Your Credentials</CardTitle>
                    </div>
                  </CardHeader>
                  <CardContent>
                    <ol className="text-sm space-y-2 list-decimal list-inside text-muted-foreground">
                      <li>Go to "WhatsApp" &gt; "Getting Started"</li>
                      <li>Copy your <strong>Phone Number ID</strong></li>
                      <li>Copy your <strong>WABA ID</strong></li>
                      <li>Generate a temporary access token</li>
                      <li>Copy your <strong>App Secret</strong> from app settings</li>
                    </ol>
                    <div className="mt-4 bg-muted p-3 rounded-lg">
                      <p className="text-xs text-muted-foreground">
                        💡 Tip: Save these credentials securely. You'll need them to connect your account.
                      </p>
                    </div>
                  </CardContent>
                </Card>

                <Card>
                  <CardHeader className="pb-3">
                    <div className="flex items-center gap-2">
                      <Badge variant="outline" className="rounded-full">3</Badge>
                      <CardTitle className="text-base">Add Account to Rockbook</CardTitle>
                    </div>
                  </CardHeader>
                  <CardContent>
                    <ol className="text-sm space-y-2 list-decimal list-inside text-muted-foreground">
                      <li>Click "Add Account" button on this page</li>
                      <li>Fill in all the credentials you collected</li>
                      <li>Click "Add Account" to save</li>
                      <li>Your account will appear in the list</li>
                    </ol>
                    <div className="mt-4 bg-primary/5 p-3 rounded-lg border border-primary/20">
                      <p className="text-sm font-medium text-primary">Your Account Details will be:</p>
                      <ul className="text-xs space-y-1 mt-2 text-muted-foreground">
                        <li>• Phone Number ID: {verifyToken ? "Auto-filled from your account" : "Your Phone Number ID"}</li>
                        <li>• WABA ID: {verifyToken ? "Auto-filled from your account" : "Your WABA ID"}</li>
                        <li>• Access Token: Securely stored</li>
                        <li>• App Secret: Securely stored</li>
                      </ul>
                    </div>
                  </CardContent>
                </Card>
              </div>
            </TabsContent>

            {/* Webhook Config Tab */}
            <TabsContent value="webhook" className="space-y-4">
              {verifyToken && webhookUrl ? (
                <>
                  <Alert className="bg-green-500/5 border-green-500/20">
                    <CheckCircle2 className="h-4 w-4 text-green-500" />
                    <AlertTitle>Your Webhook Configuration</AlertTitle>
                    <AlertDescription>
                      Use these details to configure your webhook in Meta Developers
                    </AlertDescription>
                  </Alert>

                  <div className="space-y-4">
                    <div>
                      <Label className="text-sm font-medium">Webhook URL</Label>
                      <div className="flex items-center gap-2 mt-1">
                        <Input
                          value={webhookUrl}
                          readOnly
                          className="font-mono text-sm bg-muted"
                        />
                        <Button
                          variant="outline"
                          size="sm"
                          onClick={() => copyToClipboard(webhookUrl, "webhook-url")}
                        >
                          {copied["webhook-url"] ? (
                            <Check className="h-4 w-4 text-green-500" />
                          ) : (
                            <Copy className="h-4 w-4" />
                          )}
                        </Button>
                      </div>
                    </div>

                    <div>
                      <Label className="text-sm font-medium">Verify Token</Label>
                      <div className="flex items-center gap-2 mt-1">
                        <Input
                          value={verifyToken}
                          readOnly
                          className="font-mono text-sm bg-muted"
                        />
                        <Button
                          variant="outline"
                          size="sm"
                          onClick={() => copyToClipboard(verifyToken, "verify-token")}
                        >
                          {copied["verify-token"] ? (
                            <Check className="h-4 w-4 text-green-500" />
                          ) : (
                            <Copy className="h-4 w-4" />
                          )}
                        </Button>
                      </div>
                    </div>
                  </div>
                </>
              ) : (
                <Alert>
                  <AlertCircle className="h-4 w-4" />
                  <AlertTitle>No Account Selected</AlertTitle>
                  <AlertDescription>
                    Please add a WhatsApp account first to see your webhook configuration.
                  </AlertDescription>
                </Alert>
              )}

              <Card>
                <CardHeader>
                  <CardTitle className="text-base">Configure Webhook in Meta</CardTitle>
                  <CardDescription>
                    Follow these steps to set up your webhook
                  </CardDescription>
                </CardHeader>
                <CardContent className="space-y-4">
                  <ol className="text-sm space-y-3 list-decimal list-inside text-muted-foreground">
                    <li>
                      Go to your Meta Developer App
                      <div className="ml-6 mt-1 text-xs">
                        <a href="https://developers.facebook.com/apps/" target="_blank" rel="noopener noreferrer" className="text-primary hover:underline">
                          https://developers.facebook.com/apps/
                        </a>
                      </div>
                    </li>
                    <li>
                      Navigate to: <strong>WhatsApp</strong> → <strong>Configuration</strong>
                    </li>
                    <li>
                      Click on <strong>Edit</strong> in the Webhook section
                    </li>
                    <li>
                      Paste the <strong>Webhook URL</strong> from above
                    </li>
                    <li>
                      Paste the <strong>Verify Token</strong> from above
                    </li>
                    <li>
                      Click <strong>Verify and Save</strong>
                      <div className="ml-6 mt-1 text-xs text-muted-foreground">
                        ✅ Meta will send a GET request to verify your webhook
                      </div>
                    </li>
                    <li>
                      Subscribe to events:
                      <div className="ml-6 mt-1 space-y-1 text-xs">
                        <Badge variant="outline" className="mr-1">messages</Badge>
                        <Badge variant="outline" className="mr-1">message_deliveries</Badge>
                        <Badge variant="outline" className="mr-1">message_reads</Badge>
                        <Badge variant="outline">calls</Badge>
                      </div>
                    </li>
                  </ol>

                  <div className="bg-muted p-4 rounded-lg mt-4">
                    <h4 className="text-sm font-semibold mb-2 flex items-center gap-2">
                      <Link2 className="h-4 w-4" />
                      Webhook Test Tool
                    </h4>
                    <p className="text-xs text-muted-foreground">
                      You can test your webhook using Meta's test tool in the developer dashboard.
                      Send a test message to verify everything is working correctly.
                    </p>
                  </div>
                </CardContent>
              </Card>

              <Card>
                <CardHeader>
                  <CardTitle className="text-base flex items-center gap-2">
                    <CheckCircle2 className="h-4 w-4 text-green-500" />
                    Verification Checklist
                  </CardTitle>
                </CardHeader>
                <CardContent>
                  <ul className="text-sm space-y-2 text-muted-foreground">
                    <li className="flex items-start gap-2">
                      <CheckCircle2 className="h-4 w-4 text-green-500 mt-0.5" />
                      Webhook URL is accessible from Meta servers
                    </li>
                    <li className="flex items-start gap-2">
                      <CheckCircle2 className="h-4 w-4 text-green-500 mt-0.5" />
                      Verify Token matches your configuration
                    </li>
                    <li className="flex items-start gap-2">
                      <CheckCircle2 className="h-4 w-4 text-green-500 mt-0.5" />
                      All required events are subscribed
                    </li>
                    <li className="flex items-start gap-2">
                      <CheckCircle2 className="h-4 w-4 text-green-500 mt-0.5" />
                      Messages are being received and processed
                    </li>
                  </ul>
                </CardContent>
              </Card>
            </TabsContent>
          </Tabs>
        </div>
      </DialogContent>
    </Dialog>
  );
}