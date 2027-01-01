import type { Character, NewCharacter } from "../domain/character";

export interface CharacterRepository {
  create(ownerId: string, input: NewCharacter): Promise<Character>;
  delete(ownerId: string, characterId: string): Promise<void>;
  
  listForOwner(ownerId: string): Promise<Character[]>;
  
}
