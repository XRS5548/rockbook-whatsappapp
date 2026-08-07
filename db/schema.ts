import { pgTable, text, timestamp, uuid, pgEnum, jsonb, boolean, uniqueIndex, varchar } from "drizzle-orm/pg-core";

// ==========================================
// 1. SAAS USERS (Aapke platform ke customers)
// ==========================================
export const users = pgTable("users", {
  id: uuid("id").defaultRandom().primaryKey(),
  email: text("email").notNull().unique(),
  name: text("name").notNull(),
  passwordHash: text("password_hash"), // Agar custom auth hai
  createdAt: timestamp("created_at").defaultNow().notNull(),
});

// ==========================================
// 2. WHATSAPP CONNECTIONS (Users ke API details)
// ==========================================
// Har user apna Meta App ID, Token wagarah yahan save karega
export const whatsappConnections = pgTable("whatsapp_connections", {
  id: uuid("id").defaultRandom().primaryKey(),
  userId: uuid("user_id")
    .references(() => users.id, { onDelete: "cascade" })
    .notNull(),
  
  // Meta API Credentials
  phoneNumberId: text("phone_number_id").notNull(),
  wabaId: text("waba_id").notNull(),
  accessToken: text("access_token").notNull(),
  appSecret: text("app_secret").notNull(), 
  
  // Aapke system generated token (taaki har user ka webhook verify ho sake)
  verifyToken: text("verify_token").notNull().unique(), 
  
  isActive: boolean("is_active").default(true),
  createdAt: timestamp("created_at").defaultNow().notNull(),
});

// ==========================================
// 3. CONTACTS (Aapke users ke end-customers)
// ==========================================
// Jo log aapke users ko WhatsApp par message karenge
export const contacts = pgTable("contacts", {
  id: uuid("id").defaultRandom().primaryKey(),
  connectionId: uuid("connection_id")
    .references(() => whatsappConnections.id, { onDelete: "cascade" })
    .notNull(),
  phoneNumber: text("phone_number").notNull(), // End-customer ka WhatsApp number
  name: text("name"), // End-customer ka naam
  createdAt: timestamp("created_at").defaultNow().notNull(),
}, (table) => {
  return {
    // Ek connection mein ek phone number dobara add na ho (Unique constraint)
    contactUniqueIdx: uniqueIndex("contact_unique_idx").on(table.connectionId, table.phoneNumber),
  };
});

// ==========================================
// 4. MESSAGES (Chats)
// ==========================================
export const messageDirectionEnum = pgEnum("message_direction", ["inbound", "outbound"]);
export const messageStatusEnum = pgEnum("message_status", ["sent", "delivered", "read", "failed"]);

export const messages = pgTable("messages", {
  id: uuid("id").defaultRandom().primaryKey(),
  
  // Ye message kis SaaS user ke account ka hai
  connectionId: uuid("connection_id")
    .references(() => whatsappConnections.id, { onDelete: "cascade" })
    .notNull(),
    
  // Ye message kis end-customer se linked hai
  contactId: uuid("contact_id")
    .references(() => contacts.id, { onDelete: "cascade" })
    .notNull(),
  
  waMessageId: text("wa_message_id").unique().notNull(), // WhatsApp WAMID
  
  direction: messageDirectionEnum("direction").notNull(),
  type: text("type").notNull(), // text, image, template, etc.
  
  text: text("text"), // Text content
  payload: jsonb("payload"), // Media links, button clicks wagarah ke liye
  
  status: messageStatusEnum("status").default("sent").notNull(),
  createdAt: timestamp("created_at").defaultNow().notNull(),
});



export const passwordResetTokens = pgTable("password_reset_tokens", {
  id: text("id").primaryKey(),
  email: varchar("email", { length: 255 }).notNull().unique(),
  token: text("token").notNull(),
  expires: timestamp("expires").notNull(),
  createdAt: timestamp("created_at").defaultNow().notNull(),
});