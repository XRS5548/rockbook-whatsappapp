// lib/token-store.ts

interface TokenData {
  token: string;
  expires: Date;
}

// In production, use a database like Redis, PostgreSQL, etc.
// This is a simple in-memory store for development
class TokenStore {
  private tokens: Map<string, TokenData> = new Map();

  set(email: string, token: string, expiresInHours: number = 1): void {
    const expires = new Date(Date.now() + expiresInHours * 60 * 60 * 1000);
    this.tokens.set(email, { token, expires });
    
    // Clean up expired tokens periodically
    this.cleanup();
  }

  get(email: string): TokenData | undefined {
    const data = this.tokens.get(email);
    if (!data) return undefined;
    
    // Check if token is expired
    if (new Date() > data.expires) {
      this.tokens.delete(email);
      return undefined;
    }
    
    return data;
  }

  delete(email: string): void {
    this.tokens.delete(email);
  }

  validate(email: string, token: string): boolean {
    const data = this.get(email);
    if (!data) return false;
    return data.token === token;
  }

  private cleanup(): void {
    const now = new Date();
    for (const [email, data] of this.tokens.entries()) {
      if (now > data.expires) {
        this.tokens.delete(email);
      }
    }
  }
}

// Singleton instance
export const tokenStore = new TokenStore();