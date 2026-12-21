"use strict";

// Адреса ресурсу sensors. Для здачі замініть на свій endpoint MockAPI:
// const API_URL = "https://ВАШ_ПРОЄКТ.mockapi.io/api/v1/sensors";
const API_URL = "http://localhost:3001/api/v1/sensors";

// Отримання даних: GET-запит -> Response -> JSON -> масив
async function loadSensors() {
  try {
    const response = await fetch(API_URL);

    if (!response.ok) {
      throw new Error(`HTTP error: ${response.status}`);
    }

    const sensors = await response.json();
    renderSensors(sensors);
  } catch (error) {
    console.error("Не вдалося завантажити сенсори:", error);
    renderError();
  }
}

function createParagraph(text) {
  const paragraph = document.createElement("p");
  paragraph.textContent = text;
  return paragraph;
}

// Лише показує готовий масив, про API нічого не знає.
// textContent замість innerHTML: дані з сервера не виконаються як HTML
function renderSensors(sensors) {
  const container = document.querySelector("#sensors-list");
  container.replaceChildren();

  sensors.forEach((sensor) => {
    const card = document.createElement("article");
    card.classList.add("sensor-card", `sensor-card--${sensor.status}`);

    const title = document.createElement("h3");
    title.textContent = sensor.name;

    card.append(
      title,
      createParagraph(`Район: ${sensor.district}`),
      createParagraph(`Рівень шуму: ${sensor.noiseLevel} дБ`),
      createParagraph(`Статус: ${sensor.status}`)
    );
    container.append(card);
  });
}

function renderError() {
  const message = createParagraph("Не вдалося завантажити дані.");
  message.classList.add("sensors-message", "sensors-message--error");
  document.querySelector("#sensors-list").replaceChildren(message);
}

loadSensors();
