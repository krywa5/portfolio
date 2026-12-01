/* ------------------------------------------------------------------ */
/*  Domain constants                                                   */
/* ------------------------------------------------------------------ */

export const POKEMON_TYPES = [
  "normal",
  "fire",
  "water",
  "electric",
  "grass",
  "ice",
  "fighting",
  "poison",
  "ground",
  "flying",
  "psychic",
  "bug",
  "rock",
  "ghost",
  "dragon",
  "dark",
  "steel",
  "fairy",
] as const;

export type PokemonTypeName = (typeof POKEMON_TYPES)[number];

export const TYPE_COLORS: Record<PokemonTypeName, string> = {
  normal: "#A8A77A",
  fire: "#EE8130",
  water: "#6390F0",
  electric: "#F7D02C",
  grass: "#7AC74C",
  ice: "#96D9D6",
  fighting: "#C22E28",
  poison: "#A33EA1",
  ground: "#E2BF65",
  flying: "#A98FF3",
  psychic: "#F95587",
  bug: "#A6B91A",
  rock: "#B6A136",
  ghost: "#735797",
  dragon: "#6F35FC",
  dark: "#705746",
  steel: "#B7B7CE",
  fairy: "#D685AD",
};

export const STAT_KEYS = [
  "hp",
  "attack",
  "defense",
  "special-attack",
  "special-defense",
  "speed",
] as const;

export type StatKey = (typeof STAT_KEYS)[number];

/** Highest National Dex number of a base-form Pokémon (alt forms use ids 10000+). */
export const MAX_NATIONAL_DEX_ID = 1025;
export const MAX_BASE_STAT = 255;

const API_BASE_URL = "https://pokeapi.co/api/v2";
const SPRITES_BASE_URL =
  "https://raw.githubusercontent.com/PokeAPI/sprites/master/sprites/pokemon";

/* ------------------------------------------------------------------ */
/*  Domain models                                                      */
/* ------------------------------------------------------------------ */

export type Multiplier = 0 | 0.5 | 1 | 2;

export type PokemonRef = { id: number; name: string };

export type DamageRelations = {
  doubleTo: PokemonTypeName[];
  halfTo: PokemonTypeName[];
  noTo: PokemonTypeName[];
  doubleFrom: PokemonTypeName[];
  halfFrom: PokemonTypeName[];
  noFrom: PokemonTypeName[];
};

export type TypeSummary = {
  name: PokemonTypeName;
  pokemon: PokemonRef[];
  damage: DamageRelations;
};

export type TreeNode = {
  id: string;
  label: string;
  level: "root" | "type" | "pokemon";
  typeName?: PokemonTypeName;
  pokemonId?: number;
  count: number;
  parentId?: string;
  children: TreeNode[];
};

export type PokemonDetails = {
  id: number;
  name: string;
  types: PokemonTypeName[];
  stats: Record<StatKey, number>;
  total: number;
  heightM: number;
  weightKg: number;
  baseExperience: number | null;
  abilities: string[];
  artwork: string;
};

/* ------------------------------------------------------------------ */
/*  API response shapes (only the fields we consume)                   */
/* ------------------------------------------------------------------ */

type ApiNamedResource = { name: string; url: string };

type ApiTypeResponse = {
  name: string;
  pokemon: { pokemon: ApiNamedResource; slot: number }[];
  damage_relations: {
    double_damage_to: ApiNamedResource[];
    half_damage_to: ApiNamedResource[];
    no_damage_to: ApiNamedResource[];
    double_damage_from: ApiNamedResource[];
    half_damage_from: ApiNamedResource[];
    no_damage_from: ApiNamedResource[];
  };
};

type ApiPokemonResponse = {
  id: number;
  name: string;
  height: number;
  weight: number;
  base_experience: number | null;
  types: { slot: number; type: ApiNamedResource }[];
  stats: { base_stat: number; stat: ApiNamedResource }[];
  abilities: { ability: ApiNamedResource; is_hidden: boolean }[];
  sprites: {
    other?: { "official-artwork"?: { front_default: string | null } };
  };
};

/* ------------------------------------------------------------------ */
/*  Helpers                                                            */
/* ------------------------------------------------------------------ */

const isKnownType = (name: string): name is PokemonTypeName =>
  (POKEMON_TYPES as readonly string[]).includes(name);

