import { addDoc, collection, deleteDoc, doc, getDocs, updateDoc, type Firestore } from "firebase/firestore";
import type { Ability, Character, NewCharacter } from "../domain/character";
import type { CharacterRepository } from "./CharacterRepository";

const abilities: Ability[] = ["str", "dex", "con", "int", "wis", "cha"];

export class FirestoreCharacterRepository implements CharacterRepository {
	private readonly db: Firestore;

	constructor(db: Firestore) {
		this.db = db;
		
	}

	async create(ownerId: string, input: NewCharacter): Promise<Character> {
		const characterRef = await addDoc(
			collection(this.db, "users", ownerId, "characters"),
			{ ...input, ownerId },
			
		);

		return { ...input, id: characterRef.id, ownerId }

	}

	async delete(ownerId: string, characterId: string): Promise<void> {
		const characterRef = doc(this.db, "users", ownerId, "characters", characterId);
		await deleteDoc(characterRef);
		
	}
  
	async update(ownerId: string, characterId: string, input: NewCharacter): Promise<Character> {
		const characterRef = doc(this.db, "users", ownerId, "characters", characterId);
		
		await updateDoc(characterRef, input);
		
		return { ...input, id: characterRef.id, ownerId }
		
	}

	async listForOwner(ownerId: string): Promise<Character[]> {
		const snapshot = await getDocs(
			collection(this.db, "users", ownerId, "characters"),
			
		);

		return snapshot.docs.map((characterDoc) => {
			const data = characterDoc.data();
			const scores = data.abilityScores;
			const hitPoints = data.hitPoints;

			if (
				typeof data.name !== "string" ||
				typeof data.level !== "number" ||
				typeof data.className !== "string" ||
				typeof scores !== "object" ||
				scores === null ||
				typeof hitPoints !== "object" ||
				hitPoints === null ||
				!abilities.every((ability) => typeof scores[ability] === "number") ||
				!["current", "maximum", "temporary"].every(
				  (key) => typeof hitPoints[key] === "number",
				)
			) {
				throw new Error(`Invalid character document: ${characterDoc.id}`);
			}

			return {
				id: characterDoc.id,
				ownerId,
				name: data.name,
				level: data.level,
				className: data.className,
				abilityScores: {
					str: scores.str,
					dex: scores.dex,
					con: scores.con,
					int: scores.int,
					wis: scores.wis,
					cha: scores.cha,
				},
				hitPoints: {
					current: hitPoints.current,
					maximum: hitPoints.maximum,
					temporary: hitPoints.temporary,
				},
				...(typeof data.updatedAt === "string"
					? { updatedAt: data.updatedAt }
				: {}),
			};
		});
	}
}