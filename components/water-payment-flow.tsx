"use client"

import { useState, useMemo, useEffect } from "react"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select"
import { Droplet, ArrowLeft, CheckCircle2, AlertCircle, Search, MapPin, Loader2, Navigation } from "lucide-react"
import { Alert, AlertDescription } from "@/components/ui/alert"
import { useGeolocation } from "@/hooks/use-geolocation"

type Step = "select-provider" | "enter-details" | "review" | "confirmation"

interface WaterProvider {
  id: string
  name: string
  city: string
  coordinates: { lat: number; lng: number }
  distance?: number
}

const waterProviders = [
  { 
    id: "epmaps", 
    name: "EPMAPS - Empresa Pública Metropolitana de Agua Potable y Saneamiento - Quito",
    city: "Quito",
    coordinates: { lat: -0.1807, lng: -78.4678 }
  },
  { 
    id: "emapag", 
    name: "EMAPAG - Empresa Municipal de Agua Potable y Alcantarillado de Guayaquil",
    city: "Guayaquil", 
    coordinates: { lat: -2.1894, lng: -79.8890 }
  },
  {
    id: "etapa",
    name: "ETAPA - Empresa Pública Municipal de Telecomunicaciones, Agua Potable y Alcantarillado - Cuenca",
    city: "Cuenca",
    coordinates: { lat: -2.9001, lng: -79.0059 }
  },
  { 
    id: "emapa", 
    name: "EMAPA - Empresa Municipal de Agua Potable y Alcantarillado de Ambato",
    city: "Ambato",
    coordinates: { lat: -1.2490, lng: -78.6067 }
  },
  { 
    id: "emapaq", 
    name: "EMAPA-Q - Empresa Municipal de Agua Potable y Alcantarillado de Quevedo",
    city: "Quevedo",
    coordinates: { lat: -1.0286, lng: -79.4631 }
  },
  { 
    id: "aguapen", 
    name: "AGUAPEN - Aguas de la Península - Salinas",
    city: "Salinas",
    coordinates: { lat: -2.2142, lng: -80.9558 }
  },
  { 
    id: "emapam", 
    name: "EMAPAM - Empresa Municipal de Agua Potable y Alcantarillado de Machala",
    city: "Machala",
    coordinates: { lat: -3.2581, lng: -79.9553 }
  },
  { 
    id: "emapast", 
    name: "EMAPA-ST - Empresa Municipal de Agua Potable y Alcantarillado de Santo Domingo",
    city: "Santo Domingo",
    coordinates: { lat: -0.2500, lng: -79.1750 }
  },
  { 
    id: "emapai", 
    name: "EMAPA-I - Empresa Municipal de Agua Potable y Alcantarillado de Ibarra",
    city: "Ibarra",
    coordinates: { lat: 0.3514, lng: -78.1225 }
  },
  { 
    id: "emapal", 
    name: "EMAPA-L - Empresa Municipal de Agua Potable y Alcantarillado de Loja",
    city: "Loja",
    coordinates: { lat: -3.9928, lng: -79.2042 }
  },
]

interface WaterPaymentFlowProps {
  onBack?: () => void
}

