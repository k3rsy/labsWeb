import { NoiseSensor } from "./models/NoiseSensor.js";
import { NoiseMeasurement } from "./models/NoiseMeasurement.js";
import { MobileNoiseSensor } from "./models/MobileNoiseSensor.js";
import { MonitoringSystem } from "./services/MonitoringSystem.js";

const sensorsData = [
  { id: "NS-01", district: "Галицький", location: "просп. Свободи", noiseLevel: 58 },
  { id: "NS-02", district: "Франківський", location: "вул. Наукова", noiseLevel: 74 },
  { id: "NS-03", district: "Шевченківський", location: "просп. Чорновола", noiseLevel: 83 }
];

// ===== Створення системи =====
const system = new MonitoringSystem();
sensorsData
  .map(data => NoiseSensor.fromObject(data))
  .forEach(sensor => system.addSensor(sensor));

// ===== Представлення: DOM не належить моделі =====
const sensorList = document.querySelector("#sensors-list");
const summary = document.querySelector("#sensors-summary");

function createRow(text) {
  const row = document.createElement("p");
  row.textContent = text;
  return row;
}

function renderSensorCard(sensor) {
  const status = sensor.getStatus();

  const card = document.createElement("article");
  card.className = `sensor-card ${status}`;

  const head = document.createElement("div");
  head.className = "sensor-card__head";
  const title = document.createElement("h3");
  title.textContent = sensor.id;
  const badge = document.createElement("span");
  badge.className = "sensor-card__badge";
  badge.textContent = status;
  head.append(title, badge);

  const level = createRow("Рівень шуму: ");
  const value = document.createElement("strong");
  value.className = "sensor-card__value";
  value.textContent = `${sensor.noiseLevel} дБ`;
  level.append(value);

  const button = document.createElement("button");
  button.type = "button";
  button.className = "btn";
  button.textContent = "Нове вимірювання";
  button.addEventListener("click", () => {
    // Імітація показника датчика: випадкове ціле від 40 до 95
    const randomLevel = 40 + Math.floor(Math.random() * 56);
    sensor.addMeasurement(new NoiseMeasurement(randomLevel));
    render();
  });

  card.append(
    head,
    createRow(`Район: ${sensor.district}`),
    createRow(`Адреса: ${sensor.location}`),
    level,
    createRow(`Нових вимірювань: ${sensor.measurements.length}`),
    button
  );
  return card;
}

function render() {
  const average = system.getAverageNoiseLevel();
  const averageText = average === null ? "немає даних" : `${average.toFixed(2)} дБ`;

  summary.textContent =
    `Датчиків: ${system.sensors.length} · ` +
    `середній рівень: ${averageText} · ` +
    `критичних: ${system.getCriticalSensors().length}`;
  sensorList.replaceChildren(...system.sensors.map(renderSensorCard));
}

render();

// ===== Консольні експерименти (на окремих об'єктах, сторінку не змінюють) =====
console.group("Лабораторна №5 — перевірка класів");

console.log("Середній рівень:", system.getAverageNoiseLevel().toFixed(2));
console.log("findSensorById('NS-02'):", system.findSensorById("NS-02"));
console.log("findSensorById('NS-99'):", system.findSensorById("NS-99"));
console.log("Галицький район:", system.getSensorsByDistrict("Галицький").map(s => s.id));
console.log("Критичні:", system.getCriticalSensors().map(s => s.id));

const sensorA = new NoiseSensor("TEST-A", "Галицький", "пл. Ринок", 50);
const sensorB = new NoiseSensor("TEST-B", "Сихівський", "вул. Зелена", 50);

console.log("Спільний метод (true):", sensorA.getStatus === sensorB.getStatus);
console.log("noiseLevel власна (true):", Object.hasOwn(sensorA, "noiseLevel"));
console.log("getStatus власна (false):", Object.hasOwn(sensorA, "getStatus"));
console.log("getStatus у prototype (true):", Object.hasOwn(NoiseSensor.prototype, "getStatus"));

sensorA.addMeasurement(new NoiseMeasurement(74));
console.log("Після виміру 74 dB: A =", sensorA.noiseLevel, sensorA.getStatus(),
  "| B =", sensorB.noiseLevel, sensorB.getStatus());

const mobile = new MobileNoiseSensor("MS-01", "Личаківський", "маршрут №1", 66, 15);
console.log("Мобільний датчик:", mobile.getStatus(),
  "| instanceof NoiseSensor:", mobile instanceof NoiseSensor,
  "| потребує заряджання:", mobile.needsCharging());

try {
  sensorA.updateNoiseLevel(500);
} catch (error) {
  console.log("Некоректне значення відхилено:", error.message);
}
try {
  system.addSensor(new NoiseSensor("NS-01", "Галицький", "дубль", 60));
} catch (error) {
  console.log("Дубль відхилено:", error.message);
}
console.groupEnd();
