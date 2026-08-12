import Link from "next/link";
import { pageMetadata } from "@/lib/seo";
import { Prose } from "@/components/marketing/Prose";

export const metadata = pageMetadata({
  title: "Terms of Service",
  description: "The terms that govern the hosted Linkagent service: accounts, acceptable use, billing, refunds, and liability.",
  path: "/terms",
});

export default function TermsPage() {
  return (
    <article className="mx-auto max-w-3xl py-16">
      <h1 className="text-[34px] font-semibold tracking-[-0.03em]">Terms of Service</h1>
      <p className="mt-2 text-sm text-faint">Effective: August 12, 2026</p>
      <div className="mt-8">
        <Prose>
          <p>
            These terms govern your use of the hosted Linkagent service at linkagent.app. The Linkagent
            software itself is open source under AGPL-3.0 (embed script under MIT); if you self-host it, the
            license governs and these terms do not apply. By creating an account you agree to these terms.
          </p>

          <h2>The service</h2>
          <p>
            Linkagent crawls websites you add, suggests internal links and content edits, and serves approved
            links via an embed script, plugin, or API. It is a tool that assists your SEO work;{" "}
            <strong>we make no guarantee of search rankings, traffic, or revenue outcomes</strong>. Suggestions
            are exactly that — you review and approve what goes live.
          </p>

          <h2>Your responsibilities</h2>
          <ul>
            <li>Only add sites you own or are authorized to manage. Crawling and injecting content into someone else&apos;s site without permission is prohibited.</li>
            <li>Keep your account credentials secure; you are responsible for activity under your account.</li>
            <li>Do not abuse the service: no automated bulk scanning of third-party sites, no attempts to disrupt or reverse-engineer the hosted infrastructure, no unlawful content.</li>
            <li>The free scan is for evaluating your own sites, at reasonable volume.</li>
          </ul>

          <h2>Plans, billing, and refunds</h2>
          <p>
            Hosted plans are billed monthly at the prices shown on the <Link href="/pricing">pricing page</Link>.
            Until checkout launches, accounts run in early access on Starter terms at no charge; when billing
            launches you will choose a plan before anything is billed, and no card is charged without you
            explicitly entering payment details.
          </p>
          <p>
            Once billing is live: you can cancel anytime and keep access until the end of the paid period. If
            you are unhappy in your first 14 days on a paid plan, email us for a full refund of your first
            payment. When a subscription ends, links served by our script stop being delivered; your data
            remains exportable and you can migrate to a self-hosted instance at any time.
          </p>

          <h2>Your content and data</h2>
          <p>
            You retain all rights to your sites and content. You grant us the limited rights needed to operate
            the service: crawling your pages, storing and processing their content (including AI processing as
            described in the <Link href="/privacy">Privacy Policy</Link>), and serving approved links and
            sentences back to your site.
          </p>

          <h2>Availability and changes</h2>
          <p>
            The service is provided &quot;as is&quot; without warranties of any kind. We aim for high
            availability but do not guarantee uninterrupted operation. We may change features over time; if we
            make a change that materially reduces what your paid plan includes, we will notify you in advance.
          </p>

          <h2>Limitation of liability</h2>
          <p>
            To the maximum extent permitted by law, our total liability arising from the service is limited to
            the amount you paid us in the three months before the claim. We are not liable for indirect,
            incidental, or consequential damages, including lost profits or lost rankings.
          </p>

          <h2>Termination</h2>
          <p>
            You can delete your account at any time. We may suspend or terminate accounts that violate these
            terms, with notice where practical. Sections that by their nature should survive (liability,
            disputes) survive termination.
          </p>

          <h2>Changes and contact</h2>
          <p>
            We may update these terms; material changes will be announced by email with a new effective date.
            Continued use after the effective date is acceptance. Questions:{" "}
            <a href="mailto:mehicned@gmail.com">mehicned@gmail.com</a>.
          </p>
        </Prose>
      </div>
    </article>
  );
}
