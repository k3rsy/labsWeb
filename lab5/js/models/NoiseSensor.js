import { NOISE_LIMITS } from "../config/noiseRules.js";
import { NoiseMeasurement } from "./NoiseMeasurement.js";

// Датчик шуму: власний стан, статус та історія вимірювань
export class NoiseSensor {
  constructor(id, district, location, noiseLevel) {
    if (!NoiseSensor.isValidNoiseLevel(noiseLevel)) {
      throw new RangeError(`Некоректний рівень шуму для ${id}: ${noiseLevel}`);
    }

    this.id = id;
    this.district = district;
    this.location = location;
    this.noiseLevel = noiseLevel;
    this.measurements = [];
  }

  getStatus() {
    if (this.noiseLevel <= NOISE_LIMITS.normalMax) {
      return "normal";
    }
    if (this.noiseLevel <= NOISE_LIMITS.warningMax) {
      return "warning";
    }
    return "critical";
  }

  updateNoiseLevel(value) {
    if (!NoiseSensor.isValidNoiseLevel(value)) {
      throw new RangeError(`Некоректний рівень шуму: ${value}`);
    }
    this.noiseLevel = value;
  }

  // Композиція: датчик містить об'єкти NoiseMeasurement
  addMeasurement(measurement) {
    if (!(measurement instanceof NoiseMeasurement)) {
      throw new TypeError("Очікується об'єкт NoiseMeasurement");
    }
    this.updateNoiseLevel(measurement.value);
    this.measurements.push(measurement);
  }

  // Перевірка не залежить від конкретного датчика, тому метод статичний
  static isValidNoiseLevel(value) {
    return new NoiseMeasurement(value).isValid();
  }

  // Створює екземпляр зі звичайного об'єкта
  static fromObject(data) {
    for (const field of ["id", "district", "location", "noiseLevel"]) {
      if (data[field] === undefined) {
        throw new Error(`У даних сенсора немає поля ${field}`);
      }
    }
    return new NoiseSensor(data.id, data.district, data.location, data.noiseLevel);
  }
}
