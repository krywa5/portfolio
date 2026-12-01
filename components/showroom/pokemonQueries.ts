import { queryOptions } from "@tanstack/react-query";
import { fetchAllTypes, fetchPokemonDetails } from "./pokemonData";

export const pokemonQueryKeys = {
  all: ["pokemon"] as const,
  types: () => [...pokemonQueryKeys.all, "types"] as const,
  detail: (id: number) => [...pokemonQueryKeys.all, "detail", id] as const,
};

export const pokemonTypesQueryOptions = queryOptions({
  queryKey: pokemonQueryKeys.types(),
  queryFn: async ({ signal }) => {
    const start = performance.now();
    const types = await fetchAllTypes(signal);
    return {
      types,
      latencyMs: Math.round(performance.now() - start),
    };
  },
  staleTime: 10 * 60 * 1000,
});

export const pokemonDetailsQueryOptions = (id: number) =>
  queryOptions({
    queryKey: pokemonQueryKeys.detail(id),
    queryFn: ({ signal }) => fetchPokemonDetails(id, signal),
    staleTime: Infinity,
  });
