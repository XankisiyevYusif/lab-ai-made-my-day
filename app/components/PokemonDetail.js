"use client";

import { useEffect, useState } from "react";
import { getPokemonId, getPokemonImage } from "../lib/pokeapi";
import styles from "./PokemonDetail.module.css";

// Expanded "detail card" shown on top of the page when a Pokémon is clicked.
// It fetches the full details (types, stats, height, weight) for that Pokémon.
export default function PokemonDetail({ pokemon, onClose }) {
  const [details, setDetails] = useState(null);

  useEffect(() => {
    async function loadDetails() {
      const res = await fetch(pokemon.url);
      const data = await res.json();
      setDetails(data);
    }
    loadDetails();
  }, [pokemon]);

  const id = getPokemonId(pokemon.url);
  const paddedId = id.padStart(3, "0");

  return (
    <div className={styles.overlay} onClick={onClose}>
      <div className={styles.content} onClick={(e) => e.stopPropagation()}>
        <button className={styles.closeButton} onClick={onClose}>
          ×
        </button>

        <img
          src={getPokemonImage(id)}
          alt={pokemon.name}
          className={styles.image}
        />

        <h2 className={styles.name}>{pokemon.name}</h2>
        <p className={styles.id}>#{paddedId}</p>

        {!details ? (
          <div className={styles.skeletonContainer}>
            <div className={styles.skeletonBadgeContainer}>
              <div className={styles.skeletonBadge} />
              <div className={styles.skeletonBadge} />
            </div>
            <div className={`${styles.skeletonTextRow} ${styles.skeletonTextMedium}`} />
            <div className={`${styles.skeletonTextRow} ${styles.skeletonTextShort}`} />
            <div className={`${styles.skeletonTextRow} ${styles.skeletonTextLong}`} />
          </div>
        ) : (
          <div className={styles.details}>
            <div className={styles.types}>
              {details.types.map((t) => {
                const typeName = t.type.name;
                const badgeClass = `${styles.typeBadge} ${styles[typeName] || styles.normal}`;
                return (
                  <span key={typeName} className={badgeClass}>
                    {typeName}
                  </span>
                );
              })}
            </div>

            <p className={styles.infoRow}>
              <strong>Height:</strong> {details.height / 10} m
            </p>
            <p className={styles.infoRow}>
              <strong>Weight:</strong> {details.weight / 10} kg
            </p>

            <h3 className={styles.statsTitle}>Base stats</h3>
            {details.stats.map((s) => (
              <div key={s.stat.name} className={styles.statRow}>
                <span className={styles.statName}>{s.stat.name}</span>
                <span className={styles.statValue}>{s.base_stat}</span>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
