"use client";

import { useEffect, useState, Suspense } from "react";
import { useSearchParams, useRouter, usePathname } from "next/navigation";
import { POKE_API, PAGE_SIZE } from "./lib/pokeapi";
import PokemonCard from "./components/PokemonCard";
import PokemonDetail from "./components/PokemonDetail";
import Pagination from "./components/Pagination";
import PokemonSkeletonCard from "./components/PokemonSkeletonCard";
import styles from "./page.module.css";

function PokedexContent() {
  const router = useRouter();
  const pathname = usePathname();
  const searchParams = useSearchParams();

  const pageParam = searchParams.get("page");
  const page = pageParam ? parseInt(pageParam, 10) : 1;

  const [pokemon, setPokemon] = useState([]);
  const [selected, setSelected] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [searchQuery, setSearchQuery] = useState("");

  const setPage = (newPage) => {
    const params = new URLSearchParams(searchParams);
    params.set("page", newPage);
    router.push(`${pathname}?${params.toString()}`);
  };

  // Fetch a page of Pokémon every time the page number changes.
  useEffect(() => {
    async function loadPokemon() {
      setLoading(true);
      setError(null);
      setSearchQuery(""); // Reset search query on page change

      try {
        const offset = (page - 1) * PAGE_SIZE;
        const res = await fetch(`${POKE_API}?limit=${PAGE_SIZE}&offset=${offset}`);

        if (!res.ok) {
          throw new Error(`Request failed with status ${res.status}`);
        }

        const data = await res.json();
        setPokemon(data.results);
      } catch (err) {
        setError(err.message);
      } finally {
        setLoading(false);
      }
    }

    loadPokemon();
  }, [page]);

  const filteredPokemon = pokemon.filter((p) =>
    p.name.toLowerCase().includes(searchQuery.toLowerCase())
  );

  return (
    <div className={styles.page}>
      <header className={styles.header}>
        <h1 className={styles.title}>Pokédex</h1>
        <p className={styles.subtitle}>Click on a Pokémon to see its details.</p>
      </header>

      <div className={styles.searchContainer}>
        <input
          type="text"
          placeholder="Search Pokémon on this page..."
          value={searchQuery}
          onChange={(e) => setSearchQuery(e.target.value)}
          className={styles.searchInput}
          disabled={loading || !!error}
        />
      </div>

      {loading && (
        <div className={styles.grid}>
          {Array.from({ length: PAGE_SIZE }).map((_, index) => (
            <PokemonSkeletonCard key={index} />
          ))}
        </div>
      )}

      {error && (
        <div className={styles.errorBox}>
          <strong className={styles.errorTitle}>Oops! We couldn&apos;t load the Pokémon.</strong>
          <p className={styles.errorText}>{error}</p>
        </div>
      )}

      {!loading && !error && (
        <>
          <div className={styles.grid}>
            {filteredPokemon.map((p) => (
              <PokemonCard key={p.name} pokemon={p} onSelect={setSelected} />
            ))}
          </div>

          {filteredPokemon.length === 0 && (
            <p className={styles.noResults}>
              No Pokémon matches &quot;{searchQuery}&quot;
            </p>
          )}

          <Pagination
            page={page}
            onPrev={() => setPage(Math.max(1, page - 1))}
            onNext={() => setPage(page + 1)}
          />
        </>
      )}

      {selected && (
        <PokemonDetail pokemon={selected} onClose={() => setSelected(null)} />
      )}
    </div>
  );
}

export default function Home() {
  return (
    <Suspense
      fallback={
        <div className={styles.page}>
          <header className={styles.header}>
            <h1 className={styles.title}>Pokédex</h1>
            <p className={styles.subtitle}>Click on a Pokémon to see its details.</p>
          </header>
          <div className={styles.searchContainer}>
            <input
              type="text"
              placeholder="Search Pokémon on this page..."
              disabled
              className={styles.searchInput}
            />
          </div>
          <div className={styles.grid}>
            {Array.from({ length: PAGE_SIZE }).map((_, index) => (
              <PokemonSkeletonCard key={index} />
            ))}
          </div>
        </div>
      }
    >
      <PokedexContent />
    </Suspense>
  );
}
