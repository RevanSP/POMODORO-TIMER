let timer;
let timeLeft;
let isRunning = false;
let currentMode = "pomodoro";
let pomodoroCount = 0;
let totalMinutes = 0;
let currentStreak = 0;

const durations = {
  pomodoro: 25 * 60,
  short: 5 * 60,
  long: 15 * 60,
};

const labels = {
  pomodoro: "Focus Time",
  short: "Short Break",
  long: "Long Break",
};

const circumference = 2 * Math.PI * 130;

function initTimer() {
  timeLeft = durations[currentMode];
  updateDisplay();
  updateProgressRing();
}

function updateDisplay() {
  const minutes = Math.floor(timeLeft / 60);
  const seconds = timeLeft % 60;
  document.getElementById("timer-display").textContent = `${minutes
    .toString()
    .padStart(2, "0")}:${seconds.toString().padStart(2, "0")}`;
  document.getElementById("session-label").textContent = labels[currentMode];

  if (isRunning) {
    document.title = `${minutes}:${seconds.toString().padStart(2, "0")} - ${
      labels[currentMode]
    }`;
  } else {
    document.title = "Pomodoro Timer - Focus & Productivity";
  }
}

function updateProgressRing() {
  const progress = timeLeft / durations[currentMode];
  const offset = circumference * (1 - progress);
  document.getElementById("progress-ring").style.strokeDashoffset = offset;
}

function toggleTimer() {
  if (isRunning) {
    pauseTimer();
  } else {
    startTimer();
  }
}

function setButtonsState(isRunning) {
  const buttons = document.querySelectorAll("button");
  buttons.forEach((btn) => {
    const isReset = btn.getAttribute("onclick")?.includes("resetTimer");

    if (!isReset) {
      btn.disabled = isRunning;
      btn.classList.toggle("opacity-40", isRunning);
      btn.classList.toggle("cursor-not-allowed", isRunning);
      btn.classList.toggle("hover:scale-105", !isRunning);
    } else {
      btn.disabled = false;
      btn.classList.remove("opacity-40", "cursor-not-allowed");
      btn.classList.add("hover:scale-105");
    }
  });
}

function initTimer() {
  timeLeft = durations[currentMode];
  updateDisplay();
  updateProgressRing();

  const resetButton = document.querySelector('button[onclick="resetTimer()"]');
  if (resetButton) {
    resetButton.disabled = true;
    resetButton.classList.add("opacity-40", "cursor-not-allowed");
    resetButton.classList.remove("hover:scale-105");
  }
}

function startTimer() {
  isRunning = true;
  setButtonsState(true);
  document.getElementById("start-text").textContent = "Pause";
  document.getElementById("play-icon").setAttribute("data-lucide", "pause");
  lucide.createIcons();
  document.getElementById("timer-display").classList.remove("pulse");

  const resetButton = document.querySelector('button[onclick="resetTimer()"]');
  if (resetButton) {
    resetButton.disabled = false;
    resetButton.classList.remove("opacity-40", "cursor-not-allowed");
    resetButton.classList.add("hover:scale-105");
  }

  timer = setInterval(() => {
    timeLeft--;
    updateDisplay();
    updateProgressRing();

    if (timeLeft === 0) {
      timerComplete();
    }
  }, 1000);
}

function resetTimer() {
  isRunning = false;
  clearInterval(timer);
  setButtonsState(false);
  initTimer();
  document.getElementById("start-text").textContent = "Start";
  document.getElementById("play-icon").setAttribute("data-lucide", "play");
  lucide.createIcons();
  document.getElementById("timer-display").classList.remove("pulse");

  const resetButton = document.querySelector('button[onclick="resetTimer()"]');
  if (resetButton) {
    resetButton.disabled = true;
    resetButton.classList.add("opacity-40", "cursor-not-allowed");
    resetButton.classList.remove("hover:scale-105");
  }
}

function pauseTimer() {
  isRunning = false;
  clearInterval(timer);
  setButtonsState(false);
  document.getElementById("start-text").textContent = "Resume";
  document.getElementById("play-icon").setAttribute("data-lucide", "play");
  lucide.createIcons();
  document.getElementById("timer-display").classList.add("pulse");
}

function timerComplete() {
  isRunning = false;
  clearInterval(timer);

  if (currentMode === "pomodoro") {
    pomodoroCount++;
    currentStreak++;
    totalMinutes += durations.pomodoro / 60;
    updateStats();

    if (document.getElementById("auto-start-breaks").checked) {
      setTimeout(() => {
        switchMode(pomodoroCount % 4 === 0 ? "long" : "short");
        startTimer();
      }, 2000);
    } else {
      switchMode(pomodoroCount % 4 === 0 ? "long" : "short");
    }
  } else {
    totalMinutes += durations[currentMode] / 60;
    updateStats();

    if (document.getElementById("auto-start-breaks").checked) {
      setTimeout(() => {
        switchMode("pomodoro");
        startTimer();
      }, 2000);
    } else {
      switchMode("pomodoro");
    }
  }

  if (document.getElementById("sound-notifications").checked) {
    playNotificationSound();
  }

  if (Notification.permission === "granted") {
    new Notification("Pomodoro Timer", {
      body: `${labels[currentMode]} completed!`,
      icon: "🍅",
    });
  }

  document.getElementById("start-text").textContent = "Start";
  document.getElementById("play-icon").setAttribute("data-lucide", "play");
  lucide.createIcons();
}

