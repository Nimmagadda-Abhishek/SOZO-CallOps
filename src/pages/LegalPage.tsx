import { useEffect, useRef } from 'react'
import { ArrowLeft } from 'lucide-react'
import { Link } from 'react-router-dom'
import { company } from '../config/site'
import { Footer } from '../components/Footer'
import { Logo } from '../components/Logo'

interface Policy {
  title: string
  summary: string
  sections: { heading: string; text: string }[]
  related: { path: string; label: string }
}

const termsAndConditions: Policy = {
  title: 'Terms and Conditions',
  summary: `These terms govern your business’s use of ${company.product}, provided by ${company.legalName}.`,
  sections: [
    {
      heading: 'Workspace access',
      text: 'The person opening a workspace must have authority to act for the subscribing business. Workspace administrators are responsible for user permissions, keeping credentials secure and removing access when team members leave.',
    },
    {
      heading: 'Plans, billing and renewal',
      text: 'Your selected plan or order sets your billing period, telecaller and lead limits, and included features. Applicable taxes and separately billed services may add to subscription fees. If you authorize automatic renewal, your subscription renews on the agreed schedule until cancelled. Review your order for billing and renewal details.',
    },
    {
      heading: 'Acceptable use and contact data',
      text: 'Use CallOps only for lawful business activity. Upload only data you are authorized to use. Your business is responsible for applicable consent, opt-out, calling, messaging and recording requirements. Do not use the service for spam, harassment, unauthorized access or interference with other workspaces.',
    },
    {
      heading: 'Customer data and integrations',
      text: 'Your business retains its rights in the data it uploads. You authorize us to process that data to provide and support the service. Connected services such as cloud telephony, messaging and AI voice may have separate provider terms, fees and availability. Review provider terms before enabling an integration.',
    },
    {
      heading: 'Cancellation and suspension',
      text: 'Contact the team listed on your order confirmation or invoice to cancel or change your plan. We may suspend access where necessary to address misuse, an immediate security risk or overdue payment. If you need a data export, request it before your access ends.',
    },
    {
      heading: 'Questions and disputes',
      text: 'Use the contact on your order confirmation or invoice for questions about these terms or your subscription. These terms are governed by the laws of India, subject to any mandatory rights and remedies available under applicable law.',
    },
  ],
  related: { path: '/refund-policy', label: 'Refund Policy' },
}

const refundPolicy: Policy = {
  title: 'Refund Policy',
  summary: `How to cancel a ${company.product} subscription or ask us to review a payment.`,
  sections: [
    {
      heading: 'Cancelling a subscription',
      text: 'Contact the team listed on your order confirmation or invoice before your next renewal. Include the workspace name and the email address used for billing. We will confirm the cancellation date and when access ends under your subscription terms.',
    },
    {
      heading: 'Refund eligibility',
      text: 'You can request a review for a duplicate charge, an incorrect amount, a payment taken after a confirmed cancellation or a paid service that was not provided as agreed. Any refund for a change of mind or an unused portion of a billing period depends on the terms of your order and applicable law.',
    },
    {
      heading: 'Usage and third-party charges',
      text: 'Cloud telephony minutes, WhatsApp messages and AI voice calls may be billed separately. For charges billed directly by an integration provider, contact that provider. If CallOps invoiced the charge, send us the invoice reference so we can review it.',
    },
    {
      heading: 'Requesting a refund',
      text: 'Contact the team listed on your order confirmation or invoice. Include your workspace name, invoice or transaction reference, payment date, amount and reason for the request. Keep passwords, one-time codes and full card details out of your message.',
    },
    {
      heading: 'Approved refunds',
      text: 'If we approve your request, we will confirm the approved amount and processing details. Refunds are generally returned to the original payment method. The time for funds to appear depends on the payment provider and any applicable legal deadlines. Your mandatory rights under applicable law continue to apply.',
    },
  ],
  related: { path: '/terms-and-conditions', label: 'Terms and Conditions' },
}

export function TermsAndConditionsPage() {
  return <LegalPage policy={termsAndConditions} />
}

export function RefundPolicyPage() {
  return <LegalPage policy={refundPolicy} />
}

function LegalPage({ policy }: { policy: Policy }) {
  const headingRef = useRef<HTMLHeadingElement>(null)

  useEffect(() => {
    const previousTitle = document.title
    document.title = `${policy.title} | ${company.product}`
    headingRef.current?.focus({ preventScroll: true })
    window.scrollTo({ top: 0, behavior: 'instant' })
    return () => {
      document.title = previousTitle
    }
  }, [policy])

  return (
    <>
      <header className="border-b border-line">
        <nav aria-label="Main" className="mx-auto flex h-16 max-w-[1280px] items-center px-5 lg:px-8">
          <a href="/" aria-label="SOZO CallOps home"><Logo /></a>
        </nav>
      </header>
      <main className="bg-mist px-5 py-12 sm:py-16 lg:px-8">
        <article className="mx-auto max-w-3xl rounded-2xl border border-line bg-white p-6 sm:p-10">
          <a href="/#pricing" className="inline-flex items-center gap-2 text-sm font-semibold text-blue hover:underline">
            <ArrowLeft size={16} aria-hidden="true" /> Back to pricing
          </a>
          <h1 ref={headingRef} tabIndex={-1} className="mt-5 text-3xl font-bold tracking-tight sm:text-4xl">{policy.title}</h1>
          <p className="mt-4 leading-relaxed text-muted">{policy.summary}</p>
          <div className="mt-8 space-y-6 border-t border-line pt-8">
            {policy.sections.map(({ heading, text }) => (
              <section key={heading}>
                <h2 className="text-lg font-semibold">{heading}</h2>
                <p className="mt-2 leading-relaxed text-muted">{text}</p>
              </section>
            ))}
          </div>
          <div className="mt-8 border-t border-line pt-6">
            <Link to={policy.related.path} className="text-sm font-semibold text-blue hover:underline">{policy.related.label}</Link>
          </div>
        </article>
      </main>
      <Footer />
    </>
  )
}
