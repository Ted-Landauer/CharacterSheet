//Import Statements
import { useEffect, useState, type FormEvent } from "react";
import { FirebaseCurrentUser } from "./auth/FirebaseCurrentUser";
import type { AuthState } from "./auth/CurrentUser";
import { auth, db } from "./lib/firebase";
import type { Ability, Character, NewCharacter } from "./domain/character";
import { FirestoreCharacterRepository } from "./data/FirestoreCharacterRepository";
import { CharacterService } from "./features/characters/CharacterService";
import "./App.css";

const currentUser = new FirebaseCurrentUser(auth);
const characterRepository = new FirestoreCharacterRepository(db);
const characterService = new CharacterService(currentUser, characterRepository);

//Create and define the object array for ability scores
const abilities: { key: Ability; label: string }[] = [
	{ key: "str", label: "Strength" },
	{ key: "dex", label: "Dexterity" },
	{ key: "con", label: "Constitution" },
	{ key: "int", label: "Intelligence" },
	{ key: "wis", label: "Wisdom" },
	{ key: "cha", label: "Charisma" },
];

//Create the character data input interface
// ability scores is a custom object with a key/value pair
interface CharacterDraft {
	name: string;
	className: string;
	level: string;
	abilityScores: Record<Ability, string>;
	hitPoints: {
		current: string;
		maximum: string;
		temporary: string;
	};
}

//Create the interface for the character properties creation form
interface CreateCharacterPageProps {
	initialCharacter?: Character;
	onCancel: () => void;
	onSave: (character: NewCharacter) => Promise<void>;
}

//Create the initial data for the entry form of a new character
const emptyDraft: CharacterDraft = {
	name: "",
	className: "",
	level: "1",
	abilityScores: {
		str: "10",
		dex: "10",
		con: "10",
		int: "10",
		wis: "10",
		cha: "10",
	},
	hitPoints: {
		current: "10",
		maximum: "10",
		temporary: "0",
	},
};

function characterToDraft(character?: Character): CharacterDraft {
	if (!character) return emptyDraft;
	
	return {
		name: character.name,
		className: character.className,
		level: String(character.level),
		abilityScores: {
			str: String(character.abilityScores.str),
			dex: String(character.abilityScores.dex),
			con: String(character.abilityScores.con),
			int: String(character.abilityScores.int),
			wis: String(character.abilityScores.wis),
			cha: String(character.abilityScores.cha),
		},
		hitPoints: {
			current: String(character.hitPoints.current),
			maximum: String(character.hitPoints.maximum),
			temporary: String(character.hitPoints.temporary),
		},
	};
}

