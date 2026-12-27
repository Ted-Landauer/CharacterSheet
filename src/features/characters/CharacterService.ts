import type { CurrentUser } from "../../auth/CurrentUser";
import type { CharacterRepository } from "../../data/CharacterRepository";
import type { Character, NewCharacter } from "../../domain/character";

export class CharacterService {
	
  private readonly currentUser: CurrentUser;
  private readonly characters: CharacterRepository;
  
  constructor(
    currentUser: CurrentUser,
    characters: CharacterRepository,
  ) {
	  this.currentUser = currentUser;
	  this.characters = characters;
  }

  async createPrivateCharacter(input: NewCharacter): Promise<Character> {
    const ownerId = this.requireUserId();
    return this.characters.create(ownerId, input);
  }

  async deletePrivateCharacter(characterId: string): Promise<void> {
    const ownerId = this.requireUserId();
    await this.characters.delete(ownerId, characterId);
  }

  private requireUserId(): string {
    const userId = this.currentUser.getId();
    if (!userId) {
      throw new Error("Sign in is required to manage characters");
    }
    return userId;
  }
}
