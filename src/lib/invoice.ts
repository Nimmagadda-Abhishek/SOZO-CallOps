import type { Invoice } from './api'

export const invoiceMoney = (amount = 0, currency = 'INR') =>
  currency + ' ' + (amount / 100).toLocaleString('en-IN', { minimumFractionDigits: 2, maximumFractionDigits: 2 })

function loadImage(src?: string): Promise<HTMLImageElement | undefined> {
  if (!src) return Promise.resolve(undefined)
  return new Promise((resolve) => {
    const image = new Image()
    image.onload = () => resolve(image)
    image.onerror = () => resolve(undefined)
    image.src = src
  })
}

function imagePdf(image: Uint8Array, width: number, height: number) {
  const encoder = new TextEncoder()
  const parts: BlobPart[] = []
  const offsets = [0]
  let length = 0
  function append(value: string | Uint8Array) {
    const bytes = typeof value === 'string' ? encoder.encode(value) : value
    parts.push(new Uint8Array(bytes).buffer)
    length += bytes.length
  }
  function object(number: number, value: string, stream?: Uint8Array) {
    offsets.push(length)
    append(number + ' 0 obj\n' + value)
    if (stream) {
      append('\nstream\n')
      append(stream)
      append('\nendstream')
    }
    append('\nendobj\n')
  }
  append('%PDF-1.4\n')
  object(1, '<< /Type /Catalog /Pages 2 0 R >>')
  object(2, '<< /Type /Pages /Kids [3 0 R] /Count 1 >>')
  object(3, '<< /Type /Page /Parent 2 0 R /MediaBox [0 0 595 842] /Resources << /XObject << /Im0 4 0 R >> >> /Contents 5 0 R >>')
  object(4, '<< /Type /XObject /Subtype /Image /Width ' + width + ' /Height ' + height +
    ' /ColorSpace /DeviceRGB /BitsPerComponent 8 /Filter /DCTDecode /Length ' + image.length + ' >>', image)
  const drawing = encoder.encode('q 595 0 0 842 0 0 cm /Im0 Do Q')
  object(5, '<< /Length ' + drawing.length + ' >>', drawing)
  const xref = length
  append('xref\n0 6\n0000000000 65535 f \n')
  for (const offset of offsets.slice(1)) append(String(offset).padStart(10, '0') + ' 00000 n \n')
  append('trailer\n<< /Size 6 /Root 1 0 R >>\nstartxref\n' + xref + '\n%%EOF\n')
  return new Blob(parts, { type: 'application/pdf' })
}

