"use client";

import { Car, Users } from "lucide-react";
import {
  VEHICLE_OPTIONS,
  type VehicleTypeId,
} from "@/lib/pricing-config";

interface VehicleSelectorProps {
  selected: VehicleTypeId;
  onSelect: (id: VehicleTypeId) => void;
}

export default function VehicleSelector({
  selected,
  onSelect,
}: VehicleSelectorProps) {
  return (
    <div className="relative z-10 grid grid-cols-1 gap-3">
      {VEHICLE_OPTIONS.map((vehicle) => {
        const isActive = selected === vehicle.id;

        return (
          <button
            key={vehicle.id}
            type="button"
            onClick={() => onSelect(vehicle.id)}
            className={`text-left border p-4 transition-all duration-200 cursor-pointer ${
              isActive
                ? "border-gold/60 bg-gold/5 ring-1 ring-gold/30"
                : "border-silver-700/30 bg-navy-900/40 hover:border-gold/30 hover:bg-navy-900/60"
            }`}
          >
            <div className="flex items-start justify-between gap-3 pointer-events-none">
              <div>
                <p className="font-heading text-lg text-cream">{vehicle.label}</p>
                <p className="text-xs text-silver-500 mt-0.5">{vehicle.description}</p>
                <div className="flex items-center gap-3 mt-2 text-xs text-silver-400">
                  <span className="inline-flex items-center gap-1">
                    <Users className="h-3 w-3" />
                    Up to {vehicle.maxPassengers} passengers
                  </span>
                  <span className="inline-flex items-center gap-1">
                    <Car className="h-3 w-3" />
                    {vehicle.maxBags} bags
                  </span>
                </div>
              </div>
              <div
                className={`w-4 h-4 rounded-full border mt-1 shrink-0 ${
                  isActive ? "border-gold bg-gold" : "border-silver-600"
                }`}
              />
            </div>
          </button>
        );
      })}
    </div>
  );
}
