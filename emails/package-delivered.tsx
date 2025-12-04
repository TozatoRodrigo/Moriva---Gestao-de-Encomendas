import {
  Body,
  Container,
  Head,
  Heading,
  Html,
  Preview,
  Section,
  Text,
} from '@react-email/components'

interface PackageDeliveredEmailProps {
  recipientName: string
  recipientUnit: string
  pickedUpBy: string
  deliveredAt: string
}

export default function PackageDeliveredEmail({
  recipientName,
  recipientUnit,
  pickedUpBy,
  deliveredAt,
}: PackageDeliveredEmailProps) {
  return (
    <Html>
      <Head />
      <Preview>Encomenda entregue - {recipientName}</Preview>
      <Body style={main}>
        <Container style={container}>
          {/* Header */}
          <Section style={header}>
            <Heading style={heading}>✅ Encomenda Entregue</Heading>
          </Section>

          {/* Content */}
          <Section style={content}>
            <Text style={paragraph}>Olá, {recipientName}!</Text>
            
            <Text style={paragraph}>
              Confirmamos que sua encomenda foi retirada da portaria.
            </Text>

            {/* Delivery Info */}
            <Section style={infoBox}>
              <Text style={infoLabel}>Destinatário:</Text>
              <Text style={infoValue}>{recipientName}</Text>

              <Text style={infoLabel}>Apartamento/Casa:</Text>
              <Text style={infoValue}>{recipientUnit}</Text>

              <Text style={infoLabel}>Retirado por:</Text>
              <Text style={infoValue}>{pickedUpBy}</Text>

              <Text style={infoLabel}>Data/Hora da Retirada:</Text>
              <Text style={infoValue}>{new Date(deliveredAt).toLocaleString('pt-BR')}</Text>
            </Section>

            <Text style={successMessage}>
              🎉 Sua encomenda foi entregue com sucesso!
            </Text>

            <Text style={footer}>
              Se você não retirou esta encomenda ou não autorizou a retirada, 
              entre em contato imediatamente com a administração do condomínio.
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
  backgroundColor: '#10b981',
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

const successMessage = {
  fontSize: '18px',
  color: '#10b981',
  fontWeight: '600',
  textAlign: 'center' as const,
  padding: '16px',
  backgroundColor: '#d1fae5',
  borderRadius: '8px',
  margin: '24px 0',
}

const footer = {
  fontSize: '14px',
  color: '#6b7280',
  marginTop: '32px',
  padding: '16px',
  backgroundColor: '#fef3c7',
  borderRadius: '8px',
  border: '1px solid #fcd34d',
}

const signature = {
  fontSize: '14px',
  color: '#4b5563',
  marginTop: '24px',
}