//The main function
function App() {
	const [authState, setAuthState] = useState<AuthState>({ status: "loading" });
	const [characters, setCharacters] = useState<Character[]>([]);
	const [isLoadingCharacters, setIsLoadingCharacters] = useState(false);
	const [charactersError, setCharactersError] = useState("");
	const [reloadCharacters, setReloadCharacters] = useState(0);
	const [deleteError, setDeleteError] = useState("");
	const [editingCharacter, setEditingCharacter] = useState<Character | null>(null);

	//Keep track of whether or not the character creation form is open
	const [isCreating, setIsCreating] = useState(false);
	const [signOutError, setSignOutError] = useState("");

	useEffect(() => currentUser.subscribe(setAuthState), []);

	const signedInUserId = authState.status === "signedIn" ? authState.userId : null;

	useEffect(() => {
		setCharacters([]);
		setCharactersError("");

		if (!signedInUserId) {
			setIsLoadingCharacters(false);
			return;
		}

		let isCurrentRequest = true;
		setIsLoadingCharacters(true);

		characterService
			.listPrivateCharacters()
			.then((loadedCharacters) => {
				if (isCurrentRequest) {
					setCharacters(loadedCharacters);
				}
			})
		.catch((error: unknown) => {
			if (isCurrentRequest) {
				setCharactersError(
					error instanceof Error
						? error.message
						: "Could not load your characters.",
				);
			}
		})
		.finally(() => {
			if (isCurrentRequest) {
				setIsLoadingCharacters(false);
			}
		});

		return () => {
			isCurrentRequest = false;
		};
		
	}, [signedInUserId, reloadCharacters]);

	//Functions for creating/updating a character
	async function createCharacter(input: NewCharacter): Promise<void> {
		const savedCharacter = await characterService.createPrivateCharacter(input);

		setCharacters((current) => [...current, savedCharacter]);
		setIsCreating(false);
		setEditingCharacter(null);
	}

	async function deleteCharacter(character: Character): Promise<void> {
		if (!window.confirm(`Delete ${character.name}? This action cannot be undone.`)) {
			return;
			
		}
		
		setDeleteError("");
		
		try {
			await characterService.deletePrivateCharacter(character.id);
			setCharacters((current) =>
				current.filter((currentCharacter) => currentCharacter.id !== character.id),
			);
		} catch (error: unknown) {
			setDeleteError(
				error instanceof Error ? error.message : "Could not delete the character.",
			);
		}
	}
	
	async function updateCharacter(input: NewCharacter): Promise<void> {
		if (!editingCharacter) return;
		
		const saved = await characterService.updatePrivateCharacter(
			editingCharacter.id,
			input,
		);
		
		setCharacters((current) => 
			current.map((character) => character.id === saved.id ? saved : character),
		);
		
		setEditingCharacter(null);
	}

    async function handleSignOut() {
		setSignOutError("");
		
		try {
		  await currentUser.signOut();
		} catch {
		  setSignOutError("Could not sign out. Please try again.");
		}
	}
	
	if (authState.status === "loading") {
		return (
			<main className="app-shell auth-shell">
				<header className="topbar">
					<a className="brand" href="/" aria-label="Character Keeper home">
						<span className="brand-mark" aria-hidden="true">✦</span>
						<span>Character Keeper</span>
					</a>
					<span className="prototype-label">Prototype</span>
				</header>
				<p className="auth-message" role="status">Checking sign-in status…</p>
			</main>
		);
	}
	
	if (authState.status === "error") {
		return (
			<main className="app-shell auth-shell">
				<header className="topbar">
					<a className="brand" href="/" aria-label="Character Keeper home">
						<span className="brand-mark" aria-hidden="true">✦</span>
						<span>Character Keeper</span>
					</a>
					<span className="prototype-label">Prototype</span>
				</header>
				<p className="auth-error" role="alert">
					Could not determine sign-in status: {authState.error.message}
				</p>
			</main>
		);
	}
	
	if (authState.status === "signedOut") {
		return (
			<SignInPage
				currentUser={currentUser}
			/>
		);
	}

	//html to return for main page display
	return (
		<main className="app-shell">
			<header className="topbar">
				<a className="brand" href="/" aria-label="Character Keeper home">
					<span className="brand-mark" aria-hidden="true">✦</span>
					<span>Character Keeper</span>
				</a>
				<span className="prototype-label">Prototype</span>
			</header>

			<div className="prototype-notice" role="status">
				Characters load, save, and delete using the Firestore emulator.
			</div>

			<div className="signed-in-bar">
				<span>Signed in</span>
				<button className="button button-quiet" onClick={handleSignOut} type="button">
					Sign out
				</button>
			</div>
			{signOutError && <p className="auth-error" role="alert">{signOutError}</p>}
	  
			{isCreating || editingCharacter ? (
				<CreateCharacterPage
					key={editingCharacter?.id ?? "new-character"}
					initialCharacter={editingCharacter ?? undefined}
					onCancel={() => {
						setIsCreating(false);
						setEditingCharacter(null);
					}}
					onSave={editingCharacter ? updateCharacter : createCharacter}
				/>
			) : (
				<section className="page-content" aria-labelledby="page-title">
					<div className="page-heading">
						<div>
							<p className="eyebrow">YOUR ADVENTURES</p>
							<h1 id="page-title">My characters</h1>
							<p className="intro">
								Keep your heroes ready for the next adventure.
							</p>
						</div>
						<button
							className="button button-primary"
							onClick={() => {
								setEditingCharacter(null);
								setIsCreating(true);
							}}
							type="button"
							>
								<span aria-hidden="true">＋</span> Create character
						</button>
					</div>

					{deleteError && (
						<p className="auth-error" role="alert">
							Could not delete the character: {deleteError}
						</p>
					)}
					
					{isLoadingCharacters ? (
						<p className="auth-message" role="status">Loading your characters…</p>
					) : charactersError ? (
						<div className="characters-error" role="alert">
							<p>Could not load characters: {charactersError}</p>
							<button
								className="button button-secondary"
								onClick={() => setReloadCharacters((current) => current + 1)}
								type="button"
								>
								Try again
							</button>
						</div>
					) : characters.length === 0 ? (
						<div className="empty-state">
							<div className="empty-emblem" aria-hidden="true">✧</div>
							<h2>Your story starts here</h2>
							<p>You haven’t created a character yet.</p>
							<button
								className="button button-secondary"
								onClick={() => setIsCreating(true)}
								type="button"
								>
								Create your first character
							</button>
						</div>
					) : (
						<ul className="character-list" aria-label="Your characters">
							{characters.map((character) => (
								<li className="character-card" key={character.id}>
									<div className="character-avatar" aria-hidden="true">
										{character.name.trim().charAt(0).toUpperCase()}
									</div>
									<div>
										<h2>{character.name}</h2>
										<p>
											Level {character.level} {character.className}
										</p>
									</div>
									<div className="character-card-actions">
										<button
											aria-label={`Edit ${character.name}`}
											className="button button-quiet"
											onClick={() => {
												setIsCreating(false);
												setEditingCharacter(character);
											}}
											type="button"
											>
											Edit
										</button>
										<button
											aria-label={`Delete ${character.name}`}
											className="button button-quiet"
											onClick={() => void deleteCharacter(character)}
											type="button"
											>
											Delete
										</button>
									</div>
								</li>
							))}
						</ul>
					)}
				</section>
			)}
		</main>
	);
}

