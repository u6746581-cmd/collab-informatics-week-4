
const statusFilter = document.querySelector("#status-filter");
const patientList = document.querySelector("#patient-list");
const patientCount = document.querySelector("#patient-count");
const errorMessage = document.querySelector("#error-message");
const cardTemplate = document.querySelector("#patient-card-template");

let allPatients = [];

async function loadPatients() {
  try {
    // TODO 3: Fetch JSON file
    const response = await fetch("patients.json");

    if (!response.ok) {
      throw new Error("Request failed: " + response.status);
    }

    // TODO 4: Parse JSON data
    const jsonText = await response.text();
    const data = JSON.parse(jsonText);

    allPatients = data.clinic.patients;
    renderPatients();

  } catch (error) {
    if (error instanceof SyntaxError) {
      showError("patients.json is not valid JSON. " + error.message);
    } else {
      showError("Could not load patient records. " + error.message);
    }
  }
}

function renderPatients() {
  const selected = statusFilter.value;
  patientList.replaceChildren();

  // TODO 5: Filter patients by status
  const visiblePatients = allPatients.filter(
    p => selected === "all" || p.status === selected
  );

  visiblePatients.forEach(createPatientCard);

  patientCount.textContent =
    visiblePatients.length + " of " + allPatients.length + " patients shown";
}

function createPatientCard(patient) {
  const card = cardTemplate.content.firstElementChild.cloneNode(true);
  card.classList.add(patient.status);

  // TODO 6: Display patient name safely
  const nameHeading = card.querySelector(".patient-name");
  nameHeading.textContent = patient.name;

  card.querySelector(".status-badge").textContent = patient.status;
  card.querySelector(".patient-meta").textContent =
    patient.id + " • " + patient.ward;
  card.querySelector(".patient-condition").textContent =
    "Condition: " + patient.condition;

  // TODO 7: Read nested preferred language safely
  const language =
    patient.contact?.preferredLanguage ?? "Not recorded";

  card.querySelector(".patient-language").textContent =
    "Preferred language: " + language;

  const allergies = patient.allergies ?? [];

  card.querySelector(".patient-allergies").textContent =
    "Allergies: " +
    (allergies.length > 0 ? allergies.join(", ") : "None recorded");

  // TODO 8: Display patient observations
  const observationList = card.querySelector(".observation-list");

  (patient.observations ?? []).forEach(obs => {
    const item = document.createElement("li");
    item.textContent = obs.code + " " + obs.value + " " + obs.unit;
    observationList.append(item);
  });

  card.querySelector(".view-json").addEventListener("click", () => {
    if (typeof showJsonMessage === "function") {
      showJsonMessage(patient);
    }
  });

  patientList.append(card);
}

function showError(message) {
  errorMessage.textContent = message;
  errorMessage.hidden = false;
  patientCount.textContent = "";
}

statusFilter.addEventListener("change", renderPatients);

loadPatients();
