import type { ReactNode } from "react";
import Link from "next/link";
import { Faq, Section } from "@/components/Layout";
import { renderCopy } from "@/lib/copy-prose";
import type { PageContent, PageSection } from "@/lib/content";

function SectionBody({ section }: { section: PageSection }) {
  return (
    <>
      {section.body ? <p>{renderCopy(section.body, section.id)}</p> : null}
      {section.steps?.length ? (
        <ol className="copy-steps">
          {section.steps.map((step) => (
            <li key={step.title}>
              <strong>{step.title}</strong>
              <span>{renderCopy(step.body, `${section.id}-${step.title}`)}</span>
            </li>
          ))}
        </ol>
      ) : null}
      {section.items?.length ? (
        <div className="copy-items">
          {section.items.map((item) => (
            <div key={item.title} className="copy-item">
              <h3>{item.title}</h3>
              <p>{renderCopy(item.body, `${section.id}-${item.title}`)}</p>
            </div>
          ))}
        </div>
      ) : null}
    </>
  );
}

export function PageBody({
  content,
  toolHref = "/",
  toolLabel = "Send a message",
  children,
}: {
  content: PageContent;
  toolHref?: string;
  toolLabel?: string;
  children?: ReactNode;
}) {
  const sections = content.sections ?? [];
  const faq = content.faq ?? [];
  return (
    <div className="page-body">
      {content.heroText ? <p className="page-lede">{renderCopy(content.heroText, "lede")}</p> : null}
      {children}
      {sections.map((section, index) => (
        <Section key={section.id} id={section.id} title={section.title} band={index % 2 === 1}>
          <SectionBody section={section} />
          {section.id === "faq" && faq.length ? (
            <Faq items={faq.map((item) => ({ question: item.question, answer: item.answer }))} />
          ) : null}
        </Section>
      ))}
      {faq.length && !sections.some((section) => section.id === "faq") ? (
        <section id="faq" className="ss-section ss-lines">
          <div className="ss-container">
            <Faq items={faq.map((item) => ({ question: item.question, answer: item.answer }))} />
          </div>
        </section>
      ) : null}
      <p className="page-return">
        <Link href={toolHref}>{toolLabel}</Link>
      </p>
    </div>
  );
}
