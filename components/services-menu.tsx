"use client"

import { useState } from "react"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { 
  Droplet, 
  Zap, 
  Phone, 
  Wifi, 
  Car, 
  Home, 
  CreditCard, 
  School,
  ArrowRight,
  Banknote
} from "lucide-react"
import { WaterPaymentFlow } from "@/components/water-payment-flow"

type Service = {
  id: string
  name: string
  icon: React.ComponentType<{ className?: string }>
  description: string
  available: boolean
  color: string
}

const services: Service[] = [
  {
    id: "water",
    name: "Agua Potable",
    icon: Droplet,
    description: "EPMAPS, EMAPAG, ETAPA y más",
    available: true,
    color: "bg-blue-500"
  },
  {
    id: "electricity", 
    name: "Energía Eléctrica",
    icon: Zap,
    description: "EEQ, CNEL, CENTROSUR",
    available: false,
    color: "bg-yellow-500"
  },
  {
    id: "phone",
    name: "Telefonía Fija",
    icon: Phone,
    description: "CNT, Netlife, Puntonet",
    available: false,
    color: "bg-green-500"
  },
  {
    id: "internet",
    name: "Internet y TV",
    icon: Wifi,
    description: "Netlife, CNT, Claro",
    available: false,
    color: "bg-purple-500"
  },
  {
    id: "gas",
    name: "Gas Doméstico",
    icon: Home,
    description: "Empresas distribuidoras",
    available: false,
    color: "bg-orange-500"
  },
  {
    id: "vehicle",
    name: "Matrícula Vehicular",
    icon: Car,
    description: "ANT, Municipios",
    available: false,
    color: "bg-red-500"
  },
  {
    id: "education",
    name: "Educación",
    icon: School,
    description: "Universidades, Colegios",
    available: false,
    color: "bg-indigo-500"
  },
  {
    id: "taxes",
    name: "Impuestos",
    icon: Banknote,
    description: "SRI, Municipios",
    available: false,
    color: "bg-gray-600"
  }
]

export function ServicesMenu() {
  const [selectedService, setSelectedService] = useState<string | null>(null)

  const handleServiceClick = (serviceId: string) => {
    if (serviceId === "water") {
      setSelectedService("water")
    }
    // Para otros servicios (estáticos)
    // Aquí puedes mostrar un modal o mensaje de "Próximamente"
  }

  const handleBackToMenu = () => {
    setSelectedService(null)
  }

  // Si se selecciona agua, mostrar el flujo de pago
  if (selectedService === "water") {
    return <WaterPaymentFlow onBack={handleBackToMenu} />
  }

  return (
    <div className="min-h-screen bg-gradient-to-b from-primary/20 to-background pb-safe">
      {/* Header */}
      <header className="bg-primary shadow-sm sticky top-0 z-10">
        <div className="max-w-4xl mx-auto px-3 sm:px-4 py-3 sm:py-4">
          <div className="flex items-center gap-2 sm:gap-3">
            <div className="bg-foreground/10 p-2 rounded-full">
              <CreditCard className="h-5 w-5 sm:h-6 sm:w-6 text-foreground" />
            </div>
            <div>
              <h1 className="text-lg sm:text-xl font-bold text-foreground">Pagar Servicios</h1>
              <p className="text-xs sm:text-sm text-foreground/80">Banco Pichincha</p>
            </div>
          </div>
        </div>
      </header>

      {/* Services Grid */}
      <div className="max-w-4xl mx-auto px-3 sm:px-4 py-4 sm:py-6 md:py-8">
        <Card className="border border-border shadow-lg">
          <CardHeader className="space-y-1 px-4 sm:px-6 py-4 sm:py-6">
            <CardTitle className="text-xl sm:text-2xl text-foreground">Selecciona un servicio</CardTitle>
            <p className="text-muted-foreground text-sm sm:text-base">
              Elige el tipo de servicio que deseas pagar
            </p>
          </CardHeader>
          <CardContent className="px-4 sm:px-6 pb-6">
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3 sm:gap-4">
              {services.map((service) => {
                const Icon = service.icon
                return (
                  <Button
                    key={service.id}
                    onClick={() => handleServiceClick(service.id)}
                    disabled={!service.available}
                    variant="ghost"
                    className={`h-auto p-4 sm:p-6 flex flex-col items-center gap-3 border border-border rounded-xl transition-all hover:shadow-md ${
                      service.available 
                        ? "hover:bg-secondary/80 hover:border-primary/50" 
                        : "opacity-60 cursor-not-allowed"
                    }`}
                  >
                    <div className={`${service.color} p-3 rounded-full ${service.available ? '' : 'grayscale'}`}>
                      <Icon className="h-6 w-6 text-white" />
                    </div>
                    <div className="text-center space-y-1">
                      <h3 className="font-semibold text-sm sm:text-base text-foreground">
                        {service.name}
                      </h3>
                      <p className="text-xs text-muted-foreground leading-tight">
                        {service.description}
                      </p>
                      {!service.available && (
                        <div className="text-xs text-muted-foreground font-medium mt-2">
                          Próximamente
                        </div>
                      )}
                    </div>
                  </Button>
                )
              })}
            </div>

            {/* Info adicional */}
            <div className="mt-6 p-4 bg-primary/10 rounded-xl border border-primary/20">
              <div className="flex items-start gap-3">
                <div className="bg-primary/20 p-2 rounded-full mt-0.5">
                  <Droplet className="h-4 w-4 text-primary" />
                </div>
                <div>
                  <h4 className="font-semibold text-foreground text-sm sm:text-base">
                    ¡Pago de agua disponible!
                  </h4>
                  <p className="text-xs sm:text-sm text-muted-foreground mt-1">
                    Con geolocalización automática para encontrar tu proveedor más cercano
                  </p>
                </div>
              </div>
            </div>
          </CardContent>
        </Card>
      </div>
    </div>
  )
}