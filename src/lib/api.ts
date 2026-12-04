type BusinessDetails = {
  name: string
  mobile: string
  email: string
  businessName: string
}

type PlanSelection = { plan: string; billing: string }

export interface OwnerCredentials {
  businessId: string
  email: string
  password?: string
}

export interface OwnerWorkspace {
  businessId: string
  businessName: string
  email: string
  mobile?: string
  name: string
  plan: string
  billing: string
  subscriptionEndsAt?: string
  subscriptionEndEstimated?: boolean
  mustChangePassword: boolean
}

export interface InvoiceProfile {
  companyName: string
  address: string
  email: string
  taxId: string
  note: string
  logo: string
  signature: string
}

export interface Invoice {
  orderId: string
  paymentId: string
  invoiceNumber: string
  amount: number
  subtotal?: number
  tax?: number
  currency: string
  paidAt?: string
  plan: string
  billing: string
  businessName: string
  email: string
  billingAddress?: string
  issuer?: InvoiceProfile
  legacy?: boolean
}

export interface CheckoutOrder {
  key: string
  orderId: string
  amount: number
  currency: string
}

export interface PaymentProof {
  razorpay_order_id: string
  razorpay_payment_id: string
  razorpay_signature: string
}

const API_BASE_URL = 'https://sozo-call-ops-backend.onrender.com/api'

async function request<T>(path: string, fallback: string, body?: unknown): Promise<T> {
  const response = await fetch(API_BASE_URL + path, {
    credentials: 'include',
    ...(body === undefined ? {} : {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(body),
    }),
  }).catch(() => { throw new Error(fallback) })

  if (response.status === 204) return undefined as T

  const result = await response.json().catch(() => null)
  if (!response.ok || result === null) {
    throw Object.assign(new Error(typeof result?.error === 'string' ? result.error : fallback), { status: response.status })
  }
  return result as T
}

const ownerUnavailable = 'The workspace service is unavailable.'
const paymentUnavailable = 'Payment service is unavailable. Try again.'

export interface TelecallerInvite {
  appUrl?: string
  signInUrl?: string
  emailQueued: boolean
}

export interface Telecaller {
  _id: string
  name: string
  email: string
  mobile?: string
  loginId?: string
  createdAt: string
}

export interface AssignedLead {
  _id: string
  name: string
  mobile?: string
  email?: string
  status: 'pending' | 'converted'
  followUpAt?: string
  followUpDone?: boolean
  createdAt: string
}

export type TelecallerCounts = Record<'assigned' | 'converted' | 'pending' | 'followUps', number>
export type TelecallerSummary = Telecaller & { counts: TelecallerCounts }
export type LeadInput = { name: string; mobile: string; email: string }
export type LeadAssignment = { assignment: 'equal' } | { assignment: 'single'; telecallerId: string }

export interface OwnerReport {
  days: number
  generatedAt: string
  open: number
  converted: number
  due: number
  callCount: number
  outcomes: { interested: number; notInterested: number; callAgain: number; other: number }
  daily: { date: string; calls: number }[]
  pipeline: { stage: string; count: number }[]
  telecallerCount: number
  performance: { id: string; name: string; calls: number; interested: number; notInterested: number; callAgain: number; other: number }[]
  followUps: { id: string; name: string; date: string; assigned: string }[]
}

export type PlatformSection = 'businesses' | 'payments' | 'invoices' | 'owners' | 'telecallers'

export interface PlatformRecord {
  _id: string
  businessId: string
  businessName?: string
  name: string
  email: string
  plan?: string
  billing?: string
  loginId?: string
  lastHeartbeatAt?: string
  createdAt: string
  payment?: { orderId?: string; paymentId?: string; amount?: number; currency?: string; status?: string; paidAt?: string }
}

export interface PlatformSummary {
  businesses: number
  paidBusinesses: number
  owners: number
  telecallers: number
  pendingOrders: number
  successfulPayments: number
  totals: { currency?: string; amount: number }[]
  recent: PlatformRecord[]
}

export interface PlatformHealth {
  checkedAt: string
  database: 'reachable' | 'unavailable'
  databaseLatencyMs: number | null
  queues: { emailPending: number; emailFailed: number; pushPending: number } | null
  uptimeSeconds: number
  memoryUsedBytes: number
  systemMemoryBytes: number
  integrations: { razorpay: boolean; webhook: boolean; smtp: boolean; firebase: boolean }
}

const platformUnavailable = 'The platform administration service is unavailable.'

