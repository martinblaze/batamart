import type { Metadata } from 'next'
import Link from 'next/link'
import { ArrowUpRight } from 'lucide-react'

import { CurveDivider } from '@/components/marketing/CurveDivider'
import { LegalDoc, LegalList, LegalNote, type LegalSection } from '@/components/marketing/LegalDoc'
import { MagneticButton } from '@/components/marketing/MagneticButton'
import { PageIntro } from '@/components/marketing/ui'
import { Reveal } from '@/components/marketing/motion'

const IMG = '/images/marketing'
const LAST_UPDATED = 'December 2026'

export const metadata: Metadata = {
  title: 'Reseller Terms & Conditions',
  description:
    'BataMart reseller programme terms covering verification, payment split, non-refundable policy and obligations.',
  alternates: { canonical: '/terms/resellers' },
}

const SECTIONS: LegalSection[] = [
  {
    id: 'overview',
    title: 'Programme overview',
    summary:
      'The BataMart reseller programme allows verified sellers to source products externally and sell them on campus.',
    body: (
      <>
        <p>
          The reseller programme is an extension of the standard seller account. Resellers
          source products from outside the campus community and sell them through BataMart
          at their own prices. Because the product is sourced after the buyer pays, different
          payment and return rules apply.
        </p>
        <p>
          Becoming a reseller is optional. Standard sellers can continue to sell their own
          products under the regular terms.
        </p>
      </>
    ),
  },
  {
    id: 'eligibility',
    title: 'Eligibility and verification',
    body: (
      <>
        <LegalList
          items={[
            { text: 'You must first be a registered seller on BataMart.' },
            { text: 'Upload a valid UNIZIK GS ID card or departmental ID card as proof of identity.' },
            { text: 'Optionally grant access to your device contacts for additional verification.' },
            { text: 'Your application is reviewed by BataMart administrators. Approval may take up to 48 hours.' },
            { text: 'BataMart reserves the right to reject or revoke reseller status at any time for violations of these terms.' },
          ]}
        />
        <LegalNote title="Contacts">
          Contact data provided during verification is stored securely and used solely for identity
          verification purposes. It is not shared with other users or third parties.
        </LegalNote>
      </>
    ),
  },
  {
    id: 'payment',
    title: 'Payment structure',
    summary:
      'Resellers receive 70% of their share immediately so they can source the product, with 30% held until delivery.',
    body: (
      <>
        <LegalList
          items={[
            { text: '70% of the seller share (after platform commission) is released to your available balance immediately when a buyer completes payment.' },
            { text: 'The remaining 30% is held in escrow and released to your available balance immediately after the buyer confirms delivery.' },
            { text: 'The 70/30 split applies only to products you list as non-refundable.' },
            { text: 'Products you list as standard (refundable) follow the normal escrow rules — full amount held until delivery confirmation plus 48 hours.' },
            { text: 'Platform commission (5%) is deducted before the split is calculated.' },
          ]}
        />
        <LegalNote tone="warn" title="Misuse">
          Using the 70% advance for purposes other than sourcing the ordered product, or failing
          to deliver, is a serious violation that leads to immediate account suspension, forfeiture
          of the escrowed 30%, and may result in permanent removal from the platform.
        </LegalNote>
      </>
    ),
  },
  {
    id: 'non-refundable',
    title: 'Non-refundable policy',
    body: (
      <>
        <LegalList
          items={[
            { text: 'All products listed by approved resellers are automatically marked as non-refundable.' },
            { text: 'Non-refundable means the buyer cannot return the product or request a refund after delivery.' },
            { text: 'Buyers are informed of the no-return policy on the product card, the product detail page, and at checkout before payment.' },
            { text: 'Disputes on non-refundable items are accepted only when the delivered product is materially different from the listing (wrong item, significant damage not disclosed, or counterfeit).' },
            { text: 'If a dispute on a non-refundable item is resolved in favour of the buyer, the escrowed 30% is refunded. The 70% already released is not automatically recovered.' },
          ]}
        />
      </>
    ),
  },
  {
    id: 'obligations',
    title: 'Reseller obligations',
    body: (
      <LegalList
        items={[
          { text: 'List products honestly. Photos and descriptions must accurately represent what the buyer will receive.' },
          { text: 'Source and deliver products within the promised delivery estimate.' },
          { text: 'Maintain a good standing on the platform — suspensions, excessive disputes or low ratings may result in reseller status being revoked.' },
          { text: 'Do not list counterfeit, illegal or prohibited items.' },
          { text: 'Respond to buyer messages and delivery queries promptly.' },
        ]}
      />
    ),
  },
  {
    id: 'termination',
    title: 'Revocation of reseller status',
    body: (
      <>
        <p>BataMart may revoke your reseller status for:</p>
        <LegalList
          items={[
            { text: 'Failure to deliver products after receiving the 70% advance.' },
            { text: 'Repeated disputes where the delivered product does not match the listing.' },
            { text: 'Violation of platform policies or these reseller terms.' },
            { text: 'Fraudulent activity, including using fake ID documents.' },
          ]}
        />
        <p className="mt-6">
          Revocation of reseller status does not affect your standard seller account
          unless the violation also warrants a full suspension.
        </p>
      </>
    ),
  },
]