export function WaterPaymentFlow({ onBack }: WaterPaymentFlowProps = {}) {
  const [step, setStep] = useState<Step>("select-provider")
  const [provider, setProvider] = useState("")
  const [searchQuery, setSearchQuery] = useState("")
  const [accountNumber, setAccountNumber] = useState("")
  const [amount, setAmount] = useState("45.80")
  const [selectedAccount, setSelectedAccount] = useState("checking")
  const [loading, setLoading] = useState(false)

  const { 
    latitude, 
    longitude, 
    loading: locationLoading, 
    error: locationError, 
    getCurrentLocation, 
    calculateDistance, 
    isLocationAvailable 
  } = useGeolocation()
  
  // Estado para controlar la duración mínima de la animación
  const [showAnimation, setShowAnimation] = useState(false)
  const [animationTimer, setAnimationTimer] = useState<NodeJS.Timeout | null>(null)
  const [animationStep, setAnimationStep] = useState(0)
  const [animationStarted, setAnimationStarted] = useState(false)

  // Mensajes que van cambiando durante la animación
  const animationMessages = [
    "Detectando ubicación...",
    "Buscando proveedores cercanos...", 
    "Ordenando por proximidad..."
  ]

  // Filtrar y ordenar proveedores por proximidad y búsqueda
  const filteredProviders = useMemo((): WaterProvider[] => {
    let filtered = waterProviders.filter((p) => 
      p.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
      p.city.toLowerCase().includes(searchQuery.toLowerCase())
    )

    // Si tenemos ubicación, ordenar por distancia
    if (isLocationAvailable && latitude && longitude) {
      const providersWithDistance = filtered
        .map(provider => ({
          ...provider,
          distance: calculateDistance(
            latitude,
            longitude,
            provider.coordinates.lat,
            provider.coordinates.lng
          )
        }))
        .sort((a, b) => a.distance! - b.distance!)

      return providersWithDistance
    }

    return filtered
  }, [searchQuery, latitude, longitude, isLocationAvailable, calculateDistance])

  const handleProviderSelect = (providerId: string) => {
    setProvider(providerId)
  }

  // Sugerir automáticamente el proveedor más cercano cuando se obtiene la ubicación
  const handleLocationSuccess = () => {
    if (filteredProviders.length > 0 && !provider) {
      const closest = filteredProviders[0]
      setProvider(closest.id)
    }
  }

  // Ejecutar geolocalización automáticamente al cargar el componente
  useEffect(() => {
    console.log('🔄 useEffect ejecutado:', { 
      step, 
      showAnimation, 
      animationStarted,
      isLocationAvailable, 
      locationError 
    })
    
    // Solo ejecutar UNA SOLA VEZ cuando se carga el componente
    if (step === "select-provider" && !animationStarted) {
      console.log('🎬 INICIANDO animación por primera vez')
      
      // Marcar que ya iniciamos para evitar repetición
      setAnimationStarted(true)
      setShowAnimation(true)
      setAnimationStep(0)
      
      // Intentar obtener geolocalización
      getCurrentLocation()
      
      // Programar todos los cambios
      setTimeout(() => {
        console.log('📍 Paso 1: Buscando proveedores')
        setAnimationStep(1)
      }, 1000)
      
      setTimeout(() => {
        console.log('🔄 Paso 2: Ordenando por proximidad') 
        setAnimationStep(2)
      }, 2000)
      
      // GARANTIZAR que termine en 3 segundos - SIN IMPORTAR NADA
      setTimeout(() => {
        console.log('✅ TERMINANDO animación - FORZADO A LOS 3 SEGUNDOS')
        setShowAnimation(false)
        setAnimationStep(0)
      }, 3000)
    }
  }, [step, animationStarted]) // Depender también de animationStarted

  // Ocultar animación inmediatamente si hay error de permisos
  useEffect(() => {
    if (locationError && locationError.includes("denegado")) {
      console.log('❌ Permiso denegado - Ocultando animación inmediatamente')
      setShowAnimation(false)
      setAnimationStep(0)
    }
  }, [locationError])

  // Cleanup al desmontar componente
  useEffect(() => {
    return () => {
      if (animationTimer) {
        clearTimeout(animationTimer)
      }
    }
  }, [])

  // Ejecutar cuando la ubicación cambie
  useMemo(() => {
    if (isLocationAvailable && step === "select-provider") {
      handleLocationSuccess()
    }
  }, [isLocationAvailable, filteredProviders, provider, step])

  const handleContinue = () => {
    if (step === "select-provider" && provider) {
      setStep("enter-details")
    } else if (step === "enter-details" && accountNumber) {
      setStep("review")
    } else if (step === "review") {
      setLoading(true)
      setTimeout(() => {
        setLoading(false)
        setStep("confirmation")
      }, 2000)
    }
  }

  const handleBack = () => {
    if (step === "enter-details") {
      setStep("select-provider")
    } else if (step === "review") {
      setStep("enter-details")
    }
  }

  const handleNewPayment = () => {
    // Limpiar timer si existe
    if (animationTimer) {
      clearTimeout(animationTimer)
      setAnimationTimer(null)
    }
    
    // Reset completo de todos los estados
    setShowAnimation(false)
    setAnimationStep(0)
    setAnimationStarted(false) // Reset la flag también
    setStep("select-provider")
    setProvider("")
    setAccountNumber("")
    setAmount("45.80")
    setSearchQuery("")
    
    console.log('🔄 Reset completo - Nuevo pago')
  }

  const selectedProvider = waterProviders.find((p) => p.id === provider)

  return (
    <div className="min-h-screen bg-gradient-to-b from-primary/20 to-background pb-safe">
      <header className="bg-primary shadow-sm sticky top-0 z-10">
        <div className="max-w-2xl mx-auto px-3 sm:px-4 py-3 sm:py-4 flex items-center gap-2 sm:gap-3">
          {(step !== "select-provider" && step !== "confirmation") && (
            <Button
              variant="ghost"
              size="icon"
              onClick={handleBack}
              className="text-foreground hover:bg-foreground/10 rounded-full min-w-[44px] min-h-[44px]"
            >
              <ArrowLeft className="h-5 w-5 sm:h-6 sm:w-6" />
            </Button>
          )}
          {step === "select-provider" && onBack && (
            <Button
              variant="ghost"
              size="icon"
              onClick={onBack}
              className="text-foreground hover:bg-foreground/10 rounded-full min-w-[44px] min-h-[44px]"
            >
              <ArrowLeft className="h-5 w-5 sm:h-6 sm:w-6" />
            </Button>
          )}
          <div className="flex items-center gap-2 sm:gap-3">
            <div className="bg-foreground/10 p-2 rounded-full">
              <Droplet className="h-5 w-5 sm:h-6 sm:w-6 text-foreground" />
            </div>
            <h1 className="text-lg sm:text-xl font-bold text-foreground">Pago de Agua</h1>
          </div>
        </div>
      </header>

      <div className="max-w-2xl mx-auto px-3 sm:px-4 py-4 sm:py-6 md:py-8">
        {/* Step: Select Provider */}
        {step === "select-provider" && (
          <Card className="border border-border shadow-lg">
            <CardHeader className="space-y-1 px-4 sm:px-6 py-4 sm:py-6">
              <CardTitle className="text-xl sm:text-2xl text-foreground">Selecciona tu proveedor</CardTitle>
              <CardDescription className="text-muted-foreground text-sm sm:text-base">
                Busca y elige la empresa de agua potable de tu ciudad
              </CardDescription>
            </CardHeader>
            <CardContent className="space-y-4 sm:space-y-6 px-4 sm:px-6 pb-6">
              <div className="space-y-2 sm:space-y-3">
                <Label htmlFor="search" className="text-foreground font-medium text-sm sm:text-base">
                  Buscar proveedor
                </Label>
                <div className="flex gap-2">
                  <div className="relative flex-1">
                    <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 sm:h-5 sm:w-5 text-muted-foreground" />
                    <Input
                      id="search"
                      placeholder="Escribe el nombre o ciudad..."
                      value={searchQuery}
                      onChange={(e) => setSearchQuery(e.target.value)}
                      className="border border-border bg-card text-foreground h-11 sm:h-12 text-sm sm:text-base pl-9 sm:pl-10"
                    />
                  </div>
                  
                </div>
                {locationError && !showAnimation && (
                  <Alert className="border-destructive/50 bg-destructive/10">
                    <AlertCircle className="h-4 w-4 text-destructive" />
                    <AlertDescription className="text-destructive text-xs sm:text-sm">
                      {locationError}
                    </AlertDescription>
                  </Alert>
                )}
              </div>

              <div className="space-y-2 max-h-[50vh] sm:max-h-96 overflow-y-auto -mx-1 px-1">
                {showAnimation ? (
                  <div className="flex flex-col items-center justify-center py-16 space-y-8">
                    {/* Animación de radar con múltiples ondas */}
                    <div className="relative w-24 h-24">
                      {/* Ondas de radar */}
                      <div className="absolute inset-0 rounded-full border-2 border-primary/20 animate-ping"></div>
                      <div className="absolute inset-2 rounded-full border-2 border-primary/40 animate-ping animation-delay-100"></div>
                      <div className="absolute inset-4 rounded-full border-2 border-primary/60 animate-ping animation-delay-200"></div>
                      
                      {/* Centro con ícono */}
                      <div className="absolute inset-6 bg-gradient-to-br from-primary to-primary/80 rounded-full shadow-lg flex items-center justify-center">
                        <Navigation className="h-6 w-6 text-foreground animate-gentle-pulse" />
                      </div>
                      
                      {/* Punto brillante rotativo */}
                      <div className="absolute top-1 left-1/2 w-1 h-1 bg-primary rounded-full animate-spin transform -translate-x-1/2">
                        <div className="w-1 h-8 bg-gradient-to-b from-primary to-transparent"></div>
                      </div>
                    </div>
                    
                    {/* Texto principal */}
                    <div className="text-center space-y-3">
                      <div className="flex items-center justify-center gap-2">
                        <h3 className="text-xl font-semibold text-foreground transition-all duration-500">
                          {animationMessages[animationStep]}
                        </h3>
                        {/* Puntos de carga animados en línea */}
                      </div>
                      <div className="flex justify-center space-x-1">
                          <div className="w-1.5 h-1.5 bg-primary rounded-full animate-bounce"></div>
                          <div className="w-1.5 h-1.5 bg-primary rounded-full animate-bounce animation-delay-100"></div>
                          <div className="w-1.5 h-1.5 bg-primary rounded-full animate-bounce animation-delay-200"></div>
                        </div>
                      <p className="text-sm text-muted-foreground max-w-sm mx-auto leading-relaxed transition-opacity duration-500">
                        {animationStep === 0 && "Accediendo a tu ubicación actual"}
                        {animationStep === 1 && "Analizando proveedores en tu zona"}
                        {animationStep === 2 && "Organizando por distancia más cercana"}
                      </p>
                    </div>

                    {/* Barra de progreso animada */}
                    <div className="w-48 h-2 bg-gray-200 dark:bg-gray-700 rounded-full overflow-hidden">
                      <div 
                        className="h-full bg-gradient-to-r from-primary to-primary/80 rounded-full transition-all duration-300 ease-out"
                        style={{
                          width: `${((animationStep + 1) * 33.33)}%`,
                          minWidth: '10%'
                        }}
                      ></div>
                    </div>
                  </div>
                ) : filteredProviders.length > 0 ? (
                  filteredProviders.map((p, index) => (
                    <button
                      key={p.id}
                      onClick={() => handleProviderSelect(p.id)}
                      className={`w-full text-left p-3 sm:p-4 rounded-lg sm:rounded-xl border transition-all min-h-[56px] relative ${
                        provider === p.id
                          ? "border-primary bg-primary/10 shadow-md"
                          : "border-border bg-card hover:border-primary/50 hover:bg-secondary/50 active:bg-secondary"
                      }`}
                    >
                      <div className="flex items-start justify-between gap-2">
                        <div className="flex-1 min-w-0">
                          <p className="font-medium text-foreground text-sm sm:text-base leading-snug">{p.name}</p>
                          <p className="text-xs sm:text-sm text-muted-foreground mt-1">{p.city}</p>
                        </div>
                        <div className="flex flex-col items-end gap-1">
                          {isLocationAvailable && p.distance !== undefined && (
                            <div className="flex items-center gap-1">
                              <MapPin className="h-3 w-3 text-muted-foreground" />
                              <span className="text-xs text-muted-foreground font-medium">
                                {p.distance < 1 
                                  ? `${Math.round(p.distance * 1000)}m`
                                  : `${p.distance.toFixed(1)}km`
                                }
                              </span>
                            </div>
                          )}
                          {isLocationAvailable && index === 0 && (
                            <span className="text-xs bg-primary text-foreground px-2 py-0.5 rounded-full font-medium shadow-sm">
                              Más cercano
                            </span>
                          )}
                        </div>
                      </div>
                    </button>
                  ))
                ) : (
                  <div className="text-center py-8 text-muted-foreground text-sm sm:text-base">
                    No se encontraron proveedores con ese nombre
                  </div>
                )}
              </div>

              <Button
                onClick={handleContinue}
                disabled={!provider || showAnimation}
                className="w-full bg-primary hover:bg-primary/90 active:bg-primary/80 text-foreground font-semibold shadow-md hover:shadow-lg transition-all min-h-[48px] text-base sm:text-lg"
                style={{ display: showAnimation ? 'none' : 'block' }}
              >
                Continuar
              </Button>
            </CardContent>
          </Card>
        )}

        {/* Step: Enter Details */}
        {step === "enter-details" && (
          <Card className="border border-border shadow-lg">
            <CardHeader className="space-y-1 px-4 sm:px-6 py-4 sm:py-6">
              <CardTitle className="text-lg sm:text-2xl text-foreground leading-tight">
                {selectedProvider?.name}
              </CardTitle>
              <CardDescription className="text-muted-foreground text-sm sm:text-base">
                Ingresa los datos de tu cuenta
              </CardDescription>
            </CardHeader>
            <CardContent className="space-y-4 sm:space-y-6 px-4 sm:px-6 pb-6">
              <div className="space-y-2 sm:space-y-3">
                <Label htmlFor="account" className="text-foreground font-medium text-sm sm:text-base">
                  Contrapartida
                </Label>
                <Input
                  id="account"
                  type="tel"
                  inputMode="numeric"
                  placeholder="Ej: 123"
                  value={accountNumber}
                  onChange={(e) => setAccountNumber(e.target.value)}
                  className="border border-border bg-card text-foreground h-11 sm:h-12 text-sm sm:text-base"
                />
              </div>

              <Alert className="border border-border bg-secondary/50">
                <AlertCircle className="h-4 w-4 sm:h-5 sm:w-5 text-foreground" />
                <AlertDescription className="text-foreground text-xs sm:text-sm">
                  El monto a pagar se calculará automáticamente según tu consumo
                </AlertDescription>
              </Alert>

              <Button
                onClick={handleContinue}
                disabled={!accountNumber}
                className="w-full bg-primary hover:bg-primary/90 active:bg-primary/80 text-foreground font-semibold shadow-md hover:shadow-lg transition-all min-h-[48px] text-base sm:text-lg"
              >
                Consultar deuda
              </Button>
            </CardContent>
          </Card>
        )}

        {/* Step: Review */}
        {step === "review" && (
          <Card className="border border-border shadow-lg">
            <CardHeader className="space-y-1 px-4 sm:px-6 py-4 sm:py-6">
              <CardTitle className="text-xl sm:text-2xl text-foreground">Confirma tu pago</CardTitle>
              <CardDescription className="text-muted-foreground text-sm sm:text-base">
                Revisa los detalles antes de continuar
              </CardDescription>
            </CardHeader>
            <CardContent className="space-y-4 sm:space-y-6 px-4 sm:px-6 pb-6">
              <div className="space-y-1">
                <div className="flex justify-between items-start gap-3 py-3 sm:py-4 border-b border-border">
                  <span className="text-muted-foreground text-sm sm:text-base">Proveedor</span>
                  <span className="font-medium text-foreground text-right text-sm sm:text-base max-w-[60%] leading-snug">
                    {selectedProvider?.name}
                  </span>
                </div>
                <div className="flex justify-between py-3 sm:py-4 border-b border-border">
                  <span className="text-muted-foreground text-sm sm:text-base">Contrapartida</span>
                  <span className="font-medium text-foreground text-sm sm:text-base">{accountNumber}</span>
                </div>
                <div className="flex justify-between py-3 sm:py-4 border-b border-border">
                  <span className="text-muted-foreground text-sm sm:text-base">Período</span>
                  <span className="font-medium text-foreground text-sm sm:text-base">Octubre 2025</span>
                </div>
                <div className="flex justify-between items-center py-4 sm:py-5 bg-primary/30 px-4 sm:px-5 rounded-xl mt-3 sm:mt-4">
                  <span className="text-base sm:text-lg font-semibold text-foreground">Total a pagar</span>
                  <span className="text-xl sm:text-2xl font-bold text-foreground">${amount}</span>
                </div>
              </div>

              <div className="space-y-3 sm:space-y-4">
                <Label className="text-foreground font-medium text-sm sm:text-base">
                  Selecciona tu cuenta de débito
                </Label>
                <div className="space-y-3">
                  <div 
                    className={`w-full p-4 rounded-xl border-2 transition-all duration-200 cursor-pointer hover:shadow-md ${
                      selectedAccount === "savings" 
                        ? "border-primary bg-primary/10 shadow-sm ring-2 ring-primary/20" 
                        : "border-border bg-background hover:border-primary/50 hover:bg-primary/5"
                    }`}
                    onClick={() => setSelectedAccount("savings")}
                  >
                    <div className="flex items-center justify-between">
                      <div className="flex items-center space-x-4">
                        <div className={`w-5 h-5 rounded-full border-2 flex items-center justify-center ${
                          selectedAccount === "savings" 
                            ? "border-primary bg-primary" 
                            : "border-gray-300"
                        }`}>
                          {selectedAccount === "savings" && (
                            <div className="w-2.5 h-2.5 bg-white rounded-full"></div>
                          )}
                        </div>
                        <div className="flex items-center space-x-3">
                          <div className="w-10 h-7 bg-gradient-to-r from-blue-600 to-blue-800 rounded-md flex items-center justify-center">
                            <span className="text-white text-xs font-bold">BP</span>
                          </div>
                          <div>
                            <p className="font-semibold text-foreground text-base sm:text-lg">Cuenta de Ahorros</p>
                            <p className="text-muted-foreground text-sm sm:text-base">**** **** **** 4521</p>
                          </div>
                        </div>
                      </div>
                      <div className="text-right">
                        <p className="font-bold text-xl sm:text-2xl text-foreground">$1,250.00</p>
                        <p className="text-xs sm:text-sm text-green-600 font-medium">Disponible</p>
                      </div>
                    </div>
                  </div>

                  <div 
                    className={`w-full p-4 rounded-xl border-2 transition-all duration-200 cursor-pointer hover:shadow-md ${
                      selectedAccount === "checking" 
                        ? "border-primary bg-primary/10 shadow-sm ring-2 ring-primary/20" 
                        : "border-border bg-background hover:border-primary/50 hover:bg-primary/5"
                    }`}
                    onClick={() => setSelectedAccount("checking")}
                  >
                    <div className="flex items-center justify-between">
                      <div className="flex items-center space-x-4">
                        <div className={`w-5 h-5 rounded-full border-2 flex items-center justify-center ${
                          selectedAccount === "checking" 
                            ? "border-primary bg-primary" 
                            : "border-gray-300"
                        }`}>
                          {selectedAccount === "checking" && (
                            <div className="w-2.5 h-2.5 bg-white rounded-full"></div>
                          )}
                        </div>
                        <div className="flex items-center space-x-3">
                          <div className="w-10 h-7 bg-gradient-to-r from-blue-600 to-blue-800 rounded-md flex items-center justify-center">
                            <span className="text-white text-xs font-bold">BP</span>
                          </div>
                          <div>
                            <p className="font-semibold text-foreground text-base sm:text-lg">Cuenta Corriente</p>
                            <p className="text-muted-foreground text-sm sm:text-base">**** **** **** 7832</p>
                          </div>
                        </div>
                      </div>
                      <div className="text-right">
                        <p className="font-bold text-xl sm:text-2xl text-foreground">$3,480.50</p>
                        <p className="text-xs sm:text-sm text-green-600 font-medium">Disponible</p>
                      </div>
                    </div>
                  </div>
                </div>
              </div>

              <Button
                onClick={handleContinue}
                disabled={loading}
                className="w-full bg-primary hover:bg-primary/90 active:bg-primary/80 text-foreground font-semibold shadow-md hover:shadow-lg transition-all min-h-[48px] text-base sm:text-lg"
              >
                {loading ? "Procesando..." : "Confirmar pago"}
              </Button>
            </CardContent>
          </Card>
        )}

        {/* Step: Confirmation */}
        {step === "confirmation" && (
          <Card className="border border-border shadow-lg">
            <CardContent className="pt-6 sm:pt-8 pb-6 sm:pb-8 px-4 sm:px-6">
              <div className="text-center space-y-5 sm:space-y-6">
                <div className="flex justify-center">
                  <div className="rounded-full bg-primary p-3 sm:p-4 shadow-lg">
                    <CheckCircle2 className="h-12 w-12 sm:h-16 sm:w-16 text-foreground" />
                  </div>
                </div>
                <div className="space-y-1 sm:space-y-2">
                  <h2 className="text-2xl sm:text-3xl font-bold text-foreground">¡Pago exitoso!</h2>
                  <p className="text-muted-foreground text-base sm:text-lg">Tu pago ha sido procesado correctamente</p>
                </div>

                <div className="bg-secondary/50 p-4 sm:p-6 rounded-xl space-y-3 sm:space-y-4 border border-border">
                  <div className="flex justify-between text-sm sm:text-base">
                    <span className="text-muted-foreground">Comprobante</span>
                    <span className="font-mono font-medium text-foreground">#BP-{Date.now().toString().slice(-8)}</span>
                  </div>
                  <div className="flex justify-between text-sm sm:text-base">
                    <span className="text-muted-foreground">Fecha</span>
                    <span className="font-medium text-foreground">
                      {new Date().toLocaleDateString("es-EC", {
                        day: "2-digit",
                        month: "long",
                        year: "numeric",
                      })}
                    </span>
                  </div>
                  <div className="flex justify-between pt-2 border-t border-border">
                    <span className="text-muted-foreground text-base sm:text-lg">Monto</span>
                    <span className="font-bold text-xl sm:text-2xl text-foreground">${amount}</span>
                  </div>
                </div>

                <div className="flex flex-col sm:flex-row gap-3 pt-2 sm:pt-4">
                  <Button
                    variant="outline"
                    className="flex-1 border border-border text-foreground hover:bg-secondary bg-transparent active:bg-secondary/80 min-h-[48px] text-base sm:text-lg"
                  >
                    Compartir comprobante
                  </Button>
                  <Button
                    onClick={onBack ? onBack : handleNewPayment}
                    className="flex-1 bg-primary hover:bg-primary/90 active:bg-primary/80 text-foreground font-semibold shadow-md hover:shadow-lg transition-all min-h-[48px] text-base sm:text-lg"
                  >
                    {onBack ? "Finalizar" : "Nuevo pago"}
                  </Button>
                </div>
              </div>
            </CardContent>
          </Card>
        )}
      </div>
    </div>
  )
}