export const api = {
  platformLogin: (email: string, password: string) => request<void>('/super-admin/login', platformUnavailable, { email, password }),
  platformLogout: () => request<void>('/super-admin/logout', platformUnavailable, {}),
  platformSession: () => request<void>('/super-admin/session', platformUnavailable),
  platformDashboard: () => request<PlatformSummary>('/super-admin/dashboard', platformUnavailable),
  platformHealth: () => request<PlatformHealth>('/super-admin/health', platformUnavailable),
  platformRecords: (section: PlatformSection, page: number) =>
    request<{ items: PlatformRecord[]; total: number; page: number; pageSize: number }>(
      '/super-admin/records/' + section + '?page=' + page, platformUnavailable),
  ownerReport: (days: number) => request<OwnerReport>('/owner/report?days=' + days, ownerUnavailable),
  logTelecallerCall: (leadId: string, outcome: string) =>
    request<void>('/telecaller/calls', 'Call logging is unavailable.', { leadId, outcome }),
  telecallerAnalytics: (id: string) => request<{
    totals: { calls: number; interested: number; notInterested: number; callAgain: number }
    callsToday: number
    dailyCallTarget: number | null
    daily: { date: string; calls: number }[]
  }>('/owner/telecallers/' + encodeURIComponent(id) + '/analytics', ownerUnavailable),
  saveDailyCallTarget: (id: string, target: number) =>
    request<void>('/owner/telecallers/' + encodeURIComponent(id) + '/analytics/target', ownerUnavailable, { target }),
  listLeads: (page: number, search = '', status = '') => request<{
    leads: (AssignedLead & { telecallerName?: string })[]; total: number; pageSize: number
  }>('/owner/leads?' + new URLSearchParams({ page: String(page), search, status }), ownerUnavailable),
  addLeads: (leads: LeadInput[], assignment: LeadAssignment) =>
    request<{ created: number }>('/owner/leads', ownerUnavailable, { leads, ...assignment }),
  listTelecallers: () => request<TelecallerSummary[]>('/owner/telecallers', ownerUnavailable),
  addTelecaller: (details: { name: string; email: string; mobile: string }) =>
    request<TelecallerSummary & { loginId: string; password: string; invite: TelecallerInvite }>('/owner/telecallers', ownerUnavailable, details),
  telecallerLogin: (details: { identifier: string; password: string }) =>
    request<void>('/telecaller/login', 'Telecaller sign-in is unavailable.', details),
  telecallerWorkspace: () =>
    request<{ loginId: string; name: string; email: string; businessId: string; leads: AssignedLead[] }>('/telecaller/workspace', 'The telecaller workspace is unavailable.'),
  telecallerLogout: () => request<void>('/telecaller/logout', 'Telecaller sign-out is unavailable.', {}),
  getTelecaller: (id: string) =>
    request<Telecaller & { leads: AssignedLead[] }>('/owner/telecallers/' + encodeURIComponent(id), ownerUnavailable),
  addAssignedLead: (id: string, lead: LeadInput & Pick<AssignedLead, 'status' | 'followUpAt'>) =>
    request<AssignedLead>('/owner/telecallers/' + encodeURIComponent(id) + '/leads', ownerUnavailable, lead),
  createOnboarding: (details: BusinessDetails & (PlanSelection | { plan?: never; billing?: never })) =>
    request<{ saved: boolean; businessId: string }>('/onboarding', 'The onboarding service is unavailable.', details),
  createPaymentOrder: (details: BusinessDetails & PlanSelection & { billingAddress: string }) =>
    request<CheckoutOrder>('/payments/orders', paymentUnavailable, details),
  verifyPayment: (proof: PaymentProof) =>
    request<OwnerCredentials>('/payments/verify', paymentUnavailable, proof),
  ownerLogin: (details: { identifier: string; password: string }) =>
    request<OwnerWorkspace>('/owner/login', ownerUnavailable, details),
  invoiceProfile: () => request<Partial<InvoiceProfile>>('/super-admin/invoice-profile', platformUnavailable),
  saveInvoiceProfile: (details: InvoiceProfile) => request<InvoiceProfile>('/super-admin/invoice-profile', platformUnavailable, details),
  platformInvoice: (id: string) => request<Invoice>('/super-admin/invoices/' + encodeURIComponent(id), platformUnavailable),
  ownerInvoice: (id: string) => request<Invoice>('/owner/invoices/' + encodeURIComponent(id), ownerUnavailable),
  ownerPayments: () => request<{ payments: Invoice[]; billingAddress?: string }>('/owner/payments', ownerUnavailable),
  subscriptionOrder: (details: PlanSelection & { billingAddress: string }) =>
    request<CheckoutOrder>('/owner/subscription/orders', paymentUnavailable, details),
  verifySubscription: (proof: PaymentProof) =>
    request<OwnerWorkspace>('/owner/subscription/verify', paymentUnavailable, proof),
  ownerDashboard: () => request<OwnerWorkspace>('/owner/dashboard', ownerUnavailable),
  changeOwnerPassword: (details: { currentPassword: string; newPassword: string }) =>
    request<void>('/owner/password', ownerUnavailable, details),
  ownerLogout: () => request<void>('/owner/logout', ownerUnavailable, {}),
}
