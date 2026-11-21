import Link from "next/link";
import { LegalPage, type LegalSection } from "@/components/legal/legal-page";
import { createPageMetadata } from "@/lib/seo";

export const metadata = createPageMetadata({
  path: "/terms-of-service",
  title: "Terms of Service",
  description:
    "Terms for using the Dusker AI website, accessing public resources, and understanding the scope of our published evaluations.",
});

const sections: LegalSection[] = [
  {
    id: "scope",
    title: "Using this website",
    content: (
      <>
        <p>
          These terms govern your use of dusker.ai and its public content,
          provided by Dusker AI. By using the website, you agree to these terms
          to the extent permitted by applicable law. If you do not agree, please
          stop using the website.
        </p>
        <p>
          If you act on behalf of an organization, you must have authority to do
          so. You remain responsible for complying with laws that apply to your
          use.
        </p>
      </>
    ),
  },
  {
    id: "agreements",
    title: "Separate service agreements",
    content: (
      <>
        <p>
          This website describes our evaluation, data, research, and engineering
          work. Browsing the site or sending an inquiry does not create a paid
          service engagement, employment relationship, or commitment to deliver
          a project.
        </p>
        <p>
          Paid services, expert engagements, deliverables, confidentiality, data
          processing, fees, and support are governed by separately agreed
          written terms. If those terms conflict with these website terms for
          that engagement, the separate agreement controls.
        </p>
      </>
    ),
  },
  {
    id: "acceptable-use",
    title: "Acceptable use",
    content: (
      <>
        <p>
          You may use the website for lawful informational and business
          purposes. You must not:
        </p>
        <ul>
          <li>
            Attempt unauthorized access, bypass access controls, or disrupt the
            website or its infrastructure.
          </li>
          <li>
            Introduce malicious code, send spam, or use automated requests in a
            way that impairs the site.
          </li>
          <li>
            Misrepresent your identity or affiliation, or submit information you
            are not authorized to share.
          </li>
          <li>
            Infringe intellectual property, privacy, confidentiality, or other
            legal rights.
          </li>
        </ul>
      </>
    ),
  },
  {
    id: "ownership",
    title: "Content and ownership",
    content: (
      <>
        <p>
          Unless otherwise stated, Dusker AI or its licensors retain rights in
          the website’s text, designs, branding, datasets, and other materials.
          You may view and link to public pages for lawful purposes. These terms
          do not grant a general license to reproduce, distribute,
          commercialize, or train models on our materials.
        </p>
        <p>
          Public accessibility does not mean a dataset, task, repository, or
          evaluation artifact is open source. Review the license and notices
          supplied with each resource before using it. Third-party code and
          materials remain subject to their respective licenses.
        </p>
      </>
    ),
  },
  {
    id: "evaluations",
    title: "Datasets and evaluation results",
    content: (
      <>
        <p>
          Samples, research, and benchmark results are provided for information
          and independent assessment. Results reflect the particular tasks,
          model versions, tools, configurations, and evaluation conditions
          described; they do not guarantee performance on other workloads or
          future versions.
        </p>
        <p>
          Dusker-authored tasks that follow a benchmark methodology are not
          necessarily members of an official benchmark suite. References to
          third-party models, products, or benchmarks do not imply affiliation
          or endorsement.
        </p>
        <p>
          Runnable samples may contain code, dependencies, or container
          configurations. Inspect them and use an appropriately isolated
          environment before execution. You are responsible for evaluating their
          suitability and complying with their licenses.
        </p>
      </>
    ),
  },
  {
    id: "submissions",
    title: "Information you submit",
    content: (
      <>
        <p>
          You retain ownership of materials you send us. You authorize us to
          review and use them as needed to respond to your inquiry or assess
          your application, subject to applicable law and any separate
          agreement.
        </p>
        <p>
          Do not submit secrets, regulated data, or confidential third-party
          materials through public channels. An unsolicited inquiry does not
          establish a confidentiality agreement.
        </p>
        <p>
          The contact form currently validates details but does not deliver
          inquiries. Use the listed email address to reach our team. Our
          handling of personal information is described in the{" "}
          <Link
            href="/privacy-policy"
            className="rounded-control text-foreground underline underline-offset-4 focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-ring"
          >
            Privacy policy
          </Link>
          .
        </p>
      </>
    ),
  },
  {
    id: "third-parties",
    title: "Third-party resources",
    content: (
      <>
        <p>
          The website may link to repositories, publications, social networks,
          or other external services. We do not control their availability,
          content, security, or practices. Your use of those resources is
          governed by their own terms and policies.
        </p>
      </>
    ),
  },
  {
    id: "disclaimers",
    title: "Availability and disclaimers",
    content: (
      <>
        <p>
          To the extent permitted by law, this website and its public materials
          are provided “as is” and “as available,” without warranties of
          accuracy, completeness, fitness for a particular purpose,
          non-infringement, or uninterrupted availability.
        </p>
        <p>
          We may change, suspend, or remove website content. Published
          information is not professional advice or a substitute for your own
          technical, security, legal, or commercial assessment. Nothing here
          excludes a warranty or right that cannot lawfully be excluded.
        </p>
      </>
    ),
  },
  {
    id: "liability",
    title: "Limits of liability",
    content: (
      <>
        <p>
          To the extent permitted by applicable law, Dusker AI is not liable for
          indirect, incidental, special, or consequential losses arising from
          use of, or inability to use, this public website, including lost
          profits, business opportunities, or data.
        </p>
        <p>
          Nothing in these terms limits liability that cannot legally be
          limited, including liability for fraud or other non-excludable
          obligations. Liability for paid services is addressed in the
          applicable service agreement.
        </p>
      </>
    ),
  },
  {
    id: "law",
    title: "Applicable law and concerns",
    content: (
      <>
        <p>
          These website terms are governed by the laws of India, subject to any
          mandatory protections and rights available under the laws applicable
          to you. Any separate service agreement may specify its own governing
          law and dispute process.
        </p>
        <p>
          If you have a concern about the website or these terms, contact
          info@dusker.ai so we can try to resolve it. Nothing in these terms
          prevents you from exercising rights or seeking remedies available
          under applicable law.
        </p>
      </>
    ),
  },
  {
    id: "updates",
    title: "Changes to these terms",
    content: (
      <>
        <p>
          We may revise these terms as our website or legal requirements evolve.
          The updated version will appear on this page with a revised date.
          Where required by law, we will provide additional notice. Changes do
          not override existing written service agreements.
        </p>
      </>
    ),
  },
];

export default function TermsOfServicePage() {
  return (
    <LegalPage
      path="/terms-of-service"
      title="Terms of service"
      description="The ground rules for using our website, exploring public resources, and engaging with Dusker AI."
      summary="Use the site responsibly, respect the licenses attached to our resources, and treat evaluation results in context. Paid projects and services are covered by separate written agreements."
      sections={sections}
    />
  );
}
