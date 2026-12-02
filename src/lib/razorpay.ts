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

type Checkout = new (options: {
  key: string
  order_id: string
  amount: number
  currency: string
  name: string
  prefill: { name: string; email: string; contact: string }
  handler: (proof: PaymentProof) => void
  modal: { ondismiss: () => void }
}) => { open: () => void }

const browser = window as Window & { Razorpay?: Checkout }
let loading: Promise<Checkout> | undefined

export function loadCheckout(): Promise<Checkout> {
  if (browser.Razorpay) return Promise.resolve(browser.Razorpay)
  loading ??= new Promise<Checkout>((resolve, reject) => {
    const script = document.createElement('script')
    script.src = 'https://checkout.razorpay.com/v1/checkout.js'
    script.async = true
    script.onload = () => browser.Razorpay ? resolve(browser.Razorpay) : reject(new Error('Checkout failed to load.'))
    script.onerror = () => reject(new Error('Checkout failed to load.'))
    document.head.appendChild(script)
  }).catch((error: unknown) => {
    loading = undefined
    throw error
  })
  return loading
}

export async function paymentRequest<T>(endpoint: string, body: unknown): Promise<T> {
  const response = await fetch('/api/payments/' + endpoint, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(body),
  })
  const result = await response.json().catch(() => null)
  if (!response.ok || !result) {
    throw new Error(result?.error ?? 'Payment service is unavailable. Try again.')
  }
  return result
}
