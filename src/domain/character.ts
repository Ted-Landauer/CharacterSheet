//Define and export the ability scores as types
export type Ability = "str" | "dex" | "con" | "int" | "wis" | "cha";

//Define and export hit point interface
export interface HitPoints {
  current: number;
  maximum: number;
  temporary: number;
}

//Define and export the character interface
export interface Character {
  id: string;
  ownerId: string;
  name: string;
  level: number;
  className: string;
  abilityScores: Record<Ability, number>;
  hitPoints: HitPoints;
  updatedAt?: string;
}

//Create and export the new character type
export type NewCharacter = Omit<Character, "id" | "ownerId" | "updatedAt">;
