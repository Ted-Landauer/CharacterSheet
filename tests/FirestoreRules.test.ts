import { beforeAll, beforeEach, afterAll, describe, it, expect } from "vitest";
import { initializeTestEnvironment, type RulesTestEnvironment, assertSucceeds, assertFails, } from "@firebase/rules-unit-testing";
import { doc, getDoc, setDoc, updateDoc, deleteDoc } from "firebase/firestore";
import { readFile } from "node:fs/promises";

describe("Firestore character ownership rules", () => {
	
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
	
	
	//seed the firestore with alice's character data
	beforeEach(async () => {
		await testEnv.clearFirestore();
		
		await testEnv.withSecurityRulesDisabled(async (context) => {
			const aliceCharacter = doc(
				context.firestore(),
				"users/alice/characters/hero1",
			);
			
			await setDoc(aliceCharacter, {
				ownerId: "alice",
				name: "Test Hero",
				level: 1,
				className: "Fighter",
				abilityScores: { str: 16, dex: 12, con: 14, int: 10, wis: 10, cha: 8, },
				hitPoints: { current: 12, maximum: 12, temporary: 0 },
			});
		});
		
	});

	it("allows Alice to read, update, and delete her character", async () => {
		// Use Alice's authenticated Firestore context; assert each operation succeeds.
		
		const aliceDb = testEnv.authenticatedContext("alice").firestore();
		const characterRef = doc(aliceDb, "users/alice/characters/hero1");
		
		const snapshot = await assertSucceeds(getDoc(characterRef));
		expect(snapshot.data()?.name).toBe("Test Hero");
		
		await assertSucceeds(updateDoc(characterRef, { name: "Updated Hero" }));
		await assertSucceeds(deleteDoc(characterRef));
	});

	it("denies Bob access to Alice's character", async () => {
		// Use Bob's authenticated context; assert read, update, and delete fail.

		const bobDb = testEnv.authenticatedContext("bob").firestore();
		const characterRef = doc(bobDb, "users/alice/characters/hero1");

		await assertFails(getDoc(characterRef));
			
		await assertFails(updateDoc(characterRef, { name: "Updated Hero" }));
		await assertFails(deleteDoc(characterRef));

	});

	it("denies unauthenticated access", async () => {
		// Use the unauthenticated context; assert read and write operations fail.

		const bobDb = testEnv.unauthenticatedContext("bob").firestore();
		const characterRef = doc(bobDb, "users/alice/characters/hero1");

		await assertFails(getDoc(characterRef));
			
		await assertFails(updateDoc(characterRef, { name: "Updated Hero" }));
		await assertFails(deleteDoc(characterRef));
	});

	it("allows Alice to create a character she owns", async () => {
		// Create under users/alice/characters/... with ownerId: "alice".
		
		const aliceDb = testEnv.authenticatedContext("alice").firestore();
		const characterRef = doc(aliceDb, "users/alice/characters/hero2");
		
		await assertSucceeds(
			setDoc(characterRef, {
				ownerId: "alice",
				name: "Test Hero 2",
				level: 1,
				className: "Wizard",
				abilityScores: { str: 8, dex: 14, con: 14, int: 20, wis: 11, cha: 9, },
				hitPoints: { current: 10, maximum: 10, temporary: 0 },
			}),
		);
	});

	it("denies creating a character with a mismatched owner", async () => {
		// Try Alice's path with ownerId: "bob", and Bob's path as Alice.
		
		const aliceDb = testEnv.authenticatedContext("alice").firestore();
		const characterRef = doc(aliceDb, "users/alice/characters/hero2");
		
		await assertFails(
			setDoc(characterRef, {
				ownerId: "bob",
				name: "Test Hero",
				level: 1,
				className: "Wizard",
				abilityScores: { str: 8, dex: 14, con: 14, int: 20, wis: 11, cha: 9, },
				hitPoints: { current: 10, maximum: 10, temporary: 0 },
			}),
		);
	});

	it("denies access outside the character path", async () => {
		// Try a document path not covered by the owner rule.
		
		const aliceDb = testEnv.authenticatedContext("alice").firestore();
		const outsidePathRef = doc(aliceDb, "otherDocuments/hero2");
		
		await assertFails(
			setDoc(outsidePathRef, {
				ownerId: "alice",
				name: "Test Hero",
			}),
		);
	});
	
	
	afterAll(async () => {
		await testEnv.cleanup();
	});
	
});