const toTypeNames = (resources: ApiNamedResource[]): PokemonTypeName[] =>
  resources.map((resource) => resource.name).filter(isKnownType);

export const parseIdFromUrl = (url: string): number => {
  const match = url.match(/\/(\d+)\/?$/);
  return match ? Number(match[1]) : Number.NaN;
};

export const formatPokemonName = (name: string): string =>
  name
    .split("-")
    .map((part) => part.charAt(0).toUpperCase() + part.slice(1))
    .join(" ");

export const formatDexNumber = (id: number): string =>
  `#${String(id).padStart(4, "0")}`;

export const formatMultiplier = (multiplier: Multiplier): string =>
  multiplier === 0.5 ? "½×" : `${multiplier}×`;

export const getSpriteUrl = (id: number): string =>
  `${SPRITES_BASE_URL}/${id}.png`;

export const getArtworkUrl = (id: number): string =>
  `${SPRITES_BASE_URL}/other/official-artwork/${id}.png`;

/** Picks dark or light text so badges stay readable on any type color. */
export function getReadableTextColor(hex: string): string {
  const value = hex.replace("#", "");
  const r = parseInt(value.slice(0, 2), 16);
  const g = parseInt(value.slice(2, 4), 16);
  const b = parseInt(value.slice(4, 6), 16);
  const luminance = (0.299 * r + 0.587 * g + 0.114 * b) / 255;
  return luminance > 0.6 ? "#1c1c22" : "#ffffff";
}

/* ------------------------------------------------------------------ */
/*  Data fetching                                                      */
/* ------------------------------------------------------------------ */

async function fetchJson<T>(url: string, signal?: AbortSignal): Promise<T> {
  const response = await fetch(url, { signal });
  if (!response.ok) {
    throw new Error(`HTTP ${response.status} for ${url}`);
  }
  return (await response.json()) as T;
}

export async function fetchTypeSummary(
  name: PokemonTypeName,
  signal?: AbortSignal
): Promise<TypeSummary> {
  const data = await fetchJson<ApiTypeResponse>(
    `${API_BASE_URL}/type/${name}`,
    signal
  );

  const seenIds = new Set<number>();
  const pokemon: PokemonRef[] = [];

  for (const entry of data.pokemon) {
    const id = parseIdFromUrl(entry.pokemon.url);
    if (!Number.isFinite(id) || id > MAX_NATIONAL_DEX_ID || seenIds.has(id)) {
      continue;
    }
    seenIds.add(id);
    pokemon.push({ id, name: entry.pokemon.name });
  }

  pokemon.sort((a, b) => a.id - b.id);

  const relations = data.damage_relations;

  return {
    name,
    pokemon,
    damage: {
      doubleTo: toTypeNames(relations.double_damage_to),
      halfTo: toTypeNames(relations.half_damage_to),
      noTo: toTypeNames(relations.no_damage_to),
      doubleFrom: toTypeNames(relations.double_damage_from),
      halfFrom: toTypeNames(relations.half_damage_from),
      noFrom: toTypeNames(relations.no_damage_from),
    },
  };
}

/**
 * Fetches all 18 types in parallel. Partial failures are tolerated —
 * the tree renders whatever succeeded; only a total failure throws.
 */
export async function fetchAllTypes(
  signal?: AbortSignal
): Promise<TypeSummary[]> {
  const results = await Promise.allSettled(
    POKEMON_TYPES.map((name) => fetchTypeSummary(name, signal))
  );

  const fulfilled = results
    .filter(
      (result): result is PromiseFulfilledResult<TypeSummary> =>
        result.status === "fulfilled"
    )
    .map((result) => result.value);

  if (fulfilled.length === 0) {
    throw new Error("PokeAPI is unavailable.");
  }

  return fulfilled;
}