function switchMode(mode) {
  if (isRunning) pauseTimer();

  currentMode = mode;

  document.querySelectorAll('[id^="tab-"]').forEach((tab) => {
    tab.classList.remove(
      "bg-white/20",
      "shadow-[0_0_8px_rgba(255,255,255,0.3)]",
      "border",
      "border-white/30",
      "text-white"
    );
    tab.classList.add("text-gray-200", "hover:bg-white/10");
  });

  const activeTab = document.getElementById(`tab-${mode}`);
  activeTab.classList.remove("text-gray-200", "hover:bg-white/10");
  activeTab.classList.add(
    "bg-white/20",
    "backdrop-blur-md",
    "shadow-[0_0_8px_rgba(255,255,255,0.3)]",
    "border",
    "border-white/30",
    "text-white"
  );

  resetTimer();
}

function updateStats() {
  document.getElementById("pomodoro-count").textContent = pomodoroCount;
  const hours = Math.floor(totalMinutes / 60);
  const mins = totalMinutes % 60;
  document.getElementById("total-time").textContent = `${hours}h ${mins}m`;
  document.getElementById("current-streak").textContent = currentStreak;
}

function toggleSettings() {
  const panel = document.getElementById("settings-panel");
  const arrow = document.getElementById("settings-arrow");

  if (panel.classList.contains("hidden")) {
    panel.classList.remove("hidden");
    arrow.setAttribute("data-lucide", "chevron-up");
  } else {
    panel.classList.add("hidden");
    arrow.setAttribute("data-lucide", "chevron-down");
  }
  lucide.createIcons();
}

function openModal() {
  const modal = document.getElementById("settings-modal");
  const modalContent = document.getElementById("modal-content");

  modal.classList.remove("hidden");
  modal.classList.add("flex");

  setTimeout(() => {
    modalContent.classList.remove("scale-95", "opacity-0");
    modalContent.classList.add("scale-100", "opacity-100");
  }, 10);

  lucide.createIcons();
}

function closeModal() {
  const modal = document.getElementById("settings-modal");
  const modalContent = document.getElementById("modal-content");

  modalContent.classList.remove("scale-100", "opacity-100");
  modalContent.classList.add("scale-95", "opacity-0");

  setTimeout(() => {
    modal.classList.add("hidden");
    modal.classList.remove("flex");
  }, 200);
}

function applySettings() {
  durations.pomodoro =
    parseInt(document.getElementById("pomodoro-duration").value) * 60;
  durations.short =
    parseInt(document.getElementById("short-duration").value) * 60;
  durations.long =
    parseInt(document.getElementById("long-duration").value) * 60;

  resetTimer();
  closeModal();

  const successMsg = document.createElement("div");
  successMsg.className = `
    fixed top-4 right-4 glass2 text-white px-6 py-3 rounded-xl shadow-[0_0_15px_rgba(255,255,255,0.3)]
    border border-white/20 backdrop-blur-md flex items-center gap-2 z-50 transition-all duration-300
  `;
  successMsg.innerHTML = `
    <i data-lucide="check-circle" class="text-white/90" size="20"></i>
    <span class="text-sm font-semibold tracking-wide">Settings saved successfully!</span>
  `;
  document.body.appendChild(successMsg);
  lucide.createIcons();

  setTimeout(() => {
    successMsg.style.opacity = "0";
    successMsg.style.transform = "translateX(100%)";
    successMsg.style.transition = "all 0.4s ease";
    setTimeout(() => successMsg.remove(), 400);
  }, 2000);
}

function playNotificationSound() {
  const audioContext = new (window.AudioContext || window.webkitAudioContext)();
  const oscillator = audioContext.createOscillator();
  const gainNode = audioContext.createGain();

  oscillator.connect(gainNode);
  gainNode.connect(audioContext.destination);

  oscillator.frequency.value = 800;
  oscillator.type = "sine";

  gainNode.gain.setValueAtTime(0.3, audioContext.currentTime);
  gainNode.gain.exponentialRampToValueAtTime(
    0.01,
    audioContext.currentTime + 0.5
  );

  oscillator.start(audioContext.currentTime);
  oscillator.stop(audioContext.currentTime + 0.5);
}

if (Notification.permission === "default") {
  Notification.requestPermission();
}

document.addEventListener("keydown", (e) => {
  if (e.code === "Space" && e.target.tagName !== "INPUT") {
    e.preventDefault();
    toggleTimer();
  } else if (e.code === "KeyR" && e.target.tagName !== "INPUT") {
    resetTimer();
  } else if (e.code === "Escape") {
    closeModal();
  }
});

initTimer();
["pomodoro-duration", "short-duration", "long-duration"].forEach((id) => {
  const input = document.getElementById(id);
  input.addEventListener("input", () => {
    if (input.value > 60) input.value = 60;
    if (input.value < 1) input.value = 1;
  });
});

lucide.createIcons();