export async function downloadInvoice(invoice: Invoice) {
  const [logo, signature] = await Promise.all([loadImage(invoice.issuer?.logo), loadImage(invoice.issuer?.signature)])
  const canvas = document.createElement('canvas')
  canvas.width = 1190
  canvas.height = 1684
  const ctx = canvas.getContext('2d')
  if (!ctx) throw new Error('Could not prepare the PDF.')
  ctx.scale(2, 2)
  ctx.fillStyle = '#ffffff'
  ctx.fillRect(0, 0, 595, 842)
  ctx.fillStyle = '#202223'

  function text(value: string, x: number, y: number, size = 12, bold = false, right = false, width = 500) {
    ctx!.font = (bold ? '700 ' : '') + size + 'px Arial, sans-serif'
    ctx!.textAlign = right ? 'right' : 'left'
    ctx!.fillText(value, x, y, width)
  }

  function paragraph(value: string, x: number, y: number, max: number) {
    ctx!.font = '12px Arial, sans-serif'
    for (const row of value.split(/\r?\n/)) {
      let line = ''
      for (const word of row.split(/\s+/)) {
        const next = (line + ' ' + word).trim()
        if (line && ctx!.measureText(next).width > max) {
          text(line, x, y, 12, false, false, max)
          y += 15
          line = word
        } else line = next
      }
      if (line) {
        text(line, x, y, 12, false, false, max)
        y += 15
      }
    }
    return y
  }

  function picture(image: HTMLImageElement | undefined, x: number, y: number, w: number, h: number) {
    if (!image) return
    const scale = Math.min(w / image.width, h / image.height)
    ctx!.drawImage(image, x, y, image.width * scale, image.height * scale)
  }

  picture(logo, 58, 45, 145, 54)
  if (!logo) text(invoice.issuer?.companyName ?? 'SOZO CallOps', 58, 67, 16, true, false, 220)
  text('NO. ' + invoice.invoiceNumber, 537, 67, 12, false, true)
  text(invoice.legacy ? 'PAYMENT RECEIPT' : 'INVOICE', 58, 163, invoice.legacy ? 42 : 58, true)
  const date = invoice.paidAt ? new Intl.DateTimeFormat('en-IN', { dateStyle: 'long', timeZone: 'Asia/Kolkata' }).format(new Date(invoice.paidAt)) : 'Unavailable'
  text('Date   ' + date, 58, 207, 13)
  text('Billed to', 58, 245, 13, true)
  text('From', 329, 245, 13, true)
  const customerY = paragraph([invoice.businessName, invoice.billingAddress, invoice.email].filter(Boolean).join('\n'), 58, 264, 208)
  const issuer = invoice.issuer
  const issuerY = paragraph([issuer?.companyName ?? 'SOZO CallOps', issuer?.address, issuer?.email,
    issuer?.taxId && 'Tax ID ' + issuer.taxId].filter(Boolean).join('\n'), 329, 264, 208)
  const row = Math.max(customerY, issuerY) + 22
  ctx.fillStyle = '#e7e7e8'
  ctx.fillRect(58, row, 479, 31)
  ctx.fillStyle = '#202223'
  text('Item', 69, row + 20)
  text('Quantity', 331, row + 20, 12, false, true)
  text('Price', 418, row + 20, 12, false, true)
  text('Amount', 525, row + 20, 12, false, true)
  text(invoice.plan + ' · ' + invoice.billing, 69, row + 57, 12, false, false, 220)
  text('1', 331, row + 57, 12, false, true)
  text(invoiceMoney(invoice.subtotal ?? invoice.amount, invoice.currency), 418, row + 57, 12, false, true)
  text(invoiceMoney(invoice.subtotal ?? invoice.amount, invoice.currency), 525, row + 57, 12, false, true)
  if (invoice.tax !== undefined) {
    text('Tax', 418, row + 81, 12, false, true)
    text(invoiceMoney(invoice.tax, invoice.currency), 525, row + 81, 12, false, true)
  }
  ctx.fillStyle = '#dededf'
  ctx.fillRect(58, row + 94, 479, 1)
  ctx.fillRect(58, row + 129, 479, 1)
  ctx.fillStyle = '#202223'
  text('Total paid', 418, row + 116, 13, true, true)
  text(invoiceMoney(invoice.amount, invoice.currency), 525, row + 116, 13, true, true)
  text('Payment method   Razorpay', 58, row + 157, 12, true)
  text('Reference   ' + invoice.paymentId, 58, row + 176)
  if (issuer?.note) paragraph(issuer.note, 58, row + 198, 320)
  if (signature) {
    picture(signature, 414, row + 146, 120, 42)
    text('Authorized signature', 414, row + 204, 10)
  }

  ctx.fillStyle = '#d0d2d3'
  ctx.beginPath()
  ctx.moveTo(0, 745)
  ctx.bezierCurveTo(267, 711, 265, 843, 595, 792)
  ctx.lineTo(595, 842)
  ctx.lineTo(0, 842)
  ctx.fill()
  ctx.fillStyle = '#404344'
  ctx.beginPath()
  ctx.moveTo(27, 842)
  ctx.bezierCurveTo(258, 665, 459, 846, 595, 715)
  ctx.lineTo(595, 842)
  ctx.fill()

  const jpeg = await new Promise<Blob | null>((resolve) => canvas.toBlob(resolve, 'image/jpeg', 0.94))
  if (!jpeg) throw new Error('Could not render the PDF.')
  const pdf = imagePdf(new Uint8Array(await jpeg.arrayBuffer()), canvas.width, canvas.height)
  const url = URL.createObjectURL(pdf)
  const link = document.createElement('a')
  link.href = url
  link.download = (invoice.legacy ? 'receipt-' : 'invoice-') + invoice.invoiceNumber + '.pdf'
  link.click()
  window.setTimeout(() => URL.revokeObjectURL(url), 60000)
}