export default function ResellerTermsPage() {
  return (
    <>
      <PageIntro
        eyebrow={`Reseller terms · Last updated ${LAST_UPDATED}`}
        title={['Reseller programme', 'terms & conditions']}
        standfirst="The rules for sourcing and selling products as a BataMart reseller — covering the 70/30 payment split, non-refundable policy, and verification requirements."
        image={`${IMG}/scene-pottery.webp`}
        imageAlt="A market scene with stacked goods"
        meta={[
          { label: 'Upfront release', value: '70%' },
          { label: 'Escrow held', value: '30%' },
          { label: 'Returns', value: 'None' },
          { label: 'Approval', value: '≤ 48h' },
        ]}
      />

      <CurveDivider from="ink" to="paper" glow />

      <div className="mk-paper">
        <LegalDoc
          sections={SECTIONS}
          aside={
            <div className="border-t border-[rgba(11,11,13,0.13)] pt-6 space-y-4">
              <div>
                <p className="mk-mono opacity-40 mb-3">General terms</p>
                <Link
                  href="/terms"
                  className="text-sm mk-accent underline underline-offset-4"
                >
                  Terms of service
                </Link>
              </div>
              <div>
                <p className="mk-mono opacity-40 mb-3">Seller terms</p>
                <Link
                  href="/terms/sellers"
                  className="text-sm mk-accent underline underline-offset-4"
                >
                  Seller terms &amp; conditions
                </Link>
              </div>
            </div>
          }
        />
      </div>

      <CurveDivider from="paper" to="ink" />

      <section className="mk-ink py-[clamp(4rem,10vw,8rem)]">
        <div className="mk-shell">
          <Reveal>
            <p className="mk-mono opacity-40">Questions?</p>
            <h2 className="mk-h2 mt-7 max-w-[18ch]">
              Need help with
              <span className="mk-serif mk-accent"> reseller terms?</span>
            </h2>
            <p className="mk-body mt-7 max-w-[48ch]">
              If anything is unclear, reach out to support before relying on it.
              We answer in writing with a ticket reference.
            </p>
            <div className="mt-10 flex flex-wrap items-center gap-8">
              <MagneticButton href="/contact" variant="blue">
                Contact support
                <ArrowUpRight className="w-3.5 h-3.5" strokeWidth={2} />
              </MagneticButton>
              <Link href="/terms" className="mk-mono opacity-60 hover:opacity-100 transition-opacity">
                General terms
              </Link>
            </div>
          </Reveal>
        </div>
      </section>
    </>
  )
}
