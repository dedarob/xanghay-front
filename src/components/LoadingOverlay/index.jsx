import { LoadingContext } from "../../context/LoadingProvider";
import styles from "./LoadingOverlay.module.css";
import { useContext } from "react";

export default function LoadingOverlay() {
  const { isLoading } = useContext(LoadingContext);

  if (!isLoading) {
    return null;
  }

  return (
    <div className={styles.overlay}>
      <div className={styles.loaderBox}>
        <div className={styles.spinner} />
        <span>Carregando, por favor aguarde...</span>
      </div>
    </div>
  );
}