function SignInPage({ currentUser }: { currentUser: FirebaseCurrentUser }) {
	const [email, setEmail] = useState("");
	const [password, setPassword] = useState("");
	const [error, setError] = useState("");
	const [isSubmitting, setIsSubmitting] = useState(false);
	
	async function handleSubmit(event: FormEvent<HTMLFormElement>) {
		event.preventDefault();
		setError("");
		setIsSubmitting(true);
		
		try {
			await currentUser.signIn(email, password);
		} catch {
			setError("Sign-in failed. Check your email and password, then try again.");
		} finally {
			setIsSubmitting(false);
		}
	}
	
	return (
		<main className="app-shell auth-shell">
			<header className="topbar">
				<a className="brand" href="/" aria-label="Character Keeper home">
					<span className="brand-mark" aria-hidden="true">✦</span>
					<span>Character Keeper</span>
				</a>
				<span className="prototype-label">Prototype</span>
			</header>
			<section className="auth-card" aria-labelledby="sign-in-title">
				<p className="eyebrow">INVITED PLAYERS</p>
				<h1 id="sign-in-title">Sign in</h1>
				<p className="intro">Use the account details provided to you.</p>
				<form className="auth-form" onSubmit={handleSubmit}>
					<label className="field">
						<span>Email</span>
						<input
							autoComplete="username"
							autoFocus
							onChange={(event) => setEmail(event.target.value)}
							required
							type="email"
							value={email}
						/>
					</label>
					<label className="field">
						<span>Password</span>
						<input
							autoComplete="current-password"
							onChange={(event) => setPassword(event.target.value)}
							required
							type="password"
							value={password}
						/>
					</label>
					{error && <p className="form-error auth-form-error" role="alert">{error}</p>}
					<button className="button button-primary" disabled={isSubmitting} type="submit">
						{isSubmitting ? "Signing in…" : "Sign in"}
					</button>
				</form>
				<p className="auth-help">
					Accounts are created by an administrator; there is no public sign-up.
				</p>
			</section>
		</main>
	);
}



