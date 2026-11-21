import { LegalPage, type LegalSection } from "@/components/legal/legal-page";
import { createPageMetadata } from "@/lib/seo";

export const metadata = createPageMetadata({
  path: "/privacy-policy",
  title: "Privacy Policy",
  description:
    "How Dusker AI handles information when you visit our website, contact our team, or apply for opportunities.",
});

const sections: LegalSection[] = [
  {
    id: "scope",
    title: "About this policy",
    content: (
      <>
        <p>
          This policy describes how Dusker AI handles personal information in
          connection with dusker.ai, business inquiries, and recruitment
          communications.
        </p>
        <p>
          Customer datasets, evaluation workloads, and information processed
          under a separate service agreement are governed by that agreement and
          any applicable data-processing terms. This website policy does not
          replace those terms.
        </p>
      </>
    ),
  },
  {
    id: "information",
    title: "Information we receive",
    content: (
      <>
        <ul>
          <li>
            Contact details and correspondence you email us, including your
            name, work email, company, role, and project information.
          </li>
          <li>
            Application materials you choose to provide, such as a résumé,
            portfolio, experience, and contact details.
          </li>
          <li>
            Technical information associated with website requests, which may be
            processed by hosting and infrastructure providers, such as IP
            address, browser type, requested pages, timestamps, and error or
            security logs.
          </li>
        </ul>
        <p>
          The contact form sends the details you enter to our server for
          validation. It is not currently connected to email delivery or a
          submission database, so checking the form does not deliver an inquiry
          to our team. To contact us, use the email address provided on the
          site.
        </p>
        <p>
          Please do not submit passwords, payment details, sensitive personal
          information, or confidential customer data through the public form or
          unsolicited email.
        </p>
      </>
    ),
  },
  {
    id: "use",
    title: "How information is used",
    content: (
      <>
        <p>
          We use information to respond to inquiries, discuss prospective
          projects, assess applications, maintain business communications, and
          operate and protect the website. We may also retain information where
          needed to meet legal obligations or resolve disputes.
        </p>
        <p>
          Where a legal basis is required, it depends on the activity:
          responding to a request or taking steps toward a contract, our
          legitimate interests in running and securing our business, compliance
          with law, or your consent where required. You may withdraw consent for
          consent-based processing by contacting us.
        </p>
      </>
    ),
  },
  {
    id: "cookies",
    title: "Cookies and tracking",
    content: (
      <>
        <p>
          The website does not currently integrate advertising trackers or a
          third-party analytics service. Hosting or security infrastructure may
          process technical request data to deliver and protect the site.
        </p>
        <p>
          You can control cookies and local storage through your browser
          settings. External websites linked from this site operate under their
          own cookie and privacy policies. If we introduce optional tracking, we
          will update this policy and provide choices where required.
        </p>
      </>
    ),
  },
  {
    id: "sharing",
    title: "When information is shared",
    content: (
      <>
        <p>
          We may share information with providers supporting website hosting,
          security, email, and business operations where needed for those
          purposes. We may also disclose information to comply with law, respond
          to valid legal requests, protect rights and safety, or in connection
          with a business transfer subject to applicable safeguards.
        </p>
        <p>
          We do not sell personal information or share it for cross-context
          behavioral advertising.
        </p>
      </>
    ),
  },
  {
    id: "retention",
    title: "Retention and security",
    content: (
      <>
        <p>
          Information is retained for as long as reasonably necessary for the
          purpose for which it was received, including ongoing business
          discussions, recruitment, recordkeeping, and legal obligations.
          Retention varies with the type of information and the relationship
          involved.
        </p>
        <p>
          No website, email service, or storage system can guarantee absolute
          security. Avoid sending sensitive material through public channels;
          contact us to discuss an appropriate arrangement before sharing
          restricted information.
        </p>
      </>
    ),
  },
  {
    id: "international",
    title: "International processing",
    content: (
      <>
        <p>
          Dusker AI is based in Jaipur, Rajasthan, India. Our service providers
          may process information in other countries, whose privacy laws may
          differ from those where you live. Where applicable law requires
          safeguards for international transfers, those requirements apply to
          the transfer.
        </p>
      </>
    ),
  },
  {
    id: "choices",
    title: "Your rights and choices",
    content: (
      <>
        <p>
          Depending on your location and applicable law, you may have rights to
          access, correct, delete, or receive a copy of your personal
          information, restrict or object to certain processing, and withdraw
          consent. These rights may be subject to exceptions, including legal
          recordkeeping requirements.
        </p>
        <p>
          Contact info@dusker.ai to make a request. Describe your request and
          the email address or interaction it concerns. We may need to verify
          your identity before responding; do not send identity documents unless
          requested through an appropriate channel.
        </p>
        <p>
          You may also have the right to raise a concern with your local data
          protection authority. You can ask us to stop nonessential follow-up
          communications at any time.
        </p>
      </>
    ),
  },
  {
    id: "external-sites",
    title: "External sites and children",
    content: (
      <>
        <p>
          Links to GitHub, social networks, and other third-party sites take you
          to services we do not control. Review their policies before sharing
          information with them.
        </p>
        <p>
          This website is intended for a professional audience and is not
          directed to children. If you believe a child has provided personal
          information to us, contact us so we can review and address it.
        </p>
      </>
    ),
  },
  {
    id: "updates",
    title: "Changes to this policy",
    content: (
      <>
        <p>
          We may update this policy as the website, our practices, or legal
          requirements change. The date at the top identifies the latest
          revision. Where required, we will provide additional notice or obtain
          consent for material changes.
        </p>
      </>
    ),
  },
];

export default function PrivacyPolicyPage() {
  return (
    <LegalPage
      path="/privacy-policy"
      title="Privacy policy"
      description="What we collect, why we use it, and the choices you have. A straightforward guide to information shared with Dusker AI."
      summary="We use information to respond to you, consider applications, and keep this website running. We do not sell personal information. You can contact us about your information at any time."
      sections={sections}
    />
  );
}
