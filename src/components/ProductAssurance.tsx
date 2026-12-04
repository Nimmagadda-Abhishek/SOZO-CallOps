import { ClipboardCheck, CreditCard, LifeBuoy } from 'lucide-react'
import { Link } from 'react-router-dom'
import { company } from '../config/site'

export function ProductAssurance() {
  return (
    <section aria-label="Product and billing information" className="border-b border-line bg-mist">
      <ul className="mx-auto grid max-w-[1280px] gap-5 px-5 py-6 md:grid-cols-3 lg:px-8">
        <li className="flex gap-3 text-sm">
          <ClipboardCheck size={20} className="mt-0.5 shrink-0 text-teal" aria-hidden="true" />
          <div><p className="font-bold">Separate workspace access</p><p className="mt-0.5 text-slate-600">Distinct owner and telecaller sign-ins.</p></div>
        </li>
        <li className="flex gap-3 text-sm">
          <CreditCard size={20} className="mt-0.5 shrink-0 text-teal" aria-hidden="true" />
          <div><p className="font-bold">Razorpay checkout</p><Link className="mt-0.5 inline-block text-blue hover:underline" to="/refund-policy">Read the refund policy</Link></div>
        </li>
        <li className="flex gap-3 text-sm">
          <LifeBuoy size={20} className="mt-0.5 shrink-0 text-teal" aria-hidden="true" />
          <div><p className="font-bold">{company.legalName}</p><Link className="mt-0.5 inline-block text-blue hover:underline" to="/contact">Contact the team</Link></div>
        </li>
      </ul>
    </section>
  )
}
