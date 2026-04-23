(function () {
  "use strict";

  const STORAGE_KEY = "habitTracker.v1";

  const SCALE_LABELS = ["1", "2", "3", "4", "5"];

  const SLEEP_HOURS = ["<5", "5–6", "6–7", "7–8", "8+"];

  const MOODS = [
    { id: "great", label: "Great", emoji: "😄" },
    { id: "good", label: "Good", emoji: "🙂" },
    { id: "ok", label: "OK", emoji: "😐" },
    { id: "low", label: "Low", emoji: "😔" },
    { id: "rough", label: "Rough", emoji: "😣" },
  ];

  const ACTIVITY_TAGS = [
    "Workout",
    "Walk / cardio",
    "Stretch / yoga",
    "Deep work",
    "Light tasks",
    "Social time",
    "Outdoors",
    "Reading",
    "Screen break",
    "Therapy / coaching",
    "Cooking",
    "Rest day",
  ];

  /** @returns {string} YYYY-MM-DD */
  function todayISO() {
    const d = new Date();
    const y = d.getFullYear();
    const m = String(d.getMonth() + 1).padStart(2, "0");
    const day = String(d.getDate()).padStart(2, "0");
    return `${y}-${m}-${day}`;
  }

  function emptyEntry(date) {
    return {
      date,
      physical: { energy: null, moved: false },
      mental: { focus: null, calm: null },
      sleep: { hours: null, quality: null },
      emotion: { mood: null },
      activities: { tags: [] },
    };
  }

  function loadStore() {
    try {
      const raw = localStorage.getItem(STORAGE_KEY);
      if (!raw) return { version: 1, days: {} };
      const parsed = JSON.parse(raw);
      if (!parsed || typeof parsed.days !== "object") return { version: 1, days: {} };
      return parsed;
    } catch {
      return { version: 1, days: {} };
    }
  }

  function saveStore(store) {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(store));
  }

  function getEntry(store, date) {
    if (!store.days[date]) store.days[date] = emptyEntry(date);
    return store.days[date];
  }

  function setNested(obj, path, value) {
    const parts = path.split(".");
    let cur = obj;
    for (let i = 0; i < parts.length - 1; i++) {
      const p = parts[i];
      if (!cur[p] || typeof cur[p] !== "object") cur[p] = {};
      cur = cur[p];
    }
    cur[parts[parts.length - 1]] = value;
  }

  function getNested(obj, path) {
    const parts = path.split(".");
    let cur = obj;
    for (const p of parts) {
      if (cur == null) return undefined;
      cur = cur[p];
    }
    return cur;
  }

  const datePicker = document.getElementById("date-picker");
  const saveStatus = document.getElementById("save-status");
  const exportBtn = document.getElementById("export-btn");
  const importInput = document.getElementById("import-input");

  let store = loadStore();
  let currentDate = todayISO();
  let saveFlashTimer = null;

  function flashSaved() {
    saveStatus.textContent = "Saved";
    saveStatus.classList.add("is-ok");
    clearTimeout(saveFlashTimer);
    saveFlashTimer = setTimeout(() => {
      saveStatus.textContent = "";
      saveStatus.classList.remove("is-ok");
    }, 1600);
  }

  function persist() {
    saveStore(store);
    flashSaved();
  }

  function renderPills(container, fieldPath, max) {
    container.innerHTML = "";
    for (let i = 1; i <= max; i++) {
      const btn = document.createElement("button");
      btn.type = "button";
      btn.className = "pill";
      btn.dataset.value = String(i);
      btn.textContent = SCALE_LABELS[i - 1] || String(i);
      btn.addEventListener("click", () => {
        const entry = getEntry(store, currentDate);
        const current = getNested(entry, fieldPath);
        const next = current === i ? null : i;
        setNested(entry, fieldPath, next);
        persist();
        syncUI();
      });
      container.appendChild(btn);
    }
  }

  function renderChips(container, fieldPath, values, multi) {
    container.innerHTML = "";
    values.forEach((val) => {
      const btn = document.createElement("button");
      btn.type = "button";
      btn.className = "chip";
      btn.dataset.value = val;
      btn.textContent = val;
      btn.addEventListener("click", () => {
        const entry = getEntry(store, currentDate);
        if (multi) {
          const arr = getNested(entry, fieldPath) || [];
          const set = new Set(arr);
          if (set.has(val)) set.delete(val);
          else set.add(val);
          setNested(entry, fieldPath, Array.from(set));
        } else {
          const current = getNested(entry, fieldPath);
          setNested(entry, fieldPath, current === val ? null : val);
        }
        persist();
        syncUI();
      });
      container.appendChild(btn);
    });
  }

  function renderMoods(container, fieldPath) {
    container.innerHTML = "";
    MOODS.forEach(({ id, label, emoji }) => {
      const btn = document.createElement("button");
      btn.type = "button";
      btn.className = "mood";
      btn.dataset.value = id;
      btn.textContent = `${emoji} ${label}`;
      btn.addEventListener("click", () => {
        const entry = getEntry(store, currentDate);
        const current = getNested(entry, fieldPath);
        setNested(entry, fieldPath, current === id ? null : id);
        persist();
        syncUI();
      });
      container.appendChild(btn);
    });
  }

  function wireToggle() {
    const el = document.querySelector('[data-field="physical.moved"][data-bool]');
    if (!el) return;
    el.addEventListener("click", () => {
      const entry = getEntry(store, currentDate);
      entry.physical.moved = !entry.physical.moved;
      persist();
      syncUI();
    });
  }

  function syncUI() {
    const entry = getEntry(store, currentDate);

    document.querySelectorAll(".pill").forEach((btn) => {
      const field = btn.closest(".pills")?.dataset.field;
      if (!field) return;
      const v = getNested(entry, field);
      btn.classList.toggle("is-active", v === Number(btn.dataset.value));
    });

    document.querySelectorAll(".chip").forEach((btn) => {
      const wrap = btn.closest(".chips");
      const field = wrap?.dataset.field;
      if (!field) return;
      const multi = wrap.dataset.multi !== undefined;
      const val = btn.dataset.value;
      if (multi) {
        const arr = getNested(entry, field) || [];
        btn.classList.toggle("is-active", arr.includes(val));
      } else {
        btn.classList.toggle("is-active", getNested(entry, field) === val);
      }
    });

    document.querySelectorAll(".mood").forEach((btn) => {
      const field = btn.closest(".moods")?.dataset.field;
      if (!field) return;
      btn.classList.toggle("is-active", getNested(entry, field) === btn.dataset.value);
    });

    const moveBtn = document.querySelector('[data-field="physical.moved"][data-bool]');
    if (moveBtn) {
      moveBtn.classList.toggle("is-on", !!entry.physical.moved);
    }
  }

  function initStaticControls() {
    document.querySelectorAll(".pills").forEach((el) => {
      const field = el.dataset.field;
      if (!field) return;
      if (field === "sleep.hours") return;
      renderPills(el, field, 5);
    });

    const hoursEl = document.querySelector('.chips[data-field="sleep.hours"]');
    if (hoursEl) renderChips(hoursEl, "sleep.hours", SLEEP_HOURS, false);

    const tagsEl = document.querySelector('.chips[data-field="activities.tags"]');
    if (tagsEl) renderChips(tagsEl, "activities.tags", ACTIVITY_TAGS, true);

    const moodsEl = document.querySelector(".moods");
    if (moodsEl && moodsEl.dataset.field) renderMoods(moodsEl, moodsEl.dataset.field);

    wireToggle();
  }

  function onDateChange() {
    currentDate = datePicker.value || todayISO();
    getEntry(store, currentDate);
    syncUI();
  }

  datePicker.value = currentDate;
  datePicker.max = todayISO();
  datePicker.addEventListener("change", onDateChange);

  initStaticControls();
  syncUI();

  exportBtn.addEventListener("click", () => {
    const blob = new Blob([JSON.stringify(store, null, 2)], { type: "application/json" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = `habit-tracker-${currentDate}.json`;
    a.click();
    URL.revokeObjectURL(url);
  });

  importInput.addEventListener("change", () => {
    const file = importInput.files?.[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = () => {
      try {
        const data = JSON.parse(String(reader.result));
        if (!data || typeof data.days !== "object") throw new Error("Invalid file");
        store = { version: 1, days: data.days };
        saveStore(store);
        onDateChange();
        flashSaved();
      } catch {
        saveStatus.textContent = "Import failed — invalid JSON";
        saveStatus.classList.remove("is-ok");
        clearTimeout(saveFlashTimer);
        saveFlashTimer = setTimeout(() => {
          saveStatus.textContent = "";
        }, 2500);
      }
    };
    reader.readAsText(file);
    importInput.value = "";
  });
})();
