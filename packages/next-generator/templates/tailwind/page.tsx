import PageWrapper from "@/components/wrapper/PageWrapper";
import SectionWrapper from "@/components/wrapper/SectionWrapper";

export default function HomePage() {
  return (
    <PageWrapper className="mx-auto box-border max-w-md justify-center px-0 pb-12 pt-18">
      <p className="mb-1.5 text-[0.6875rem] font-medium uppercase tracking-[0.12em] text-neutral-500">
        Boilerplate by
      </p>
      <p className="font-[family-name:var(--font-zain)] text-3xl font-bold tracking-tight text-neutral-900">
        arbitrat.
      </p>
      <p className="mb-6 mt-1.5 text-[0.8125rem] text-neutral-600">From Creation to Solution</p>

      <p className="text-sm leading-relaxed text-neutral-700">
        This is a starter repository, not a product site. Replace this page when you begin
        application work. It ships Next.js (App Router), TypeScript, ESLint, Prettier, Husky
        hooks, Infisical-wrapped scripts, and the add-ons chosen at generate time.
      </p>

      <SectionWrapper>
        <h1
          id="included-heading"
          className="mb-1.5 text-[0.6875rem] font-semibold uppercase tracking-[0.1em] text-neutral-900"
        >
          Included
        </h1>
        <ul className="list-disc pl-4 text-[0.8125rem] leading-7 text-neutral-700">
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
        <h2
          id="read-heading"
          className="mb-1.5 text-[0.6875rem] font-semibold uppercase tracking-[0.1em] text-neutral-900"
        >
          Read before contributing
        </h2>
        <ul className="list-disc pl-4 text-[0.8125rem] leading-7 text-neutral-700">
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
