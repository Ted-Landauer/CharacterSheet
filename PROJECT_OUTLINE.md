# 5e Virtual Character Sheet: Project Outline

## Hosting options

**Recommended MVP: Firebase.** For a browser-based sheet that needs sign-in, autosave, and possibly shared campaigns, Firebase keeps infrastructure small:

- **Firebase Authentication** for account sign-in.
- **Cloud Firestore** for character and campaign data, with realtime listeners if the UI needs them.
- **Firebase Hosting** for a static web app. Consider **Firebase App Hosting** if the chosen frontend framework needs server-side rendering.
- **Cloud Functions for Firebase** for trusted server-side work, such as invitations or operations that must not run with client permissions.
- **App Check**, Firestore Security Rules, and the Firebase Emulator Suite for abuse prevention, access control, and local testing.

Firestore is document-oriented rather than relational. It works well when the app loads and saves a character as a bounded set of documents, but reads and writes are billed and data modeling affects query cost. Avoid loading every character just to show one. Keep growing collections such as inventory or session history separate when appropriate.

| Option | A good fit when | Trade-offs |
| --- | --- | --- |
| **Firebase** | You want managed auth, realtime sync, and a fast web MVP | NoSQL data modeling; costs depend on reads/writes; provider-specific APIs |
| **Supabase** | You prefer PostgreSQL, SQL queries, joins, and easier relational reporting | Realtime and authorization need deliberate setup; more database concepts to manage |
| **Managed app server + PostgreSQL** (for example, Render or Fly.io) | You need a conventional API, complex rules/workflows, or portability | You own more deployment, monitoring, and server maintenance |

For a solo or small-group first release, start with Firebase if realtime sync and low operations overhead matter. Choose PostgreSQL/Supabase instead if relational queries and portability are more important. Keep game calculations in a backend-independent TypeScript module so this decision can change later.

## Suggested architecture

Assumption for this outline: a responsive web app built with TypeScript and React. Keep UI, data access, and game rules separate:

```text
src/
  app/                  # routes and app-level providers
  components/           # reusable UI
  features/
    characters/
      CharacterService.ts
      # character forms and sheet added in later steps
    campaigns/           # optional shared campaigns
  domain/
    character.ts         # domain types and validation
    rules/               # pure 5e calculations
  data/
    CharacterRepository.ts
    FirestoreCharacterRepository.ts
  auth/
    CurrentUser.ts
  lib/
    firebase.ts
functions/                # optional trusted server-side functions
firestore.rules
```

UI components should call a repository/service interface rather than importing Firestore directly. That keeps the domain logic testable and makes a future backend swap less invasive.

## MVP skeleton: create and delete private characters

The repository currently contains TypeScript scaffolding for just the first two character actions. These are deliberately unimplemented contracts, not a working app: Firebase setup, UI, validation, and Security Rules still need to be added. A create form will eventually collect a character name, level, class, six ability scores, and current/maximum/temporary hit points. Viewing and editing are out of scope for this first slice.

```text
src/
  auth/CurrentUser.ts
  data/CharacterRepository.ts
  data/FirestoreCharacterRepository.ts
  domain/character.ts
  features/characters/CharacterService.ts
```

The intended flow is:

1. A signed-in user submits the create form.
2. `CharacterService` gets the user ID from the current authentication state; callers do not supply an owner ID.
3. `FirestoreCharacterRepository` creates the document at `users/{uid}/characters/{characterId}`.
4. To delete, the service passes the authenticated user ID and selected character ID to the repository.
5. Firestore Security Rules independently verify ownership for both operations. The client-side user ID is not an authorization boundary.

The service and repository methods currently throw `Not implemented` so incomplete functionality fails explicitly. Implement each layer separately; do not treat a UI ownership check as a replacement for Firestore Security Rules.

## Initial data model

Use the authenticated user's ID as the ownership boundary:

```text
users/{uid}/characters/{characterId}
campaigns/{campaignId}
campaigns/{campaignId}/members/{uid}
```

A character document can hold bounded fields such as name, level, class, ancestry, ability scores, hit points, and version metadata. Put unbounded or independently edited lists (for example, inventory or session notes) in subcollections if they grow enough to make the main document cumbersome. For shared campaigns, store membership explicitly and authorize reads/writes based on membership; do not rely on obscurity of document IDs.

Example domain type:

```ts
export interface Character {
  id: string;
  ownerId: string;
  name: string;
  level: number;
  className: string;
  abilityScores: Record<Ability, number>;
  hitPoints: { current: number; maximum: number; temporary: number };
  updatedAt: string;
}

export type Ability = "str" | "dex" | "con" | "int" | "wis" | "cha";

export type NewCharacter = Omit<Character, "id" | "ownerId" | "updatedAt">;
export type CharacterChanges = Partial<Omit<Character, "id" | "ownerId">>;
```

## Service and rules stubs

As the MVP expands beyond create and delete, extend the repository contract with list, get, and update operations. Keep it as the boundary between the app and its backend; a Firebase implementation can later use Firestore transactions or server timestamps as needed.

```ts
export interface CharacterRepository {
  listForOwner(ownerId: string): Promise<Character[]>;
  get(ownerId: string, characterId: string): Promise<Character | null>;
  create(ownerId: string, input: NewCharacter): Promise<Character>;
  update(
    ownerId: string,
    characterId: string,
    changes: CharacterChanges,
  ): Promise<Character>;
  delete(ownerId: string, characterId: string): Promise<void>;
}
```

The rules module should be pure and independent of Firebase and UI:

```ts
export function abilityModifier(score: number): number {
  // TODO: validate the supported score range and implement the 5e calculation.
  throw new Error("Not implemented");
}

export function proficiencyBonus(level: number): number {
  // TODO: validate the level and implement the level-to-bonus progression.
  throw new Error("Not implemented");
}

export function skillModifier(
  abilityScore: number,
  proficiency: "none" | "proficient" | "expertise",
  level: number,
): number {
  // TODO: combine the relevant ability modifier and proficiency.
  throw new Error("Not implemented");
}
```

Validate inputs at the boundary (for example, with a schema library or explicit validators), and test rule calculations independently from UI and storage. The stubs intentionally do not include game-content catalogs; source those only from content you have permission to use.

## Build sequence

1. **Define the MVP:** create, edit, view, and delete a private character; start with core stats and hit points.
2. **Build the domain layer:** types, input validation, and unit-tested rules calculations.
3. **Build the sheet UI:** responsive layout, accessible form controls, and clear unsaved/saved/error states.
4. **Add persistence and sign-in:** implement the repository, authentication, and per-user Security Rules; test rules in the Emulator Suite.
5. **Add quality-of-life features:** autosave with visible status, derived values, and export/import.
6. **Add campaigns only when needed:** membership, sharing, invitations, and conflict handling require explicit authorization and product decisions.
7. **Deploy and monitor:** configure Hosting, App Check, error reporting, backups/export strategy, and budget alerts before inviting users.

## Security and content notes

- Enforce ownership and campaign membership in Firestore Security Rules; UI checks are not authorization.
- Never place Firebase Admin credentials or other service secrets in browser code.
- Validate data in the client for usability and again in trusted server code when server-side operations are added.
- Before distributing game content, check the applicable license and attribution requirements. Prefer user-entered content or permitted SRD material; do not copy non-SRD text, artwork, or book tables into the app.
