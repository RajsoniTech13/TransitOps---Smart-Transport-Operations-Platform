import { useState, useEffect } from 'react';
import { tripService } from '@/features/trips/services/trip.service';
import type { Vehicle, Driver } from '@/types/database.types';

export function useAvailableResources() {
  const [vehicles, setVehicles] = useState<Vehicle[]>([]);
  const [drivers, setDrivers] = useState<Driver[]>([]);
  const [isLoading, setIsLoading] = useState(false);

  useEffect(() => {
    const fetchResources = async () => {
      setIsLoading(true);
      try {
        const [v, d] = await Promise.all([
          tripService.getAvailableVehicles(),
          tripService.getAvailableDrivers(),
        ]);
        setVehicles(v);
        setDrivers(d);
      } catch (error) {
        console.error('Failed to fetch available resources', error);
      } finally {
        setIsLoading(false);
      }
    };
    
    fetchResources();
  }, []);

  return { vehicles, drivers, isLoading };
}
