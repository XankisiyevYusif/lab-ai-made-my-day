import styles from "./PokemonSkeletonCard.module.css";

export default function PokemonSkeletonCard() {
  return (
    <div className={styles.skeletonCard}>
      <div className={styles.skeletonImage} />
      <div className={styles.skeletonId} />
      <div className={styles.skeletonName} />
    </div>
  );
}
