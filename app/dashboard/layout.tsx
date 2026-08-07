import { Metadata } from "next";
import { LayoutClient } from "./LayoutClient";

export const metadata: Metadata = {
  title: "Dashboard | Rockbook",
  description: "Manage your WhatsApp connections and account settings",
};

export default function DashboardLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return <LayoutClient>{children}</LayoutClient>;
}