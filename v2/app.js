"use strict";

const STORAGE_KEY = "matrix-studio-matrices-v1";
const MATRIX_LIMIT = 12;
const OPERATIONS = {
  add: {
    label: "Addition",
    help: "Add matrices with matching dimensions.",
    needsSecond: true,
  },
  multiply: {
    label: "Multiplication",
    help: "Multiply when the first matrix's columns match the second matrix's rows.",
    needsSecond: true,
  },
  determinant: {
    label: "Determinant",
    help: "Find the determinant of a square matrix.",
    needsSecond: false,
  },
  inverse: {
    label: "Inverse",
    help: "Find the inverse of an invertible square matrix.",
    needsSecond: false,
  },
  transpose: {
    label: "Transpose",
    help: "Swap the rows and columns of a matrix.",
    needsSecond: false,
  },
};

const form = document.querySelector("#matrix-form");
const nameInput = document.querySelector("#matrix-name");
const valuesInput = document.querySelector("#matrix-values");
const matrixList = document.querySelector("#matrix-list");
const matrixCount = document.querySelector("#matrix-count");
const emptyLibrary = document.querySelector("#empty-library");
const clearButton = document.querySelector("#clear-button");
const matrixASelect = document.querySelector("#matrix-a");
const matrixBSelect = document.querySelector("#matrix-b");
const secondMatrixField = document.querySelector("#second-matrix-field");
const calculateButton = document.querySelector("#calculate-button");
const operationButtons = [...document.querySelectorAll(".operation-button")];
const operationHelp = document.querySelector("#operation-help");
const formMessage = document.querySelector("#form-message");
const operationMessage = document.querySelector("#operation-message");
const resultPlaceholder = document.querySelector("#result-placeholder");
const resultContent = document.querySelector("#result-content");
const resultTitle = document.querySelector("#result-title");
const resultMeta = document.querySelector("#result-meta");
const resultValue = document.querySelector("#result-value");
const copyButton = document.querySelector("#copy-result");

let matrices = loadMatrices();
let activeOperation = "add";
let latestResult = null;

function showMessage(element, message, isError = false) {
  element.textContent = message;
  element.classList.toggle("is-error", isError);
}

function parseMatrix(text) {
  const rows = text
    .split(/\r?\n/)
    .map((line) => line.trim())
    .filter(Boolean);

  if (rows.length === 0) {
    throw new Error("Enter at least one row of numbers.");
  }
  if (rows.length > MATRIX_LIMIT) {
    throw new Error(`A matrix can have at most ${MATRIX_LIMIT} rows.`);
  }

  const matrix = rows.map((line, rowIndex) => {
    const tokens = line.split(/(?:\s*,\s*|\s+)/);
    if (tokens.some((token) => token === "")) {
      throw new Error(`Row ${rowIndex + 1} contains an empty value.`);
    }
    const values = tokens.map(Number);
    if (values.some((value) => !Number.isFinite(value))) {
      throw new Error(`Row ${rowIndex + 1} contains an invalid or non-finite number.`);
    }
    return values;
  });

  const columnCount = matrix[0].length;
  if (columnCount === 0 || columnCount > MATRIX_LIMIT) {
    throw new Error(`A matrix must have between 1 and ${MATRIX_LIMIT} columns.`);
  }
  if (matrix.some((row) => row.length !== columnCount)) {
    throw new Error("Every row must contain the same number of values.");
  }
  return matrix;
}

function isValidMatrix(matrix) {
  return (
    Array.isArray(matrix) &&
    matrix.length > 0 &&
    matrix.length <= MATRIX_LIMIT &&
    matrix.every(
      (row) =>
        Array.isArray(row) &&
        row.length > 0 &&
        row.length <= MATRIX_LIMIT &&
        row.every((value) => typeof value === "number" && Number.isFinite(value)),
    ) &&
    matrix.every((row) => row.length === matrix[0].length)
  );
}

function loadMatrices() {
  try {
    const saved = localStorage.getItem(STORAGE_KEY);
    if (!saved) return [];

    const parsed = JSON.parse(saved);
    if (
      !Array.isArray(parsed) ||
      !parsed.every(
        (item) =>
          item &&
          typeof item.id === "string" &&
          typeof item.name === "string" &&
          isValidMatrix(item.values),
      )
    ) {
      throw new Error("Saved matrix data has an unexpected format.");
    }
    return parsed;
  } catch (error) {
    console.error("Could not load saved matrices:", error);
    window.addEventListener("DOMContentLoaded", () => {
      showMessage(formMessage, "Saved matrices could not be loaded. Check browser storage and refresh.", true);
    });
    return [];
  }
}

