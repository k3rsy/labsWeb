import { NoiseSensor } from "./NoiseSensor.js";

const LOW_BATTERY_PERCENT = 20;

// Мобільний датчик Є РІЗНОВИДОМ датчика шуму і додатково має батарею
export class MobileNoiseSensor extends NoiseSensor {
  constructor(id, district, location, noiseLevel, batteryLevel) {
    super(id, district, location, noiseLevel);
    this.batteryLevel = batteryLevel;
  }

  needsCharging() {
    return this.batteryLevel <= LOW_BATTERY_PERCENT;
  }
}
