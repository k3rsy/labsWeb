"use strict";

// ===== Дані сенсорів =====
const sensors = [
  { id: "NS-01", district: "Галицький", location: "просп. Свободи, 14", noiseLevel: 52, status: "normal" },
  { id: "NS-02", district: "Франківський", location: "вул. Наукова, 8", noiseLevel: 68, status: "warning" },
  { id: "NS-03", district: "Шевченківський", location: "просп. Чорновола, 21", noiseLevel: 83, status: "critical" },
  { id: "NS-04", district: "Сихівський", location: "вул. Зелена, 102", noiseLevel: 49, status: "normal" },
  { id: "NS-05", district: "Личаківський", location: "вул. Пасічна, 30", noiseLevel: 71, status: "warning" },
  { id: "NS-06", district: "Залізничний", location: "вул. Городоцька, 155", noiseLevel: 86, status: "critical" }
];

// ===== DOM-елементи =====
const sensorList = document.querySelector(".sensor-list");
const districtFilter = document.querySelector("#district-filter");
const criticalFilter = document.querySelector("#critical-filter");

// Рядок картки: іконка + текст
function createRow(iconName, text) {
  const row = document.createElement("p");
  row.classList.add("sensor-card__row");

  const icon = document.createElement("img");
  icon.src = `./assets/icons/${iconName}.svg`;
  icon.alt = "";

  const label = document.createElement("span");
  label.textContent = text;

  row.append(icon, label);
  return row;
}

// Отримує один сенсор, повертає готову картку
function createSensorCard(sensor) {
  const card = document.createElement("article");
  card.classList.add("sensor-card");
  card.classList.add(`sensor-card--${sensor.status}`);

  const head = document.createElement("div");
  head.classList.add("sensor-card__head");

  const title = document.createElement("h3");
  title.textContent = sensor.id;

  const status = document.createElement("span");
  status.classList.add("sensor-card__badge");
  status.textContent = sensor.status;

  head.append(title, status);

  const district = createRow("pin", `${sensor.district} район`);
  const location = createRow("building", sensor.location);

  const level = createRow("sound", "Рівень шуму:");
  level.classList.add("sensor-card__row--level");
  const value = document.createElement("strong");
  value.classList.add("sensor-card__value");
  value.textContent = `${sensor.noiseLevel} дБ`;
  level.append(value);

  card.append(head, district, location, level);
  return card;
}

// Очищує контейнер і показує передані сенсори
function renderSensors(sensorArray) {
  sensorList.replaceChildren();

  sensorArray.forEach((sensor) => {
    const card = createSensorCard(sensor);
    sensorList.append(card);
  });
}

// Читає обидва фільтри та показує відповідні сенсори
function applyFilters() {
  const selectedDistrict = districtFilter.value;
  const criticalOnly = criticalFilter.checked;

  const filteredSensors = sensors.filter((sensor) => {
    const matchesDistrict =
      selectedDistrict === "all" || sensor.district === selectedDistrict;
    const matchesStatus = !criticalOnly || sensor.status === "critical";

    return matchesDistrict && matchesStatus;
  });

  renderSensors(filteredSensors);
}

districtFilter.addEventListener("change", applyFilters);
criticalFilter.addEventListener("change", applyFilters);

renderSensors(sensors);