function saveMatrices() {
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(matrices));
    return true;
  } catch (error) {
    console.error("Could not save matrices:", error);
    showMessage(formMessage, "Could not save matrices in this browser. Check available storage.", true);
    return false;
  }
}

function formatNumber(value) {
  if (Object.is(value, -0) || Math.abs(value) < 1e-14) return "0";
  return String(Number(value.toPrecision(8)));
}

function validateResult(value, matrixResult) {
  const entries = matrixResult ? value.flat() : [value];
  if (!entries.every(Number.isFinite)) {
    throw new Error("The result is outside the supported numeric range.");
  }
}

function addMatrices(first, second) {
  if (first.length !== second.length || first[0].length !== second[0].length) {
    throw new Error("Addition requires matrices with the same dimensions.");
  }
  return first.map((row, i) => row.map((value, j) => value + second[i][j]));
}

function multiplyMatrices(first, second) {
  if (first[0].length !== second.length) {
    throw new Error("Multiplication needs the first matrix's columns to match the second matrix's rows.");
  }
  return first.map((row) =>
    second[0].map((_, column) =>
      row.reduce((sum, value, index) => sum + value * second[index][column], 0),
    ),
  );
}

function transposeMatrix(matrix) {
  return matrix[0].map((_, column) => matrix.map((row) => row[column]));
}

function squareMatrixOrThrow(matrix, operationName) {
  if (matrix.length !== matrix[0].length) {
    throw new Error(`${operationName} requires a square matrix.`);
  }
}

function getPivotRow(matrix, column, startRow) {
  let pivotRow = startRow;
  for (let row = startRow + 1; row < matrix.length; row += 1) {
    if (Math.abs(matrix[row][column]) > Math.abs(matrix[pivotRow][column])) {
      pivotRow = row;
    }
  }
  return pivotRow;
}

function pivotTolerance(matrix) {
  const scale = Math.max(...matrix.flat().map(Math.abs));
  return Number.EPSILON * matrix.length * scale;
}

function determinant(matrix) {
  squareMatrixOrThrow(matrix, "Determinant");
  const work = matrix.map((row) => [...row]);
  const tolerance = pivotTolerance(work);
  let sign = 1;
  let result = 1;

  for (let column = 0; column < work.length; column += 1) {
    const pivotRow = getPivotRow(work, column, column);
    if (Math.abs(work[pivotRow][column]) <= tolerance) return 0;
    if (pivotRow !== column) {
      [work[column], work[pivotRow]] = [work[pivotRow], work[column]];
      sign *= -1;
    }

    const pivot = work[column][column];
    result *= pivot;
    for (let row = column + 1; row < work.length; row += 1) {
      const factor = work[row][column] / pivot;
      for (let j = column + 1; j < work.length; j += 1) {
        work[row][j] -= factor * work[column][j];
      }
    }
  }
  return sign * result;
}

function inverse(matrix) {
  squareMatrixOrThrow(matrix, "Inverse");
  const size = matrix.length;
  const work = matrix.map((row, index) => [
    ...row,
    ...Array.from({ length: size }, (_, column) => (index === column ? 1 : 0)),
  ]);
  const tolerance = pivotTolerance(matrix);

  for (let column = 0; column < size; column += 1) {
    const pivotRow = getPivotRow(work, column, column);
    if (Math.abs(work[pivotRow][column]) <= tolerance) {
      throw new Error("This matrix is singular and has no inverse.");
    }
    [work[column], work[pivotRow]] = [work[pivotRow], work[column]];

    const pivot = work[column][column];
    for (let j = 0; j < size * 2; j += 1) {
      work[column][j] /= pivot;
    }

    for (let row = 0; row < size; row += 1) {
      if (row === column) continue;
      const factor = work[row][column];
      for (let j = 0; j < size * 2; j += 1) {
        work[row][j] -= factor * work[column][j];
      }
    }
  }

  return work.map((row) => row.slice(size));
}

function getMatrix(id) {
  return matrices.find((matrix) => matrix.id === id);
}

function createMatrixId() {
  if (typeof crypto !== "undefined" && typeof crypto.randomUUID === "function") {
    return `matrix-${crypto.randomUUID()}`;
  }
  return `matrix-${Date.now()}-${Math.random().toString(36).slice(2, 9)}`;
}

function updateSelect(select, selectedId) {
  select.replaceChildren();
  if (matrices.length === 0) {
    const placeholder = document.createElement("option");
    placeholder.value = "";
    placeholder.textContent = "Save a matrix to begin";
    select.append(placeholder);
    select.disabled = true;
    return;
  }

  select.disabled = false;
  for (const matrix of matrices) {
    const option = document.createElement("option");
    option.value = matrix.id;
    option.textContent = `${matrix.name} · ${matrix.values.length} × ${matrix.values[0].length}`;
    select.append(option);
  }
  select.value = getMatrix(selectedId) ? selectedId : matrices[0].id;
}

