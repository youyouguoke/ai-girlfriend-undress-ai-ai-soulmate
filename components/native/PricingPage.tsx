import Link from "next/link";
import { Faq, Section } from "@/components/Layout";
import { PageShell } from "@/components/site/SiteChrome";
import type { NativeRouteProps } from "@/components/native/registry";
import { renderCopy } from "@/lib/copy-prose";

const monthly = [
  {
    id: "free",
    name: "Free",
    price: "$0",
    period: "to start",
    detail: "On-device replies. No account.",
    benefit: "Chat before you pay.",
  },
  {
    id: "plus",
    name: "Plus",
    price: "$4.99",
    period: "first month",
    detail: "Then $9.99 a month. New customers only.",
    benefit: "400 cloud replies each UTC month.",
  },
  {
    id: "studio",
    name: "Studio",
    price: "$19.99",
    period: "a month",
    detail: "Heavier cloud chat, same characters.",
    benefit: "1200 cloud replies each UTC month.",
  },
];

const yearly = [
  {
    id: "plus-yearly",
    name: "Plus yearly",
    price: "$6.67",
    period: "a month",
    detail: "Save 33%. Billed $79.99 a year.",
    benefit: "400 cloud replies each UTC month.",
  },
  {
    id: "studio-yearly",
    name: "Studio yearly",
    price: "$13.33",
    period: "a month",
    detail: "Save 33%. Billed $159.99 a year.",
    benefit: "1200 cloud replies each UTC month.",
  },
];

export function PricingPage({ content, config }: NativeRouteProps) {
  const sections = content.sections ?? [];
  const faq = content.faq ?? [];
  return (
    <PageShell config={config} currentPath="/pricing/">
      <article className="reading-page">
        <h1>{content.h1}</h1>
        {content.heroText ? <p className="page-lede">{renderCopy(content.heroText, "lede")}</p> : null}
        <p className="sales-note">Checkout is closed while sales are paused. The on-device chat still works.</p>
        <section className="plan-board" aria-labelledby="plans-heading" data-shipsite-price-view>
          <h2 id="plans-heading">Plans</h2>
          <div className="plan-set" data-period="month">
            <h3>Monthly</h3>
            <div className="plan-row">
              {monthly.map((plan) => (
                <article key={plan.id} className="plan-card" data-product={plan.id}>
                  <h4>{plan.name}</h4>
                  <p className="plan-price">
                    <span>{plan.price}</span> {plan.period}
                  </p>
                  <p>{plan.benefit}</p>
                  <p className="plan-detail">{plan.detail}</p>
                </article>
              ))}
            </div>
          </div>
          <div className="plan-set" data-period="year">
            <h3>Yearly</h3>
            <div className="plan-row">
              {yearly.map((plan) => (
                <article key={plan.id} className="plan-card" data-product={plan.id}>
                  <h4>{plan.name}</h4>
                  <p className="plan-price">
                    <span>{plan.price}</span> {plan.period}
                  </p>
                  <p>{plan.benefit}</p>
                  <p className="plan-detail">{plan.detail}</p>
                </article>
              ))}
            </div>
          </div>
        </section>
        {sections.filter((section) => section.id !== "plans" && section.id !== "faq").map((section) => (
          <Section key={section.id} id={section.id} title={section.title}>
            {section.body ? <p>{renderCopy(section.body, section.id)}</p> : null}
            {section.table ? (
              <div className="ss-scroll">
                <p>
                  Checked <time dateTime={section.table.lastCheckedAt}>{section.table.lastCheckedAt}</time>
                </p>
                <table>
                  <caption>{section.table.caption}</caption>
                  <thead>
                    <tr>
                      <th scope="col"> </th>
                      {section.table.columns.map((column) => (
                        <th key={column} scope="col">
                          {column}
                        </th>
                      ))}
                    </tr>
                  </thead>
                  <tbody>
                    {section.table.rows.map((row) => (
                      <tr key={row.cells[0]}>
                        {row.cells.map((cell, index) =>
                          index === 0 ? (
                            <th key={cell} scope="row">
                              {cell}
                            </th>
                          ) : (
                            <td key={cell}>{cell}</td>
                          ),
                        )}
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            ) : null}
          </Section>
        ))}
        {sections.filter((section) => section.id === "faq").map((section) => (
          <Section key={section.id} id={section.id} title={section.title}>
            {section.body ? <p>{renderCopy(section.body, section.id)}</p> : null}
            {faq.length ? (
              <Faq items={faq.map((item) => ({ question: item.question, answer: item.answer }))} />
            ) : null}
          </Section>
        ))}
        <p className="page-return">
          <Link href="/#tool">Send a message</Link>
        </p>
      </article>
    </PageShell>
  );
}
