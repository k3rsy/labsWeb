// Адреса ресурсу sensors. Для здачі замініть на свій endpoint MockAPI
// і повторно виконайте npx tsc:
// const API_URL = "https://ВАШ_ПРОЄКТ.mockapi.io/api/v1/sensors";
const API_URL = "http://localhost:3001/api/v1/sensors";

interface Sensor {
  id: string;
  name: string;
  district: string;
  noiseLevel: number;
  status: "active" | "inactive";
}

function createParagraph(text: string): HTMLParagraphElement {
  const paragraph = document.createElement("p");
  paragraph.textContent = text;
  return paragraph;
}

function renderSensors(sensors: Sensor[]): void {
  const container = document.querySelector<HTMLDivElement>("#sensors");

  if (!container) {
    return;
  }

  container.replaceChildren();

  sensors.forEach((sensor) => {
    const card = document.createElement("div");
    card.className = `sensor-card sensor-card--${sensor.status}`;

    const title = document.createElement("h3");
    title.textContent = sensor.name;

    card.append(
      title,
      createParagraph(`Район: ${sensor.district}`),
      createParagraph(`Рівень шуму: ${sensor.noiseLevel} дБ`),
      createParagraph(`Статус: ${sensor.status}`)
    );
    container.appendChild(card);
  });
}

function renderError(): void {
  const message = createParagraph("Не вдалося завантажити дані.");
  message.className = "sensors-message sensors-message--error";
  document.querySelector<HTMLDivElement>("#sensors")?.replaceChildren(message);
}

async function loadSensors(): Promise<void> {
  try {
    const response = await fetch(API_URL);

    if (!response.ok) {
      throw new Error(`Не вдалося завантажити сенсори: HTTP ${response.status}`);
    }

    const sensors: Sensor[] = await response.json();
    renderSensors(sensors);
  } catch (error) {
    console.error("Помилка:", error);
    renderError();
  }
}

loadSensors();