function renderLibrary() {
  const selectedA = matrixASelect.value;
  const selectedB = matrixBSelect.value;
  matrixList.replaceChildren();
  matrixCount.textContent = String(matrices.length);
  emptyLibrary.hidden = matrices.length > 0;
  clearButton.hidden = matrices.length === 0;

  for (const matrix of matrices) {
    const card = document.createElement("article");
    card.className = "matrix-card";

    const top = document.createElement("div");
    top.className = "matrix-card-top";
    const title = document.createElement("div");
    title.className = "matrix-card-title";
    const name = document.createElement("strong");
    name.textContent = matrix.name;
    const dimensions = document.createElement("span");
    dimensions.className = "matrix-dimensions";
    dimensions.textContent = `${matrix.values.length} × ${matrix.values[0].length}`;
    title.append(name, dimensions);

    const remove = document.createElement("button");
    remove.type = "button";
    remove.className = "delete-matrix";
    remove.setAttribute("aria-label", `Delete ${matrix.name}`);
    remove.textContent = "×";
    remove.addEventListener("click", () => deleteMatrix(matrix.id));
    top.append(title, remove);

    const preview = document.createElement("div");
    preview.className = "matrix-preview";
    for (const row of matrix.values.slice(0, 2)) {
      const rowPreview = document.createElement("span");
      rowPreview.textContent = `${row.slice(0, 4).map(formatNumber).join("  ")}${row.length > 4 ? "  …" : ""}`;
      preview.append(rowPreview);
    }
    if (matrix.values.length > 2) {
      const more = document.createElement("span");
      more.textContent = "…";
      preview.append(more);
    }

    const actions = document.createElement("div");
    actions.className = "matrix-card-actions";
    for (const slot of ["A", "B"]) {
      const useButton = document.createElement("button");
      useButton.type = "button";
      useButton.className = "use-matrix";
      useButton.textContent = `Use as ${slot}`;
      useButton.addEventListener("click", () => {
        (slot === "A" ? matrixASelect : matrixBSelect).value = matrix.id;
        showMessage(operationMessage, `${matrix.name} selected as matrix ${slot}.`);
      });
      actions.append(useButton);
    }

    card.append(top, preview, actions);
    matrixList.append(card);
  }

  updateSelect(matrixASelect, selectedA);
  updateSelect(matrixBSelect, selectedB);
  calculateButton.disabled = matrices.length === 0;
}

function setOperation(operation) {
  activeOperation = operation;
  const details = OPERATIONS[operation];
  for (const button of operationButtons) {
    const isActive = button.dataset.operation === operation;
    button.classList.toggle("is-active", isActive);
    button.setAttribute("aria-pressed", String(isActive));
  }
  secondMatrixField.hidden = !details.needsSecond;
  operationHelp.textContent = details.help;
  showMessage(operationMessage, "");
}

function renderMatrix(matrix) {
  const table = document.createElement("table");
  table.className = "result-matrix";
  table.setAttribute("aria-label", "Calculated result matrix");
  const body = document.createElement("tbody");

  for (const row of matrix) {
    const tableRow = document.createElement("tr");
    for (const value of row) {
      const cell = document.createElement("td");
      cell.textContent = formatNumber(value);
      tableRow.append(cell);
    }
    body.append(tableRow);
  }
  table.append(body);
  return table;
}

function showResult(title, meta, value, matrixResult) {
  resultTitle.textContent = title;
  resultMeta.textContent = meta;
  resultValue.replaceChildren();

  if (matrixResult) {
    resultValue.append(renderMatrix(value));
  } else {
    const scalar = document.createElement("div");
    scalar.className = "scalar-result";
    scalar.textContent = formatNumber(value);
    resultValue.append(scalar);
  }

  resultPlaceholder.hidden = true;
  resultContent.hidden = false;
  latestResult = { title, value, matrixResult };
}

