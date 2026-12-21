"use strict";

// ===== Вихідні дані =====
const noiseLevels = [
  42, 55, 61, 78, 83, 67, 49, 72, 91, 58, 64, 76,
  53, 47, 88, 69, 74, 82, 95, 51, 71, -1, 85, 63,
  79, 39, 141, 86
];

const warningLevel = 70;
const criticalLevel = 85;
const minValidLevel = 30;
const maxValidLevel = 130;

// ===== Function Declaration: основні операції =====

// Спільна перевірка коректності, яку використовують усі інші функції
function isValidLevel(level, min, max) {
  return Number.isFinite(level) && level >= min && level <= max;
}

// for...of: потрібне лише значення, некоректні пропускаємо через continue
function calculateAverage(data, min, max) {
  let sum = 0;
  let count = 0;

  for (const level of data) {
    if (!isValidLevel(level, min, max)) {
      continue;
    }
    sum += level;
    count += 1;
  }

  return count === 0 ? null : sum / count;
}

function findMinimum(data, min, max) {
  let minimum = null;

  for (const level of data) {
    if (!isValidLevel(level, min, max)) {
      continue;
    }
    if (minimum === null || level < minimum) {
      minimum = level;
    }
  }

  return minimum;
}

function findMaximum(data, min, max) {
  let maximum = null;

  for (const level of data) {
    if (!isValidLevel(level, min, max)) {
      continue;
    }
    if (maximum === null || level > maximum) {
      maximum = level;
    }
  }

  return maximum;
}

// for: потрібен індекс; break зупиняє пошук на першому критичному
function findFirstCritical(data, critical, min, max) {
  let result = null;

  for (let i = 0; i < data.length; i += 1) {
    if (isValidLevel(data[i], min, max) && isAbove(data[i], critical)) {
      result = { value: data[i], position: i + 1 };
      break;
    }
  }

  return result;
}

// while: кількість ітерацій невідома, чекаємо три безпечні виміри поспіль.
// Повертає позицію третього безпечного виміру або null.
function findRecovery(data, firstCritical, warning, min, max) {
  if (firstCritical === null) {
    return null;
  }

  const requiredCount = 3;
  let safeCount = 0;
  // position рахується від 1, тому це індекс елемента одразу після критичного
  let index = firstCritical.position;

  while (index < data.length && safeCount < requiredCount) {
    const level = data[index];
    const isSafe = isValidLevel(level, min, max) && !isAbove(level, warning);

    safeCount = isSafe ? safeCount + 1 : 0;
    index += 1;
  }

  return safeCount === requiredCount ? index : null;
}

// do...while: якщо дані є, перший елемент треба перевірити щонайменше один раз
function findFirstValid(data, min, max) {
  if (data.length === 0) {
    return null;
  }

  let index = 0;
  let found = false;

  do {
    found = isValidLevel(data[index], min, max);
    index += 1;
  } while (!found && index < data.length);

  return found ? { value: data[index - 1], position: index } : null;
}

function findInvalid(data, min, max) {
  const invalid = [];

  for (let i = 0; i < data.length; i += 1) {
    if (!isValidLevel(data[i], min, max)) {
      invalid.push({ value: data[i], position: i + 1 });
    }
  }

  return invalid;
}

// ===== Function Expression: підрахунок за категоріями =====
const countByCategory = function (data, warning, critical, min, max) {
  const counts = { valid: 0, normal: 0, warning: 0, critical: 0 };

  for (const level of data) {
    if (!isValidLevel(level, min, max)) {
      continue;
    }

    counts.valid += 1;

    if (level <= warning) {
      counts.normal += 1;
    } else if (level <= critical) {
      counts.warning += 1;
    } else {
      counts.critical += 1;
    }
  }

  return counts;
};

// ===== Arrow Functions =====
// Один параметр
const formatLevel = level =>
  level === null
    ? "немає даних"
    : `${level.toLocaleString("uk-UA", { maximumFractionDigits: 2 })} dB`;

