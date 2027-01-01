import type { Character, NewCharacter } from "../domain/character";

export interface CharacterRepository {
	create(ownerId: string, input: NewCharacter): Promise<Character>;
	delete(ownerId: string, characterId: string): Promise<void>;
	update(ownerId: string, characterId: string, input: NewCharacter): Promise<Character>;

	listForOwner(ownerId: string): Promise<Character[]>;
  
}
