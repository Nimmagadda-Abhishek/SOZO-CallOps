// Central configuration: edit here, not in components.
export const company = {
  product: 'SOZO CallOps',
  legalName: 'SOZO Innovations Private Limited',
  tagline: 'Every Lead. Every Call. Every Opportunity.',
  year: new Date().getFullYear(),
}

export const navLinks = [
  { label: 'Features', href: '#features' },
  { label: 'Solutions', href: '#industries' },
  { label: 'Pricing', href: '#pricing' },
  { label: 'FAQ', href: '#faq' },
]

export const billing = {
  currency: '₹',
  annualDiscount: 0.2, // configurable 20% annual discount
  gstIncluded: false,
}

export interface Plan {
  name: string
  monthly: number | null // null = custom pricing
  telecallers: string
  leads: string
  highlights: string[]
  highlighted?: boolean
}

export const plans: Plan[] = [
  {
    name: 'Starter',
    monthly: 5000,
    telecallers: 'Up to 3 telecallers',
    leads: '4,000 active leads',
    highlights: ['Manual lead entry', 'Excel and CSV imports', 'Automatic lead distribution', 'Follow-up management', 'Basic performance reports'],
  },
  {
    name: 'Growth',
    monthly: 10000,
    telecallers: 'Up to 10 telecallers',
    leads: '15,000 active leads',
    highlights: ['Everything in Starter', 'Campaign management', 'Advanced performance analytics', 'Attendance management', 'Employee targets'],
    highlighted: true,
  },
  {
    name: 'Professional',
    monthly: 20000,
    telecallers: 'Up to 25 telecallers',
    leads: '50,000 active leads',
    highlights: ['Everything in Growth', 'Cloud telephony integration', 'Advanced reporting', 'API access', 'Custom lead statuses', 'Priority support'],
  },
  {
    name: 'Enterprise',
    monthly: null,
    telecallers: 'Custom employee limits',
    leads: 'Custom lead limits',
    highlights: ['Advanced permissions', 'Custom integrations', 'Dedicated onboarding', 'Custom workflows', 'Dedicated support'],
  },
]

export const faqs = [
  { q: 'What is SOZO CallOps?', a: 'SOZO CallOps is a workspace for telecalling teams. You manage telecallers, import and distribute leads, track calls and follow-ups, and see team performance in one place.' },
  { q: 'How does automatic lead distribution work?', a: 'You upload leads manually or from Excel or CSV. The system checks for duplicates, selects eligible telecallers, and assigns leads using the method you choose.' },
  { q: 'Can I upload Excel files?', a: 'Yes. Excel and CSV imports are included in every plan.' },
  { q: 'How are duplicate leads prevented?', a: 'Incoming records are compared against existing leads, and duplicates are flagged before they can be assigned to a second telecaller.' },
  { q: 'Can I monitor individual telecaller performance?', a: 'Yes. Calls, connections, follow-ups, conversions and targets are tracked per telecaller and rolled up into team reports.' },
  { q: 'Can I change my subscription plan?', a: 'Contact our team to change your plan. Self-serve plan changes are not available yet.' },
  { q: 'How is my business data protected?', a: 'Each business workspace is isolated from the others, and access is role-based. Full security details are on our security page once published.' },
  { q: 'Is cloud telephony included?', a: 'Cloud telephony is available on the Professional plan and above. Telephony minutes are billed separately by the provider.' },
]
