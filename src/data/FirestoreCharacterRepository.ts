import type { Character, NewCharacter } from "../domain/character";
import type { CharacterRepository } from "./CharacterRepository";

export class FirestoreCharacterRepository implements CharacterRepository {
  async create(_ownerId: string, _input: NewCharacter): Promise<Character> {
    throw new Error("Not implemented");
  }

  async delete(_ownerId: string, _characterId: string): Promise<void> {
    throw new Error("Not implemented");
  }
}
