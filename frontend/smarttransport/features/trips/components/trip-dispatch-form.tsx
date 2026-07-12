'use client';

import { useState, useMemo } from 'react';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { toast } from 'sonner';
import { motion, AnimatePresence } from 'framer-motion';

import {
  Sheet,
  SheetContent,
  SheetDescription,
  SheetHeader,
  SheetTitle,
} from '@/components/ui/sheet';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { ScrollArea } from '@/components/ui/scroll-area';
import { 
  Command, 
  CommandEmpty, 
  CommandGroup, 
  CommandInput, 
  CommandItem,
  CommandList 
} from '@/components/ui/command';
import { Popover, PopoverContent, PopoverTrigger } from '@/components/ui/popover';
import { 
  Loader2, 
  Check, 
  ChevronsUpDown, 
  Truck, 
  User, 
  MapPin, 
  CreditCard, 
  Scale, 
  Ruler,
  AlertTriangle,
  Clock,
  ArrowRight,
  ShieldCheck
} from 'lucide-react';
import { cn, formatCurrency } from '@/lib/utils';

import { tripSchema, type TripFormData } from '@/features/trips/schemas/trip.schemas';
import { useTripStore } from '@/store/trip.store';
import { useAvailableResources } from '@/features/trips/hooks/use-available-resources';

interface TripDispatchFormProps {
  isOpen: boolean;
  onOpenChange: (open: boolean) => void;
  onSuccess?: () => void;
}

const steps = [
  { id: 'route', title: 'Route Details', icon: MapPin },
  { id: 'assignment', title: 'Assignment', icon: Truck },
  { id: 'review', title: 'Review', icon: Check },
];

