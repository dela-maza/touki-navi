import styles from "./PropertyDescriptionView.module.css";

export function PropertyDescriptionView({
  description,
}: {
  description: string;
}) {
  return <pre className={styles.description}>{description}</pre>;
}
