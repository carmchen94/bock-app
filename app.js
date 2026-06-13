// BARF Rechner – Logik
// Alle Werte sind Richtwerte nach gängigen BARF-Empfehlungen.

"use strict";

const STORAGE_KEY = "barf-profiles-v1";

// Fütterungsmenge in % des Körpergewichts je Lebensphase.
const PHASE_PERCENT = {
  puppy2: 7.5, // Welpe 2–4 Monate
  puppy4: 5.5, // Welpe 4–6 Monate
  puppy6: 3.5, // Junghund 6–12 Monate
  adult: 2.5, // Erwachsen
  senior: 2.0, // Senior
};

const PHASE_LABEL = {
  puppy2: "Welpe (2–4 Mon.)",
  puppy4: "Welpe (4–6 Mon.)",
  puppy6: "Junghund (6–12 Mon.)",
  adult: "Erwachsen",
  senior: "Senior",
};

// Aufschlag/Abschlag je nach Aktivität.
const ACTIVITY_FACTOR = { low: 0.85, normal: 1.0, high: 1.2 };

// Anpassung je nach Ziel.
const GOAL_FACTOR = { keep: 1.0, gain: 1.15, lose: 0.85 };

// BARF-Zusammensetzung: 80 % tierisch, 20 % pflanzlich.
// Anteile beziehen sich auf die Gesamtration.
const COMPONENTS = [
  { name: "Muskelfleisch", share: 0.4, note: "Rind, Pute, Huhn …" },
  { name: "Pansen / Blättermagen", share: 0.16, note: "grün, ungewaschen" },
  { name: "Fleischige Knochen (RFK)", share: 0.12, note: "z. B. Hühnerhälse" },
  { name: "Leber", share: 0.04, note: "max. 5 %" },
  { name: "Andere Innereien", share: 0.08, note: "Niere, Milz, Lunge" },
  { name: "Gemüse", share: 0.15, note: "püriert/gedünstet" },
  { name: "Obst", share: 0.05, note: "in Maßen" },
];

// ---------- Berechnung ----------

function computeRation(profile) {
  const { weight, phase, activity, goal } = profile;
  const basePercent = PHASE_PERCENT[phase] ?? PHASE_PERCENT.adult;
  const factor =
    (ACTIVITY_FACTOR[activity] ?? 1) * (GOAL_FACTOR[goal] ?? 1);
  const effectivePercent = basePercent * factor;
  const grams = weight * 1000 * (effectivePercent / 100);
  return {
    grams: Math.round(grams),
    percent: Math.round(effectivePercent * 10) / 10,
    basePercent,
  };
}

function gramsLabel(g) {
  if (g >= 1000) return (g / 1000).toFixed(2).replace(/\.?0+$/, "") + " kg";
  return g + " g";
}

// ---------- Rendering ----------

function renderResult(profile) {
  const { grams, percent, basePercent } = computeRation(profile);

  document.getElementById("r-name").textContent = profile.name || "deinen Hund";
  document.getElementById("r-total").textContent = grams.toLocaleString("de-DE");
  document.getElementById("r-percent").textContent =
    percent.toLocaleString("de-DE");

  const list = document.getElementById("components");
  list.innerHTML = "";
  for (const c of COMPONENTS) {
    const amount = Math.round(grams * c.share);
    const li = document.createElement("li");
    li.innerHTML = `
      <span class="c-name">${c.name} <span class="c-share">· ${c.note}</span></span>
      <span class="c-amount">${gramsLabel(amount)}</span>
      <span class="bar"><i style="width:${(c.share * 100).toFixed(0)}%"></i></span>
    `;
    list.appendChild(li);
  }

  const animal = COMPONENTS.filter((c) =>
    !["Gemüse", "Obst"].includes(c.name)
  ).reduce((s, c) => s + c.share, 0);
  document.getElementById("explain").textContent =
    `Grundwert ${basePercent} % des Körpergewichts (${PHASE_LABEL[profile.phase]}), ` +
    `angepasst an Aktivität und Ziel ergibt ${percent} %. ` +
    `Davon ${Math.round(animal * 100)} % tierische und ` +
    `${Math.round((1 - animal) * 100)} % pflanzliche Anteile.`;

  const result = document.getElementById("result");
  result.hidden = false;
  result.scrollIntoView({ behavior: "smooth", block: "nearest" });
}

function readForm() {
  const weight = parseFloat(document.getElementById("weight").value);
  return {
    name: document.getElementById("name").value.trim(),
    weight: isNaN(weight) ? 0 : weight,
    phase: document.getElementById("phase").value,
    activity: document.getElementById("activity").value,
    goal: document.querySelector('input[name="goal"]:checked').value,
  };
}

function fillForm(profile) {
  document.getElementById("name").value = profile.name || "";
  document.getElementById("weight").value = profile.weight || "";
  document.getElementById("phase").value = profile.phase || "adult";
  document.getElementById("activity").value = profile.activity || "normal";
  const goal = document.querySelector(
    `input[name="goal"][value="${profile.goal || "keep"}"]`
  );
  if (goal) goal.checked = true;
}

// ---------- Persistenz ----------

function loadProfiles() {
  try {
    return JSON.parse(localStorage.getItem(STORAGE_KEY)) || [];
  } catch {
    return [];
  }
}

function saveProfiles(profiles) {
  localStorage.setItem(STORAGE_KEY, JSON.stringify(profiles));
}

function renderProfiles() {
  const profiles = loadProfiles();
  const list = document.getElementById("profile-list");
  const empty = document.getElementById("profiles-empty");
  list.innerHTML = "";
  empty.hidden = profiles.length > 0;

  profiles.forEach((p, i) => {
    const { grams } = computeRation(p);
    const li = document.createElement("li");
    li.innerHTML = `
      <span class="p-info">
        <span class="p-name">${p.name || "Ohne Namen"}</span>
        <span class="p-meta">${p.weight} kg · ${PHASE_LABEL[p.phase]} · ${gramsLabel(
      grams
    )}/Tag</span>
      </span>
      <span class="p-actions">
        <button class="icon-btn" data-load="${i}">Laden</button>
        <button class="icon-btn danger" data-del="${i}">Löschen</button>
      </span>
    `;
    list.appendChild(li);
  });
}

// ---------- Events ----------

document.getElementById("dog-form").addEventListener("submit", (e) => {
  e.preventDefault();
  const profile = readForm();
  if (!profile.weight || profile.weight <= 0) {
    document.getElementById("weight").focus();
    return;
  }
  renderResult(profile);
});

document.getElementById("save-btn").addEventListener("click", () => {
  const profile = readForm();
  if (!profile.weight || profile.weight <= 0) {
    document.getElementById("weight").focus();
    return;
  }
  const profiles = loadProfiles();
  const existing = profile.name
    ? profiles.findIndex(
        (p) => p.name.toLowerCase() === profile.name.toLowerCase()
      )
    : -1;
  if (existing >= 0) profiles[existing] = profile;
  else profiles.push(profile);
  saveProfiles(profiles);
  renderProfiles();
  renderResult(profile);
});

document.getElementById("profile-list").addEventListener("click", (e) => {
  const loadIdx = e.target.getAttribute("data-load");
  const delIdx = e.target.getAttribute("data-del");
  const profiles = loadProfiles();

  if (loadIdx !== null) {
    const p = profiles[Number(loadIdx)];
    if (p) {
      fillForm(p);
      renderResult(p);
    }
  } else if (delIdx !== null) {
    profiles.splice(Number(delIdx), 1);
    saveProfiles(profiles);
    renderProfiles();
  }
});

// Initial
renderProfiles();
