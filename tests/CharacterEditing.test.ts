import { afterAll, beforeAll, describe, expect, it } from "vitest";
import { doc, getDoc, setDoc  } from "firebase/firestore";
import { initializeTestEnvironment, type RulesTestEnvironment, assertSucceeds, assertFails, } from "@firebase/rules-unit-testing";
import { type NewCharacter } from "../src/domain/character";
import { FirestoreCharacterRepository } from "../src/data/FirestoreCharacterRepository";

import { readFile } from "node:fs/promises";

describe("FirestoreCharacterRepository.update", () => {
	
	let testEnv: RulesTestEnvironment;
	
	//initilize the rules test env with the rules file and connect to the emulator
	beforeAll(async () => {
		const rules = await readFile("firestore.rules", "utf8");
		
		testEnv = await initializeTestEnvironment({
			projectId: "demo-character-sheet",
			firestore: {
				rules,
				host: "127.0.0.1",
				port: 8080,
			},
		});
	});
	
	it("updates the character document at the specified owner's path", async () => {
		await testEnv.clearFirestore();
		
		await testEnv.withSecurityRulesDisabled(async (context) => {
			await setDoc(
				doc(context.firestore(), "users/alice/characters/hero1"),
				{
					ownerId: "alice",
					name: "Old Hero",
					className: "Fighter",
					level: 1,
					abilityScores: { str: 16, dex: 12, con: 14, int: 10, wis: 10, cha: 8 },
					hitPoints: { current: 12, maximum: 12, temporary: 0 },
				},
			);
		});
		
		const aliceDb = testEnv.authenticatedContext("alice").firestore();
		const repository = new FirestoreCharacterRepository(aliceDb);
		
		const updatedCharacter: NewCharacter = {
			name: "Updated Hero",
			className: "Paladin",
			level: 2,
			abilityScores: { str: 16, dex: 12, con: 14, int: 10, cha: 8 },
			hitPoints: { current: 18, maximum: 18, temporary: 0 }
		};
		
		const result = await repository.update("alice", "hero1", updatedCharacter);
		
		const savedDoc = await getDoc(
			doc(aliceDb, "users/alice/characters/hero1"),
		);
		
		expect(result).toEqual({
			...updatedCharacter,
			id: "hero1",
			ownerId: "alice",
		});
		expect(savedDoc.data()).toEqual({
			...updatedCharacter,
			ownerId: "alice",
		});
	});




	it.todo("returns the updated character with the same document ID and owner ID");
	it.todo("rejects when the target character document does not exist");
	it.todo("propagates Firestore permission and network errors");
	
	afterAll(async () => {
		await testEnv.cleanup();
	});
});

describe("CharacterService.updatePrivateCharacter", () => {
	it.todo("gets the signed-in user's ID and delegates the update to the repository");
	it.todo("rejects when there is no signed-in user without calling the repository");
});

describe("CreateCharacterPage edit mode", () => {
	it.todo("initializes the form fields from the selected character");
	it.todo("submits the edited character fields to onSave");
	it.todo("does not call onSave when current hit points exceed maximum hit points");
	it.todo("displays a save error and keeps the form open when onSave rejects");
});

	describe("character editing flow", () => {
	it.todo("opens the selected character in edit mode from its Edit button");
	it.todo("updates the matching character in the list only after the save succeeds");
	it.todo("shows the saved values after refreshing the character list");
});