import { Resend } from 'resend'
import { render } from '@react-email/render'
import PackageReceivedEmail from '@/emails/package-received'
import PackageDeliveredEmail from '@/emails/package-delivered'

const resend = new Resend(process.env.RESEND_API_KEY)

const FROM_EMAIL = 'Moriva <noreply@moriva.com.br>'

export async function sendPackageReceivedEmail({
  to,
  recipientName,
  recipientUnit,
  carrier,
  trackingCode,
  photoUrl,
  receivedAt,
}: {
  to: string
  recipientName: string
  recipientUnit: string
  carrier?: string
  trackingCode?: string
  photoUrl?: string
  receivedAt: string
}) {
  try {
    const html = await render(
      PackageReceivedEmail({
        recipientName,
        recipientUnit,
        carrier,
        trackingCode,
        photoUrl,
        receivedAt,
      })
    )

    const { data, error } = await resend.emails.send({
      from: FROM_EMAIL,
      to,
      subject: `📦 Nova encomenda recebida - ${recipientName}`,
      html,
    })

    if (error) {
      console.error('Error sending package received email:', error)
      return { success: false, error: error.message }
    }

    return { success: true, data }
  } catch (error: any) {
    console.error('Error sending package received email:', error)
    return { success: false, error: error.message }
  }
}

export async function sendPackageDeliveredEmail({
  to,
  recipientName,
  recipientUnit,
  pickedUpBy,
  deliveredAt,
}: {
  to: string
  recipientName: string
  recipientUnit: string
  pickedUpBy: string
  deliveredAt: string
}) {
  try {
    const html = await render(
      PackageDeliveredEmail({
        recipientName,
        recipientUnit,
        pickedUpBy,
        deliveredAt,
      })
    )

    const { data, error } = await resend.emails.send({
      from: FROM_EMAIL,
      to,
      subject: `✅ Encomenda entregue - ${recipientName}`,
      html,
    })

    if (error) {
      console.error('Error sending package delivered email:', error)
      return { success: false, error: error.message }
    }

    return { success: true, data }
  } catch (error: any) {
    console.error('Error sending package delivered email:', error)
    return { success: false, error: error.message }
  }
}