//Function for creating a new character
function CreateCharacterPage({
	initialCharacter,
	onCancel,
	onSave,
	}: CreateCharacterPageProps) {
		const isEditing = initialCharacter !== undefined;
	
		//create a new empty draft object for data input
		const [draft, setDraft] = useState(() => characterToDraft(initialCharacter));
	  
		//initialize a non-error state
		const [formError, setFormError] = useState("");

		//Update the key values of the draft character sheet
		function updateDraft<K extends keyof CharacterDraft>(
			key: K,
			value: CharacterDraft[K],
		) {
			setDraft((current) => ({ ...current, [key]: value }));
		}

		//Handle character sheet submission
		async function handleSubmit(event: FormEvent<HTMLFormElement>) {
		  
			//prevent page reload
			event.preventDefault();
		
			//set HP values and check that current hp isn't greater than max hp
			const currentHP = Number(draft.hitPoints.current);
			const maximumHP = Number(draft.hitPoints.maximum);

			if (currentHP > maximumHP) {
				setFormError("Current hit points can’t be greater than maximum hit points.");
				return;
			}
		
			const character: NewCharacter = {
				name: draft.name.trim(),
				className: draft.className.trim(),
				level: Number(draft.level),
				abilityScores: {
					str: Number(draft.abilityScores.str),
					dex: Number(draft.abilityScores.dex),
					con: Number(draft.abilityScores.con),
					int: Number(draft.abilityScores.int),
					wis: Number(draft.abilityScores.wis),
					cha: Number(draft.abilityScores.cha),
				},
				hitPoints: {
					current: currentHP,
					maximum: maximumHP,
					temporary: Number(draft.hitPoints.temporary),
				},
			};
		
			//reset the error state
			setFormError("");
		
			try {
				await onSave(character);
			} catch {
				setFormError("Could not save the character. Please try again.");
			}
		}

	//html to return for form input
	return (
		<section className="page-content form-page" aria-labelledby="page-title">
			<button className="back-link" onClick={onCancel} type="button">
				<span aria-hidden="true">←</span> Back to characters
			</button>

			<div className="form-heading">
				<p className="eyebrow">{isEditing ? "CHARACTER DETAILS" : "A NEW ADVENTURE"}</p>
				<h1 id="page-title">{isEditing ? "Edit character" : "Create a character"}</h1>
				<p className="intro">
					{isEditing
						? "Update your character’s details."
						: "Start with the essentials. You can refine your hero later."}
				</p>
			</div>

			<form className="character-form" onSubmit={handleSubmit}>
				<section className="form-section" aria-labelledby="identity-title">
					<div className="section-heading">
						<span className="section-number">01</span>
						<div>
							<h2 id="identity-title">The basics</h2>
							<p>Give your character a name and a starting class.</p>
						</div>
					</div>
					<div className="form-grid identity-grid">
						<label className="field">
							<span>Character name</span>
								<input
									autoFocus
									maxLength={60}
									onChange={(event) => updateDraft("name", event.target.value)}
									placeholder="e.g. Ken Remmah"
									required
									value={draft.name}
								/>
						</label>
						<label className="field">
							<span>Class</span>
							<input
								maxLength={40}
								onChange={(event) => updateDraft("className", event.target.value)}
								placeholder="e.g. Ranger"
								required
								value={draft.className}
							/>
						</label>
						<label className="field level-field">
							<span>Level</span>
							<input
								max={20}
								min={1}
								onChange={(event) => updateDraft("level", event.target.value)}
								required
								type="number"
								value={draft.level}
							/>
							<span className="field-hint">Choose a level from 1 to 20.</span>
						</label>
					</div>
				</section>

				<section className="form-section" aria-labelledby="abilities-title">
					<div className="section-heading">
						<span className="section-number">02</span>
						<div>
							<h2 id="abilities-title">Ability scores</h2>
							<p>Enter your character’s starting scores.</p>
						</div>
					</div>
					<div className="ability-grid">
						{abilities.map(({ key, label }) => (
							<label className="field ability-field" key={key}>
								<span>{label}</span>
									<input
										aria-label={`${label} score`}
										max={30}
										min={1}
										onChange={(event) =>
											updateDraft("abilityScores", {
												...draft.abilityScores,
												[key]: event.target.value,
											})
										}
										required
										type="number"
										value={draft.abilityScores[key]}
									/>
							</label>
						))}
					</div>
				</section>

				<section className="form-section" aria-labelledby="hit-points-title">
					<div className="section-heading">
						<span className="section-number">03</span>
							<div>
								<h2 id="hit-points-title">Hit points</h2>
								<p>Track current, maximum, and temporary hit points.</p>
							</div>
					</div>
					<div className="form-grid hit-points-grid">
						{([
							["current", "Current HP", 0],
							["maximum", "Maximum HP", 1],
							["temporary", "Temporary HP", 0],
						] as const).map(([key, label, min]) => (
							<label className="field" key={key}>
								<span>{label}</span>
								<input
									max={key === "current" ? Number(draft.hitPoints.maximum) : undefined}
									min={min}
									onChange={(event) =>
										updateDraft("hitPoints", {
											...draft.hitPoints,
											[key]: event.target.value,
										})
									}
									required
									type="number"
									value={draft.hitPoints[key]}
								/>
							</label>
						))}
					</div>
				</section>

				{formError && (
					<p className="form-error" role="alert">
						{formError}
					</p>
				)}

				<div className="form-actions">
					<button className="button button-quiet" onClick={onCancel} type="button">
						Cancel
					</button>
					<button className="button button-primary" type="submit">
						{isEditing ? "Save changes" : "Create character"}{" "}
						<span aria-hidden="true">→</span>
					</button>
				</div>
			</form>
		</section>
	);
}

export default App;
