export type AuthState =
  | { status: "loading" }
  | { status: "signedOut" }
  | { status: "signedIn"; userId: string }
  | { status: "error"; error: Error };
  
export interface CurrentUser {
  getId(): Promise<string | null>;
  subscribe(listener: (state: AuthState) => void): () => void;
  signIn(email: string, password: string): Promise<void>;
  signOut(): Promise<void>;
}