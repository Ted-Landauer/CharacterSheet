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
		const ownerId = await this.requireUserId();
		
		return this.characters.create(ownerId, input);

	}

	async deletePrivateCharacter(characterId: string): Promise<void> {
		const ownerId = await this.requireUserId();
		await this.characters.delete(ownerId, characterId);

	}

	async updatePrivateCharacter(characterId: string, input: NewCharacter): Promise<Character> {
		const ownerId = await this.requireUserId();

		return this.characters.update(ownerId, characterId, input);
		
	}

	private async requireUserId(): Promise<string> {
		const userId = await this.currentUser.getId();
		if (!userId) {
			throw new Error("Sign in is required to manage characters");
		
		}
		
		return userId;

	}

	async listPrivateCharacters(): Promise<Character[]> {
		const ownerId = await this.requireUserId();

		return this.characters.listForOwner(ownerId);
		
	}
  
}