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
  telecallerLimit?: number
  leads: string
  highlights: string[]
  highlighted?: boolean
}

export const plans: Plan[] = [
  {
    name: 'Starter',
    monthly: 5000,
    telecallers: 'Up to 3 telecallers',
    telecallerLimit: 3,
    leads: '4,000 active leads',
    highlights: ['Manual lead entry', 'Excel imports', 'Lead assignment', 'Follow-up overview', 'Individual call reports'],
  },
  {
    name: 'Growth',
    monthly: 10000,
    telecallers: 'Up to 10 telecallers',
    telecallerLimit: 10,
    leads: '15,000 active leads',
    highlights: ['Lead directory and Excel imports', 'Equal or individual assignment', 'Call outcome tracking', 'Daily targets per telecaller'],
    highlighted: true,
  },
  {
    name: 'Professional',
    monthly: 20000,
    telecallers: 'Up to 25 telecallers',
    telecallerLimit: 25,
    leads: '50,000 active leads',
    highlights: ['Lead directory and Excel imports', 'CSV export', 'Individual call reports', 'Daily targets per telecaller'],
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
  { q: 'What is SOZO CallOps?', a: 'SOZO CallOps is a workspace for managing leads, telecaller assignments, logged call outcomes and follow-ups.' },
  { q: 'How are leads assigned?', a: 'Choose an even split across your workspace or assign the full batch to one telecaller. An even split starts with the caller who has the fewest pending leads.' },
  { q: 'What does the Excel import require?', a: 'Use an .xlsx file with Name, Mobile and Email columns on its first worksheet. You can add up to 200 leads per import.' },
  { q: 'What can an owner see?', a: 'The owner can see the lead directory, assignments and each telecaller’s logged call outcomes, seven-day activity and daily target.' },
  { q: 'How does checkout work?', a: 'Review your selected plan and billing period, then complete payment through Razorpay. The signup screen shows your owner credentials after payment is confirmed.' },
  { q: 'How do team members sign in?', a: 'Owners and telecallers use separate sign-in pages. Telecallers sign in with their email or telecaller ID and password.' },
]