export async function fetchPokemonDetails(
  id: number,
  signal?: AbortSignal
): Promise<PokemonDetails> {
  const data = await fetchJson<ApiPokemonResponse>(
    `${API_BASE_URL}/pokemon/${id}`,
    signal
  );

  const stats = STAT_KEYS.reduce(
    (acc, key) => {
      acc[key] = data.stats.find((s) => s.stat.name === key)?.base_stat ?? 0;
      return acc;
    },
    {} as Record<StatKey, number>
  );

  return {
    id: data.id,
    name: data.name,
    types: [...data.types]
      .sort((a, b) => a.slot - b.slot)
      .map((entry) => entry.type.name)
      .filter(isKnownType),
    stats,
    total: STAT_KEYS.reduce((sum, key) => sum + stats[key], 0),
    heightM: data.height / 10,
    weightKg: data.weight / 10,
    baseExperience: data.base_experience,
    abilities: data.abilities
      .filter((entry) => !entry.is_hidden)
      .map((entry) => formatPokemonName(entry.ability.name)),
    artwork:
      data.sprites.other?.["official-artwork"]?.front_default ??
      getArtworkUrl(data.id),
  };
}

/* ------------------------------------------------------------------ */
/*  Tree building & filtering                                          */
/* ------------------------------------------------------------------ */

export function buildPokedexTree(
  types: TypeSummary[],
  labels: { root: string; type: (type: PokemonTypeName) => string }
): { root: TreeNode; nodeMap: Map<string, TreeNode> } {
  const nodeMap = new Map<string, TreeNode>();
  // Dual-type Pokémon appear under two types — a Set gives the true unique count.
  const uniquePokemonIds = new Set<number>();

  const typeNodes: TreeNode[] = types.map((summary) => {
    const typeId = `type:${summary.name}`;

    const children: TreeNode[] = summary.pokemon.map((ref) => {
      uniquePokemonIds.add(ref.id);
      const node: TreeNode = {
        id: `${typeId}/pokemon:${ref.id}`,
        label: formatPokemonName(ref.name),
        level: "pokemon",
        typeName: summary.name,
        pokemonId: ref.id,
        count: 1,
        parentId: typeId,
        children: [],
      };
      nodeMap.set(node.id, node);
      return node;
    });

    const typeNode: TreeNode = {
      id: typeId,
      label: labels.type(summary.name),
      level: "type",
      typeName: summary.name,
      count: children.length,
      parentId: "root",
      children,
    };
    nodeMap.set(typeNode.id, typeNode);
    return typeNode;
  });

  const root: TreeNode = {
    id: "root",
    label: labels.root,
    level: "root",
    count: uniquePokemonIds.size,
    children: typeNodes,
  };
  nodeMap.set(root.id, root);

  return { root, nodeMap };
}

export function filterTree(
  node: TreeNode,
  query: string
): { node: TreeNode | null; matchedIds: Set<string> } {
  const normalized = query.trim().toLowerCase().replace(/^#/, "");
  if (!normalized) {
    return { node, matchedIds: new Set() };
  }

  const numericQuery = /^\d+$/.test(normalized) ? Number(normalized) : null;
  const matchedIds = new Set<string>();

  const isMatch = (current: TreeNode): boolean =>
    current.label.toLowerCase().includes(normalized) ||
    (current.level === "type" && !!current.typeName?.includes(normalized)) ||
    (numericQuery !== null && current.pokemonId === numericQuery);

  const walk = (current: TreeNode): TreeNode | null => {
    if (current.level !== "root" && isMatch(current)) {
      matchedIds.add(current.id);
      return current;
    }

    const filteredChildren = current.children
      .map(walk)
      .filter((child): child is TreeNode => child !== null);

    if (filteredChildren.length > 0) {
      matchedIds.add(current.id);
      return { ...current, children: filteredChildren };
    }

    return null;
  };

  return { node: walk(node), matchedIds };
}

/* ------------------------------------------------------------------ */
/*  Type effectiveness                                                 */
/* ------------------------------------------------------------------ */

function buildMultipliers(
  double: PokemonTypeName[],
  half: PokemonTypeName[],
  none: PokemonTypeName[]
): Record<PokemonTypeName, Multiplier> {
  const result = {} as Record<PokemonTypeName, Multiplier>;
  for (const type of POKEMON_TYPES) {
    result[type] = none.includes(type)
      ? 0
      : double.includes(type)
        ? 2
        : half.includes(type)
          ? 0.5
          : 1;
  }
  return result;
}

export const getAttackMultipliers = (damage: DamageRelations) =>
  buildMultipliers(damage.doubleTo, damage.halfTo, damage.noTo);

export const getDefenseMultipliers = (damage: DamageRelations) =>
  buildMultipliers(damage.doubleFrom, damage.halfFrom, damage.noFrom);
