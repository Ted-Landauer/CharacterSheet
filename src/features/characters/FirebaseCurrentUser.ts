import { onAuthStateChanged, signOut, signInWithEmailAndPassword, type Auth} from "firebase/auth";
import type { AuthState, CurrentUser } from "./CurrentUser";

export class FirebaseCurrentUser implements CurrentUser {
  private readonly auth: Auth;
  constructor(auth: Auth) {
    this.auth = auth;
  }
  
  async getId(): Promise<string | null> {
	  
	return new Promise((resolve, reject) => {
		const unsubscribe = onAuthStateChanged( this.auth, (user) => {
				unsubscribe();
			
				resolve(user?.uid ?? null);
			},
			reject,
		);
	});
   
  }
  
  subscribe(_listener: (state: AuthState) => void): () => void {
	listener({ status: "loading" });
	
	return onAuthStateChanged(this.auth, (user) => {
		if (user) {
			listener({ status: "signedIn", userId: user.uid });
			
		} else {
			listener({ status: "signedOut" });
		}
	},
	(error) => {
		listener({ status: "error", error });
	},
	);
    
  }
  
  async signIn(email: string, password: string): Promise<void> {
	await signInWithEmailAndPassword(this.auth, email, password);
    
  }
  
  async signOut(): Promise<void> {
	await signOut(this.auth);
	
  }
  
}