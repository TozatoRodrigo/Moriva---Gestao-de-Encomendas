import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card'
import { Badge } from '@/components/ui/badge'
import { CheckoutButton } from '@/components/stripe/CheckoutButton'
import { Check } from 'lucide-react'
import Link from 'next/link'

export default function PricingPage() {
  const plans = [
    {
      name: 'Free',
      price: 0,
      description: 'Perfeito para começar',
      features: [
        'Até 50 unidades',
        '100 encomendas/mês',
        'Registro manual',
        'Upload de fotos',
        'Notificações email',
        '1 GB armazenamento',
        'Histórico de 30 dias',
      ],
      cta: 'Começar grátis',
      href: '/auth/register',
    },
    {
      name: 'Pro',
      price: 299,
      description: 'Para condomínios médios',
      popular: true,
      features: [
        'Tudo do Free +',
        'Até 200 unidades',
        '1.000 encomendas/mês',
        '🤖 OCR Auto-preenchimento',
        '🔐 QR Code dinâmico',
        '📱 Push notifications',
        '💬 WhatsApp e SMS',
        '📊 Analytics avançado',
        '🔌 Acesso API',
        '10 GB armazenamento',
        'Histórico ilimitado',
      ],
      plan: 'pro' as const,
    },
    {
      name: 'Enterprise',
      price: 999,
      description: 'Para administradoras',
      features: [
        'Tudo do Pro +',
        'Unidades ilimitadas',
        'Encomendas ilimitadas',
        '🏢 Múltiplos condomínios',
        '🎨 White label',
        '🔗 Integração ERP',
        '📦 IoT Smart Lockers',
        '🔐 Auditoria blockchain',
        '👨‍💼 Suporte dedicado 24/7',
        '✅ SLA 99.9%',
        'Armazenamento ilimitado',
      ],
      plan: 'enterprise' as const,
    },
  ]

  return (
    <div className="min-h-screen bg-gradient-to-b from-indigo-50 via-white to-white">
      {/* Header */}
      <header className="border-b bg-white/80 backdrop-blur-sm sticky top-0 z-50">
        <nav className="container mx-auto px-4 h-16 flex items-center justify-between">
          <Link href="/" className="font-bold text-xl text-gray-900">
            Moriva
          </Link>
          <Link
            href="/auth/login"
            className="text-sm text-gray-600 hover:text-gray-900"
          >
            Entrar
          </Link>
        </nav>
      </header>

      {/* Hero */}
      <section className="container mx-auto px-4 pt-20 pb-16 text-center">
        <h1 className="text-4xl md:text-5xl font-bold text-gray-900 mb-4">
          Planos simples e transparentes
        </h1>
        <p className="text-xl text-gray-600 mb-8">
          Escolha o plano ideal para o seu condomínio
        </p>
        <p className="text-sm text-gray-500">
          ✨ 14 dias de teste grátis em todos os planos pagos
        </p>
      </section>

      {/* Pricing Cards */}
      <section className="container mx-auto px-4 pb-20">
        <div className="grid md:grid-cols-3 gap-8 max-w-6xl mx-auto">
          {plans.map((plan) => (
            <Card
              key={plan.name}
              className={`relative ${
                plan.popular
                  ? 'border-2 border-indigo-600 shadow-xl'
                  : ''
              }`}
            >
              {plan.popular && (
                <Badge className="absolute -top-3 left-1/2 -translate-x-1/2">
                  Mais popular
                </Badge>
              )}
              
              <CardHeader>
                <CardTitle className="text-2xl">{plan.name}</CardTitle>
                <CardDescription>{plan.description}</CardDescription>
                <div className="pt-4">
                  <span className="text-4xl font-bold">
                    R$ {plan.price}
                  </span>
                  <span className="text-gray-600">/mês</span>
                </div>
              </CardHeader>

              <CardContent className="space-y-6">
                <ul className="space-y-3">
                  {plan.features.map((feature) => (
                    <li key={feature} className="flex items-start gap-3">
                      <Check className="w-5 h-5 text-green-600 flex-shrink-0 mt-0.5" />
                      <span className="text-sm text-gray-600">{feature}</span>
                    </li>
                  ))}
                </ul>

                {plan.plan ? (
                  <CheckoutButton
                    plan={plan.plan}
                    interval="monthly"
                    className="w-full"
                  >
                    Começar teste grátis
                  </CheckoutButton>
                ) : (
                  <Link href={plan.href!}>
                    <button className="w-full px-4 py-2 border border-gray-300 rounded-lg hover:bg-gray-50 transition-colors font-medium">
                      {plan.cta}
                    </button>
                  </Link>
                )}
              </CardContent>
            </Card>
          ))}
        </div>
      </section>

      {/* FAQ */}
      <section className="bg-gray-50 py-20">
        <div className="container mx-auto px-4 max-w-4xl">
          <h2 className="text-3xl font-bold text-center mb-12">
            Perguntas frequentes
          </h2>
          
          <div className="space-y-6">
            <div>
              <h3 className="font-semibold mb-2">Posso trocar de plano a qualquer momento?</h3>
              <p className="text-gray-600">
                Sim! Você pode fazer upgrade ou downgrade do seu plano a qualquer momento.
                O valor é ajustado proporcionalmente.
              </p>
            </div>

            <div>
              <h3 className="font-semibold mb-2">Como funciona o teste grátis?</h3>
              <p className="text-gray-600">
                Você tem 14 dias para testar todos os recursos premium sem pagar nada.
                Não pedimos cartão de crédito para começar.
              </p>
            </div>

            <div>
              <h3 className="font-semibold mb-2">Posso cancelar a qualquer momento?</h3>
              <p className="text-gray-600">
                Sim! Não há fidelidade. Você pode cancelar sua assinatura a qualquer momento
                e continuará tendo acesso até o final do período pago.
              </p>
            </div>
          </div>
        </div>
      </section>

      {/* Footer */}
      <footer className="border-t bg-white py-12">
        <div className="container mx-auto px-4 text-center text-gray-600">
          <p>&copy; 2024 Moriva. Todos os direitos reservados.</p>
        </div>
      </footer>
    </div>
  )
}

