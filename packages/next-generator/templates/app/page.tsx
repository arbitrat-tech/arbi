import PageWrapper from "@/components/wrapper/PageWrapper";
import SectionWrapper from "@/components/wrapper/SectionWrapper";
import styles from "./page.module.css";

export default function HomePage() {
  return (
    <PageWrapper className={styles.page}>
      <p className={styles.eyebrow}>Boilerplate by</p>
      <p className={styles.brand}>arbitrat.</p>
      <p className={styles.tagline}>From Creation to Solution</p>

      <p className={styles.lede}>
        This is a starter repository, not a product site. Replace this page when you begin
        application work. It ships Next.js (App Router), TypeScript, ESLint, Prettier, Husky
        hooks, Infisical-wrapped scripts, and the add-ons chosen at generate time.
      </p>

      <SectionWrapper>
        <h1 id="included-heading" className={styles.heading}>
          Included
        </h1>
        <ul className={styles.list}>
          <li>
            App Router under <code>app/</code>, including <code>app/api/</code>
          </li>
          <li>
            Feature modules under <code>src/modules/</code> (controller, service, repository,
            schema)
          </li>
          <li>
            Shared UI in <code>components/ui</code> and <code>components/wrapper</code>
          </li>
          <li>
            Client hooks: <code>useClickOutside</code>, <code>useCarousel</code>,{" "}
            <code>useInfiniteScroll</code>, <code>useModal</code>
          </li>
          <li>
            API routes go through <code>handleApi</code> with request logging
          </li>
        </ul>
      </SectionWrapper>

      <SectionWrapper>
        <h2 id="read-heading" className={styles.heading}>
          Read before contributing
        </h2>
        <ul className={styles.list}>
          <li>
            <code>SETUP.md</code> — local install and Infisical
          </li>
          <li>
            <code>CONTRIBUTING.md</code> — conventions, commits, and the documentation map
          </li>
          <li>
            <code>AGENTS.md</code> — rules for coding agents
          </li>
          <li>
            <code>docs/ARCHITECTURE.md</code> — structure and constraints
          </li>
        </ul>
      </SectionWrapper>
    </PageWrapper>
  );
}
