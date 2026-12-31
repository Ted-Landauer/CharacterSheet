import type { Character, NewCharacter } from "../domain/character";
import type { CharacterRepository } from "./CharacterRepository";
import { Firestore, collection, doc, setDoc, getDoc } from "firebase/firestore";

export class FirestoreCharacterRepository implements CharacterRepository {
	
  private readonly db: Firestore;
	
  constructor(db: Firestore) {
	this.db = db;
  }
  
  
  
  async create(_ownerId: string, _input: NewCharacter): Promise<Character> {
    throw new Error("Not implemented");
  }

  async delete(_ownerId: string, _characterId: string): Promise<void> {
    throw new Error("Not implemented");
  }
  
  async listForOwner(ownerId: string): Promise<Character[]> {
	  
	const snapshot = await getDocs(
		collection(this.db, "users", ownerId, "characters"),
		
	);
	
	return snapshot.docs.map((characterDoc) => ({
		...characterDoc.data(),
		id: characterDoc.id,
		ownerId,
		
	}));
	
  }
	
	// TODO: query matching owner's characters from Firestore
	//throw new Error("Not implemented");
  }
}



// After that, the next implementation step is replacing the stub with a Firestore query scoped to users/{ownerId}/characters.