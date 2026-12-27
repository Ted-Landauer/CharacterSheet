import { useState, type FormEvent } from "react";
import type { Ability, NewCharacter } from "./domain/character";
import "./App.css";

const abilities: { key: Ability; label: string }[] = [
  { key: "str", label: "Strength" },
  { key: "dex", label: "Dexterity" },
  { key: "con", label: "Constitution" },
  { key: "int", label: "Intelligence" },
  { key: "wis", label: "Wisdom" },
  { key: "cha", label: "Charisma" },
];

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

function App() {
  const [characters, setCharacters] = useState<NewCharacter[]>([]);
  const [isCreating, setIsCreating] = useState(false);

  function createCharacter(character: NewCharacter) {
    setCharacters((current) => [...current, character]);
    setIsCreating(false);
  }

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
        Prototype only: characters are kept in this tab and disappear when you
        refresh.
      </div>

      {isCreating ? (
        <CreateCharacterPage
          onCancel={() => setIsCreating(false)}
          onCreate={createCharacter}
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
              onClick={() => setIsCreating(true)}
              type="button"
            >
              <span aria-hidden="true">＋</span> Create character
            </button>
          </div>

          {characters.length === 0 ? (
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
            <ul className="character-list" aria-label="Characters created in this session">
              {characters.map((character, index) => (
                <li className="character-card" key={`${character.name}-${index}`}>
                  <div className="character-avatar" aria-hidden="true">
                    {character.name.trim().charAt(0).toUpperCase()}
                  </div>
                  <div>
                    <h2>{character.name}</h2>
                    <p>
                      Level {character.level} {character.className}
                    </p>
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

function CreateCharacterPage({
  onCancel,
  onCreate,
}: {
  onCancel: () => void;
  onCreate: (character: NewCharacter) => void;
}) {
  const [draft, setDraft] = useState<CharacterDraft>(emptyDraft);
  const [formError, setFormError] = useState("");

  function updateDraft<K extends keyof CharacterDraft>(
    key: K,
    value: CharacterDraft[K],
  ) {
    setDraft((current) => ({ ...current, [key]: value }));
  }

  function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const currentHP = Number(draft.hitPoints.current);
    const maximumHP = Number(draft.hitPoints.maximum);

    if (currentHP > maximumHP) {
      setFormError("Current hit points can’t be greater than maximum hit points.");
      return;
    }

    setFormError("");
    onCreate({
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
    });
  }

  return (
    <section className="page-content form-page" aria-labelledby="page-title">
      <button className="back-link" onClick={onCancel} type="button">
        <span aria-hidden="true">←</span> Back to characters
      </button>

      <div className="form-heading">
        <p className="eyebrow">A NEW ADVENTURE</p>
        <h1 id="page-title">Create a character</h1>
        <p className="intro">Start with the essentials. You can refine your hero later.</p>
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
                placeholder="e.g. Arannis Moonwhisper"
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
            Create character <span aria-hidden="true">→</span>
          </button>
        </div>
      </form>
    </section>
  );
}

export default App;
