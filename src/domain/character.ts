export type Ability = "str" | "dex" | "con" | "int" | "wis" | "cha";

export interface HitPoints {
  current: number;
  maximum: number;
  temporary: number;
}

export interface Character {
  id: string;
  ownerId: string;
  name: string;
  level: number;
  className: string;
  abilityScores: Record<Ability, number>;
  hitPoints: HitPoints;
  updatedAt: string;
}

export type NewCharacter = Omit<Character, "id" | "ownerId" | "updatedAt">;