// Кілька параметрів
const isAbove = (level, threshold) => level > threshold;

// ===== Аналіз: алгоритм підрахунку приходить параметром (синхронний callback) =====
function analyze(data, countLevels) {
  const firstCritical = findFirstCritical(data, criticalLevel, minValidLevel, maxValidLevel);

  return {
    total: data.length,
    counts: countLevels(data, warningLevel, criticalLevel, minValidLevel, maxValidLevel),
    average: calculateAverage(data, minValidLevel, maxValidLevel),
    minimum: findMinimum(data, minValidLevel, maxValidLevel),
    maximum: findMaximum(data, minValidLevel, maxValidLevel),
    firstValid: findFirstValid(data, minValidLevel, maxValidLevel),
    firstCritical,
    recovery: findRecovery(data, firstCritical, warningLevel, minValidLevel, maxValidLevel),
    invalid: findInvalid(data, minValidLevel, maxValidLevel)
  };
}

// ===== Представлення результату =====
const formatPoint = point =>
  point === null ? "не знайдено" : `${point.value} dB, позиція ${point.position}`;

function buildConclusion(result) {
  if (result.counts.valid === 0) {
    return "коректних вимірювань немає, оцінити рівень шуму неможливо.";
  }
  if (result.firstCritical === null) {
    return "критичних вимірювань не зафіксовано.";
  }

  const recoveryText = result.recovery === null
    ? "стійкого відновлення не виявлено."
    : `рівень відновився на позиції ${result.recovery}.`;

  return `критичних вимірювань: ${result.counts.critical}; після першого з них ${recoveryText}`;
}

function printReport(result) {
  const { counts } = result;
  const exceeded = counts.warning + counts.critical;

  console.group("Акустична варта — звіт моніторингу");
  console.log(`Пороги: попередження > ${warningLevel} dB; критичний рівень > ${criticalLevel} dB`);
  console.log(`Усього вимірювань: ${result.total}`);
  console.log(`Коректних: ${counts.valid}`);
  console.log(`Некоректних: ${result.invalid.length}`);
  console.table([
    { Категорія: "Без перевищення", Кількість: counts.normal },
    { Категорія: "Попередження", Кількість: counts.warning },
    { Категорія: "Критичні", Кількість: counts.critical }
  ]);
  console.log(`Середній рівень: ${formatLevel(result.average)}`);
  console.log(`Мінімальний рівень: ${formatLevel(result.minimum)}`);
  console.log(`Максимальний рівень: ${formatLevel(result.maximum)}`);
  console.log(`Перше коректне вимірювання: ${formatPoint(result.firstValid)}`);
  console.log(`Перше критичне вимірювання: ${formatPoint(result.firstCritical)}`);
  console.log(
    "Відновлення — три безпечні вимірювання поспіль: " +
      (result.recovery === null ? "не знайдено" : `позиція ${result.recovery}`)
  );

  if (exceeded > 0) {
    console.warn(`Поріг ${warningLevel} dB перевищено, вимірювань: ${exceeded}.`);
  }

  if (result.invalid.length > 0) {
    let text = "";
    for (const item of result.invalid) {
      text += `${text === "" ? "" : ", "}позиція ${item.position} (${item.value} dB)`;
    }
    console.error(`Некоректні вхідні дані: ${text}.`);
  }

  console.log(`Висновок: ${buildConclusion(result)}`);
  console.groupEnd();
}

// Перевірка на окремих наборах. Запускається вручну з Console: runChecks()
function runChecks() {
  const testSets = [
    [],
    [-1, 141],
    [70, 85, 86],
    [90, 60, 61, 75, 50, 51, 52], // серію перервано значенням 75
    [90, 60, 61, -1, 50, 51]      // серію перервано некоректним записом
  ];

  for (const data of testSets) {
    console.log(JSON.stringify(data), analyze(data, countByCategory));
  }
}

// ===== Запуск =====
printReport(analyze(noiseLevels, countByCategory));