function calculate() {
  resultContent.hidden = true;
  resultPlaceholder.hidden = false;
  latestResult = null;

  const first = getMatrix(matrixASelect.value);
  if (!first) {
    showMessage(operationMessage, "Choose a matrix for A first.", true);
    return;
  }
  const second = OPERATIONS[activeOperation].needsSecond
    ? getMatrix(matrixBSelect.value)
    : null;
  if (OPERATIONS[activeOperation].needsSecond && !second) {
    showMessage(operationMessage, "Choose a matrix for B first.", true);
    return;
  }

  try {
    let value;
    let meta;
    let matrixResult = true;
    switch (activeOperation) {
      case "add":
        value = addMatrices(first.values, second.values);
        meta = `A + B · ${value.length} × ${value[0].length}`;
        break;
      case "multiply":
        value = multiplyMatrices(first.values, second.values);
        meta = `A × B · ${value.length} × ${value[0].length}`;
        break;
      case "determinant":
        value = determinant(first.values);
        meta = `det(${first.name})`;
        matrixResult = false;
        break;
      case "inverse":
        value = inverse(first.values);
        meta = `${first.name}⁻¹ · ${value.length} × ${value[0].length}`;
        break;
      case "transpose":
        value = transposeMatrix(first.values);
        meta = `${first.name}ᵀ · ${value.length} × ${value[0].length}`;
        break;
      default:
        throw new Error("Choose a supported matrix operation.");
    }

    validateResult(value, matrixResult);
    showResult(OPERATIONS[activeOperation].label, meta, value, matrixResult);
    showMessage(operationMessage, "");
  } catch (error) {
    showMessage(operationMessage, error.message || "The calculation could not be completed.", true);
  }
}

function deleteMatrix(id) {
  const matrix = getMatrix(id);
  if (!matrix) return;
  matrices = matrices.filter((item) => item.id !== id);
  if (!saveMatrices()) {
    matrices.push(matrix);
    renderLibrary();
    return;
  }
  renderLibrary();
  latestResult = null;
  resultContent.hidden = true;
  resultPlaceholder.hidden = false;
  showMessage(formMessage, `"${matrix.name}" deleted.`);
}

form.addEventListener("submit", (event) => {
  event.preventDefault();
  showMessage(formMessage, "");

  const name = nameInput.value.trim();
  if (!name) {
    showMessage(formMessage, "Give your matrix a name.", true);
    nameInput.focus();
    return;
  }

  let values;
  try {
    values = parseMatrix(valuesInput.value);
  } catch (error) {
    showMessage(formMessage, error.message, true);
    valuesInput.focus();
    return;
  }

  const existing = matrices.find(
    (matrix) => matrix.name.toLocaleLowerCase() === name.toLocaleLowerCase(),
  );
  const previous = existing ? { ...existing } : null;
  if (existing) {
    existing.values = values;
  } else {
    matrices.push({ id: createMatrixId(), name, values });
  }

  if (!saveMatrices()) {
    if (previous) {
      matrices = matrices.map((matrix) =>
        matrix.name.toLocaleLowerCase() === name.toLocaleLowerCase() ? previous : matrix,
      );
    } else {
      matrices.pop();
    }
    renderLibrary();
    return;
  }

  renderLibrary();
  showMessage(formMessage, existing ? `"${name}" updated.` : `"${name}" saved.`);
  valuesInput.value = "";
  nameInput.value = "";
  nameInput.focus();
  showMessage(operationMessage, "");
});

document.querySelector("#example-button").addEventListener("click", () => {
  nameInput.value = "Example matrix";
  valuesInput.value = "1  2  3\n4  5  6";
  nameInput.focus();
  showMessage(formMessage, "Example values added. Save the matrix when you're ready.");
});

for (const button of operationButtons) {
  button.addEventListener("click", () => setOperation(button.dataset.operation));
}

calculateButton.addEventListener("click", calculate);
matrixASelect.addEventListener("change", () => showMessage(operationMessage, ""));
matrixBSelect.addEventListener("change", () => showMessage(operationMessage, ""));

clearButton.addEventListener("click", () => {
  const previous = matrices;
  matrices = [];
  if (!saveMatrices()) {
    matrices = previous;
    renderLibrary();
    return;
  }
  renderLibrary();
  latestResult = null;
  resultContent.hidden = true;
  resultPlaceholder.hidden = false;
  showMessage(formMessage, "All saved matrices cleared.");
});

copyButton.addEventListener("click", async () => {
  if (!latestResult) return;
  const text = latestResult.matrixResult
    ? latestResult.value.map((row) => row.map(formatNumber).join("\t")).join("\n")
    : formatNumber(latestResult.value);

  try {
    await navigator.clipboard.writeText(text);
    copyButton.textContent = "Copied";
    window.setTimeout(() => {
      copyButton.textContent = "Copy result";
    }, 1600);
  } catch (error) {
    console.error("Could not copy the result:", error);
    showMessage(operationMessage, "Could not copy the result. Select and copy it instead.", true);
  }
});

function initialize() {
  renderLibrary();
  setOperation(activeOperation);
}

initialize();
