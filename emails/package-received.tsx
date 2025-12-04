import {
  Body,
  Container,
  Head,
  Heading,
  Html,
  Img,
  Preview,
  Section,
  Text,
  Button,
} from '@react-email/components'

interface PackageReceivedEmailProps {
  recipientName: string
  recipientUnit: string
  carrier?: string
  trackingCode?: string
  photoUrl?: string
  receivedAt: string
}

export default function PackageReceivedEmail({
  recipientName,
  recipientUnit,
  carrier,
  trackingCode,
  photoUrl,
  receivedAt,
}: PackageReceivedEmailProps) {
  return (
    <Html>
      <Head />
      <Preview>Nova encomenda recebida para {recipientName}</Preview>
      <Body style={main}>
        <Container style={container}>
          {/* Header */}
          <Section style={header}>
            <Heading style={heading}>📦 Encomenda Recebida!</Heading>
          </Section>

          {/* Content */}
          <Section style={content}>
            <Text style={paragraph}>Olá, {recipientName}!</Text>
            
            <Text style={paragraph}>
              Sua encomenda foi recebida na portaria e está disponível para retirada.
            </Text>

            {/* Package Info */}
            <Section style={infoBox}>
              <Text style={infoLabel}>Destinatário:</Text>
              <Text style={infoValue}>{recipientName}</Text>

              <Text style={infoLabel}>Apartamento/Casa:</Text>
              <Text style={infoValue}>{recipientUnit}</Text>

              {carrier && (
                <>
                  <Text style={infoLabel}>Transportadora:</Text>
                  <Text style={infoValue}>{carrier}</Text>
                </>
              )}

              {trackingCode && (
                <>
                  <Text style={infoLabel}>Código de Rastreio:</Text>
                  <Text style={infoValue}>{trackingCode}</Text>
                </>
              )}

              <Text style={infoLabel}>Recebida em:</Text>
              <Text style={infoValue}>{new Date(receivedAt).toLocaleString('pt-BR')}</Text>
            </Section>

            {/* Photo */}
            {photoUrl && (
              <Section style={photoSection}>
                <Img
                  src={photoUrl}
                  alt="Foto da encomenda"
                  style={photo}
                />
              </Section>
            )}

            {/* CTA */}
            <Section style={buttonSection}>
              <Button style={button} href={process.env.NEXT_PUBLIC_APP_URL || 'http://localhost:3000'}>
                Ver no App
              </Button>
            </Section>

            <Text style={footer}>
              Por favor, retire sua encomenda na portaria o mais breve possível.
            </Text>

            <Text style={signature}>
              Atenciosamente,<br />
              Equipe Moriva
            </Text>
          </Section>
        </Container>
      </Body>
    </Html>
  )
}

// Styles
const main = {
  backgroundColor: '#f6f9fc',
  fontFamily: '-apple-system,BlinkMacSystemFont,"Segoe UI",Roboto,"Helvetica Neue",Ubuntu,sans-serif',
}

const container = {
  backgroundColor: '#ffffff',
  margin: '0 auto',
  padding: '20px 0 48px',
  marginBottom: '64px',
  maxWidth: '600px',
}

const header = {
  padding: '32px 20px',
  backgroundColor: '#6366f1',
}

const heading = {
  fontSize: '28px',
  fontWeight: 'bold',
  color: '#ffffff',
  textAlign: 'center' as const,
  margin: '0',
}

const content = {
  padding: '0 20px',
}

const paragraph = {
  fontSize: '16px',
  lineHeight: '26px',
  color: '#4b5563',
}

const infoBox = {
  backgroundColor: '#f9fafb',
  border: '1px solid #e5e7eb',
  borderRadius: '8px',
  padding: '20px',
  margin: '24px 0',
}

const infoLabel = {
  fontSize: '12px',
  color: '#6b7280',
  textTransform: 'uppercase' as const,
  fontWeight: '600',
  marginBottom: '4px',
  marginTop: '12px',
}

const infoValue = {
  fontSize: '16px',
  color: '#1f2937',
  marginTop: '0',
  marginBottom: '0',
}

const photoSection = {
  margin: '24px 0',
  textAlign: 'center' as const,
}

const photo = {
  maxWidth: '100%',
  height: 'auto',
  borderRadius: '8px',
  border: '1px solid #e5e7eb',
}

const buttonSection = {
  textAlign: 'center' as const,
  margin: '32px 0',
}

const button = {
  backgroundColor: '#6366f1',
  borderRadius: '8px',
  color: '#fff',
  fontSize: '16px',
  fontWeight: 'bold',
  textDecoration: 'none',
  textAlign: 'center' as const,
  display: 'inline-block',
  padding: '12px 32px',
}

const footer = {
  fontSize: '14px',
  color: '#6b7280',
  marginTop: '32px',
}

const signature = {
  fontSize: '14px',
  color: '#4b5563',
  marginTop: '24px',
}