export function TripDispatchForm({ isOpen, onOpenChange, onSuccess }: TripDispatchFormProps) {
  const { dispatchTrip } = useTripStore();
  const { vehicles, drivers, isLoading: resourcesLoading } = useAvailableResources();
  
  const [currentStep, setCurrentStep] = useState(0);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [vehicleOpen, setVehicleOpen] = useState(false);
  const [driverOpen, setDriverOpen] = useState(false);

  const {
    register,
    handleSubmit,
    reset,
    setValue,
    watch,
    trigger,
    formState: { errors, isValid },
  } = useForm<TripFormData>({
    resolver: zodResolver(tripSchema) as any,
    mode: 'onChange',
    defaultValues: {
      source: '',
      destination: '',
      cargoWeight: 0,
      plannedDistance: 0,
      revenue: 0,
    },
  });

  const formValues = watch();
  
  const selectedVehicle = useMemo(
    () => vehicles.find((v) => v.id === formValues.vehicleId),
    [vehicles, formValues.vehicleId]
  );
  
  const selectedDriver = useMemo(
    () => drivers.find((d) => d.id === formValues.driverId),
    [drivers, formValues.driverId]
  );

  const capacityExceeded = selectedVehicle && formValues.cargoWeight > selectedVehicle.maxLoadCapacity;
  
  // Fake estimation logic
  const estimatedFuelCost = (formValues.plannedDistance || 0) * 12.5; // ~₹12.5 per km
  const estimatedTimeHours = (formValues.plannedDistance || 0) / 60; // ~60 km/h avg
  const expectedProfit = (formValues.revenue || 0) - estimatedFuelCost;

  const nextStep = async () => {
    let fieldsToValidate: (keyof TripFormData)[] = [];
    
    if (currentStep === 0) {
      fieldsToValidate = ['source', 'destination', 'plannedDistance', 'revenue'];
    } else if (currentStep === 1) {
      fieldsToValidate = ['vehicleId', 'driverId', 'cargoWeight'];
    }

    const isStepValid = await trigger(fieldsToValidate);
    if (isStepValid && !capacityExceeded) {
      setCurrentStep((prev) => Math.min(prev + 1, steps.length - 1));
    }
  };

  const prevStep = () => {
    setCurrentStep((prev) => Math.max(prev - 1, 0));
  };

  const handleReset = () => {
    reset();
    setCurrentStep(0);
  };

  const onSubmit = async (data: TripFormData) => {
    setIsSubmitting(true);
    try {
      await dispatchTrip(data);
      toast.success('Trip dispatched successfully');
      handleReset();
      onOpenChange(false);
      onSuccess?.();
    } catch (error) {
      toast.error((error as Error).message || 'An error occurred.');
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <Sheet open={isOpen} onOpenChange={(open) => {
      if (!open) handleReset();
      onOpenChange(open);
    }}>
      <SheetContent className="sm:max-w-xl w-full flex flex-col p-0">
        <div className="p-6 pb-4 border-b">
          <SheetHeader>
            <SheetTitle className="text-xl">Dispatch Engine</SheetTitle>
            <SheetDescription>
              AI-assisted trip provisioning and resource allocation.
            </SheetDescription>
          </SheetHeader>
          
          {/* Stepper Progress */}
          <div className="mt-6 flex items-center justify-between relative">
            <div className="absolute top-1/2 left-0 right-0 h-0.5 bg-muted -z-10 -translate-y-1/2"></div>
            <div 
              className="absolute top-1/2 left-0 h-0.5 bg-primary -z-10 -translate-y-1/2 transition-all duration-300"
              style={{ width: `${(currentStep / (steps.length - 1)) * 100}%` }}
            ></div>
            
            {steps.map((step, idx) => {
              const Icon = step.icon;
              const isActive = idx === currentStep;
              const isCompleted = idx < currentStep;
              
              return (
                <div key={step.id} className="flex flex-col items-center gap-2">
                  <div className={cn(
                    "size-8 rounded-full flex items-center justify-center border-2 transition-colors",
                    isActive ? "border-primary bg-primary text-primary-foreground shadow-sm" : 
                    isCompleted ? "border-primary bg-primary text-primary-foreground" :
                    "border-muted bg-background text-muted-foreground"
                  )}>
                    {isCompleted ? <Check className="size-4" /> : <Icon className="size-4" />}
                  </div>
                  <span className={cn(
                    "text-xs font-medium",
                    isActive ? "text-primary" : "text-muted-foreground"
                  )}>
                    {step.title}
                  </span>
                </div>
              );
            })}
          </div>
        </div>
        
        <form onSubmit={handleSubmit(onSubmit)} className="flex-1 overflow-hidden flex flex-col">
          <ScrollArea className="flex-1 p-6">
            <AnimatePresence mode="wait">
              <motion.div
                key={currentStep}
                initial={{ opacity: 0, x: 10 }}
                animate={{ opacity: 1, x: 0 }}
                exit={{ opacity: 0, x: -10 }}
                transition={{ duration: 0.2 }}
                className="space-y-6"
              >
                {/* STEP 1: ROUTE DETAILS */}
                {currentStep === 0 && (
                  <div className="space-y-4">
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                      <div className="space-y-2">
                        <Label htmlFor="source">Origin / Source</Label>
                        <div className="relative">
                          <MapPin className="absolute left-2.5 top-1/2 -translate-y-1/2 size-4 text-muted-foreground" />
                          <Input id="source" placeholder="e.g. Warehouse A" className="pl-9" {...register('source')} />
                        </div>
                        {errors.source && <p className="text-xs text-destructive">{errors.source.message}</p>}
                      </div>
                      <div className="space-y-2">
                        <Label htmlFor="destination">Destination</Label>
                        <div className="relative">
                          <MapPin className="absolute left-2.5 top-1/2 -translate-y-1/2 size-4 text-muted-foreground" />
                          <Input id="destination" placeholder="e.g. Distribution Center" className="pl-9" {...register('destination')} />
                        </div>
                        {errors.destination && <p className="text-xs text-destructive">{errors.destination.message}</p>}
                      </div>
                    </div>

                    <div className="grid grid-cols-1 md:grid-cols-2 gap-4 pt-2">
                      <div className="space-y-2">
                        <Label htmlFor="plannedDistance">Planned Distance (km)</Label>
                        <div className="relative">
                          <Ruler className="absolute left-2.5 top-1/2 -translate-y-1/2 size-4 text-muted-foreground" />
                          <Input id="plannedDistance" type="number" className="pl-9" {...register('plannedDistance')} />
                        </div>
                        {errors.plannedDistance && <p className="text-xs text-destructive">{errors.plannedDistance.message}</p>}
                      </div>
                      <div className="space-y-2">
                        <Label htmlFor="revenue">Expected Revenue</Label>
                        <div className="relative">
                          <span className="absolute left-3 top-1/2 -translate-y-1/2 text-sm text-muted-foreground">₹</span>
                          <Input id="revenue" type="number" className="pl-7" {...register('revenue')} />
                        </div>
                        {errors.revenue && <p className="text-xs text-destructive">{errors.revenue.message}</p>}
                      </div>
                    </div>
                  </div>
                )}

                {/* STEP 2: ASSIGNMENT */}
                {currentStep === 1 && (
                  <div className="space-y-5">
                    <div className="space-y-2">
                      <Label>Vehicle Allocation</Label>
                      <Popover open={vehicleOpen} onOpenChange={setVehicleOpen}>
                        <PopoverTrigger
                          render={
                            <Button
                              variant="outline"
                              role="combobox"
                              aria-expanded={vehicleOpen}
                              disabled={resourcesLoading}
                              className={cn(
                                "w-full justify-between font-normal",
                                !formValues.vehicleId && "text-muted-foreground",
                                errors.vehicleId && "border-destructive"
                              )}
                            />
                          }
                        >
                          {selectedVehicle 
                            ? `${selectedVehicle.registrationNumber} - ${selectedVehicle.vehicleName} (${selectedVehicle.maxLoadCapacity}kg)` 
                            : "Select vehicle from fleet..."}
                          <ChevronsUpDown className="ml-2 h-4 w-4 shrink-0 opacity-50" />
                        </PopoverTrigger>
                        <PopoverContent className="w-[480px] p-0" align="start">
                          <Command>
                            <CommandInput placeholder="Search vehicles by name or plate..." />
                            <CommandList>
                              <CommandEmpty>No available vehicles found.</CommandEmpty>
                              <CommandGroup>
                                {vehicles.map((v) => (
                                  <CommandItem
                                    key={v.id}
                                    value={v.registrationNumber}
                                    onSelect={() => {
                                      setValue('vehicleId', v.id, { shouldValidate: true });
                                      setVehicleOpen(false);
                                    }}
                                  >
                                    <Check
                                      className={cn(
                                        "mr-2 h-4 w-4",
                                        formValues.vehicleId === v.id ? "opacity-100" : "opacity-0"
                                      )}
                                    />
                                    <div className="flex flex-1 items-center justify-between">
                                      <span className="font-medium">{v.registrationNumber}</span>
                                      <span className="text-muted-foreground">{v.vehicleName}</span>
                                      <span className="text-xs px-2 py-0.5 rounded-full bg-muted">Max: {v.maxLoadCapacity}kg</span>
                                    </div>
                                  </CommandItem>
                                ))}
                              </CommandGroup>
                            </CommandList>
                          </Command>
                        </PopoverContent>
                      </Popover>
                      {errors.vehicleId && <p className="text-xs text-destructive">{errors.vehicleId.message}</p>}
                    </div>

                    <div className="space-y-2">
                      <Label>Driver Assignment</Label>
                      <Popover open={driverOpen} onOpenChange={setDriverOpen}>
                        <PopoverTrigger
                          render={
                            <Button
                              variant="outline"
                              role="combobox"
                              aria-expanded={driverOpen}
                              disabled={resourcesLoading}
                              className={cn(
                                "w-full justify-between font-normal",
                                !formValues.driverId && "text-muted-foreground",
                                errors.driverId && "border-destructive"
                              )}
                            />
                          }
                        >
                          {selectedDriver 
                            ? `${selectedDriver.name} (Safety Score: ${selectedDriver.safetyScore}/100)` 
                            : "Select certified driver..."}
                          <ChevronsUpDown className="ml-2 h-4 w-4 shrink-0 opacity-50" />
                        </PopoverTrigger>
                        <PopoverContent className="w-[480px] p-0" align="start">
                          <Command>
                            <CommandInput placeholder="Search drivers by name..." />
                            <CommandList>
                              <CommandEmpty>No available drivers found.</CommandEmpty>
                              <CommandGroup>
                                {drivers.map((d) => (
                                  <CommandItem
                                    key={d.id}
                                    value={d.name}
                                    onSelect={() => {
                                      setValue('driverId', d.id, { shouldValidate: true });
                                      setDriverOpen(false);
                                    }}
                                  >
                                    <Check
                                      className={cn(
                                        "mr-2 h-4 w-4",
                                        formValues.driverId === d.id ? "opacity-100" : "opacity-0"
                                      )}
                                    />
                                    <div className="flex flex-1 items-center justify-between">
                                      <span className="font-medium">{d.name}</span>
                                      <span className={cn(
                                        "text-xs px-2 py-0.5 rounded-full flex items-center gap-1",
                                        d.safetyScore >= 90 ? "bg-emerald-500/10 text-emerald-600" :
                                        d.safetyScore >= 75 ? "bg-amber-500/10 text-amber-600" :
                                        "bg-destructive/10 text-destructive"
                                      )}>
                                        <ShieldCheck className="size-3" />
                                        Score: {d.safetyScore}
                                      </span>
                                    </div>
                                  </CommandItem>
                                ))}
                              </CommandGroup>
                            </CommandList>
                          </Command>
                        </PopoverContent>
                      </Popover>
                      {errors.driverId && <p className="text-xs text-destructive">{errors.driverId.message}</p>}
                    </div>

                    <div className="space-y-2">
                      <Label htmlFor="cargoWeight">Total Cargo Weight (kg)</Label>
                      <div className="relative">
                        <Scale className="absolute left-2.5 top-1/2 -translate-y-1/2 size-4 text-muted-foreground" />
                        <Input id="cargoWeight" type="number" className="pl-9" {...register('cargoWeight')} />
                      </div>
                      
                      {/* Live Validation Alert */}
                      <AnimatePresence>
                        {capacityExceeded && (
                          <motion.div
                            initial={{ opacity: 0, height: 0, marginTop: 0 }}
                            animate={{ opacity: 1, height: 'auto', marginTop: 8 }}
                            exit={{ opacity: 0, height: 0, marginTop: 0 }}
                            className="overflow-hidden"
                          >
                            <div className="flex items-center gap-2 p-3 bg-destructive/10 text-destructive text-sm rounded-md border border-destructive/20">
                              <AlertTriangle className="size-4 shrink-0" />
                              <p>Warning: Payload ({formValues.cargoWeight}kg) exceeds {selectedVehicle?.registrationNumber}'s maximum capacity ({selectedVehicle?.maxLoadCapacity}kg).</p>
                            </div>
                          </motion.div>
                        )}
                      </AnimatePresence>
                      {errors.cargoWeight && <p className="text-xs text-destructive">{errors.cargoWeight.message}</p>}
                    </div>
                  </div>
                )}

                {/* STEP 3: REVIEW */}
                {currentStep === 2 && (
                  <div className="space-y-6">
                    <div className="rounded-lg border bg-muted/30 p-4 space-y-4">
                      <div className="flex items-center justify-between border-b pb-4">
                        <div>
                          <p className="text-sm font-medium">{formValues.source}</p>
                          <p className="text-xs text-muted-foreground">Origin</p>
                        </div>
                        <ArrowRight className="size-4 text-muted-foreground" />
                        <div className="text-right">
                          <p className="text-sm font-medium">{formValues.destination}</p>
                          <p className="text-xs text-muted-foreground">Destination</p>
                        </div>
                      </div>
                      
                      <div className="grid grid-cols-2 gap-4 py-2 text-sm">
                        <div>
                          <p className="text-muted-foreground mb-1 flex items-center gap-1"><Truck className="size-3"/> Vehicle</p>
                          <p className="font-medium">{selectedVehicle?.registrationNumber}</p>
                        </div>
                        <div>
                          <p className="text-muted-foreground mb-1 flex items-center gap-1"><User className="size-3"/> Driver</p>
                          <p className="font-medium">{selectedDriver?.name}</p>
                        </div>
                        <div>
                          <p className="text-muted-foreground mb-1 flex items-center gap-1"><Scale className="size-3"/> Cargo Payload</p>
                          <p className="font-medium">{formValues.cargoWeight} kg</p>
                        </div>
                        <div>
                          <p className="text-muted-foreground mb-1 flex items-center gap-1"><Ruler className="size-3"/> Distance</p>
                          <p className="font-medium">{formValues.plannedDistance} km</p>
                        </div>
                      </div>
                    </div>

                    <div className="bg-primary/5 border border-primary/20 rounded-lg p-4">
                      <h4 className="font-medium flex items-center gap-2 mb-4 text-primary">
                        <Clock className="size-4" />
                        AI Estimations
                      </h4>
                      <div className="space-y-3 text-sm">
                        <div className="flex justify-between items-center">
                          <span className="text-muted-foreground">Estimated Duration:</span>
                          <span className="font-medium">{estimatedTimeHours.toFixed(1)} hrs</span>
                        </div>
                        <div className="flex justify-between items-center">
                          <span className="text-muted-foreground">Est. Fuel Cost:</span>
                          <span className="font-medium text-destructive">{formatCurrency(estimatedFuelCost)}</span>
                        </div>
                        <div className="flex justify-between items-center">
                          <span className="text-muted-foreground">Expected Revenue:</span>
                          <span className="font-medium text-success">{formatCurrency(formValues.revenue)}</span>
                        </div>
                        <div className="border-t pt-2 mt-2 flex justify-between items-center font-semibold">
                          <span>Projected Profit:</span>
                          <span className={expectedProfit >= 0 ? "text-success" : "text-destructive"}>
                            {formatCurrency(expectedProfit)}
                          </span>
                        </div>
                      </div>
                    </div>
                  </div>
                )}
              </motion.div>
            </AnimatePresence>
          </ScrollArea>
          
          <div className="p-6 border-t flex items-center justify-between bg-muted/10 shrink-0">
            {currentStep > 0 ? (
              <Button type="button" variant="outline" onClick={prevStep} disabled={isSubmitting}>
                Back
              </Button>
            ) : (
              <Button type="button" variant="ghost" onClick={() => onOpenChange(false)} disabled={isSubmitting}>
                Cancel
              </Button>
            )}
            
            {currentStep < steps.length - 1 ? (
              <Button type="button" onClick={nextStep} disabled={capacityExceeded}>
                Next Step
              </Button>
            ) : (
              <Button type="submit" disabled={isSubmitting || capacityExceeded} className="bg-primary text-primary-foreground hover:bg-primary/90">
                {isSubmitting && <Loader2 className="mr-2 size-4 animate-spin" />}
                Confirm Dispatch
              </Button>
            )}
          </div>
        </form>
      </SheetContent>
    </Sheet>
  );
}
