import type { ReactNode } from "react";
import { Breadcrumbs } from "./shell";
import styles from "./dubbing-workbench.module.css";

export function WorkbenchPage({
  heading,
  description,
  anchor,
  children,
}: {
  heading: string;
  description: string;
  anchor?: string;
  children: ReactNode;
}) {
  return (
    <>
      <Breadcrumbs items={[{ name: heading }]} />
      <section className={`hero tool-hero container ${styles.workbenchHero}`}>
        <header
          className={styles.toolIntro}
          data-stems-copy={anchor === "stem-workbench" || undefined}
        >
          <h1>{heading}</h1>
          <p className="hero-description">{description}</p>
        </header>
        <div id={anchor} className={styles.toolPanel}>
          {children}
        </div>
      </section>
    </>
  );
}
