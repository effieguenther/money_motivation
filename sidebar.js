document.addEventListener('DOMContentLoaded', () => {
  const moneyDisplay = document.getElementById('money-display');
  const hourlyWageInput = document.getElementById('hourly-wage');
  const startBtn = document.getElementById('start-btn');
  const stopBtn = document.getElementById('stop-btn');
  const modeToggle = document.getElementById('mode-toggle');
  const stopwatchInputs = document.getElementById('stopwatch-inputs');
  const salaryInputs = document.getElementById('salary-inputs');
  const yearlySalaryInput = document.getElementById('yearly-salary');
  const startTimeInput = document.getElementById('start-time');
  const endTimeInput = document.getElementById('end-time');
  const daysPerWeekInput = document.getElementById('days-per-week');

  let timer = null;
  let earned = 0;
  let lastTick = null;
  let salaryTimer = null;

  function updateDisplay() {
    moneyDisplay.textContent = `$${earned.toFixed(2)}`;
  }

  function tick() {
    const now = Date.now();
    if (lastTick) {
      const seconds = (now - lastTick) / 1000;
      const hourly = parseFloat(hourlyWageInput.value) || 0;
      earned += (hourly / 3600) * seconds;
      updateDisplay();
    }
    lastTick = now;
  }

  function setButtonStates(running) {
    if (running) {
      startBtn.disabled = true;
      startBtn.style.background = '#ccc';
      stopBtn.disabled = false;
      stopBtn.style.background = '#27ae60';
    } else {
      startBtn.disabled = false;
      startBtn.style.background = '#27ae60';
      stopBtn.disabled = true;
      stopBtn.style.background = '#ccc';
    }
  }

  function updateModeUI() {
    if (modeToggle.value === 'stopwatch') {
      stopwatchInputs.style.display = '';
      salaryInputs.style.display = 'none';
    } else {
      stopwatchInputs.style.display = 'none';
      salaryInputs.style.display = '';
    }
  }

  function getSecondsWorkedToday() {
    const now = new Date();
    const [startHour, startMin] = startTimeInput.value.split(":").map(Number);
    const [endHour, endMin] = endTimeInput.value.split(":").map(Number);
    const start = new Date(now.getFullYear(), now.getMonth(), now.getDate(), startHour, startMin, 0);
    const end = new Date(now.getFullYear(), now.getMonth(), now.getDate(), endHour, endMin, 0);
    if (now < start) return 0;
    if (now > end) return (end - start) / 1000;
    return (now - start) / 1000;
  }

  function updateSalaryDisplay() {
    const yearly = parseFloat(yearlySalaryInput.value) || 0;
    const daysPerWeek = parseInt(daysPerWeekInput.value) || 1;
    const start = startTimeInput.value;
    const end = endTimeInput.value;
    if (!yearly || !start || !end || !daysPerWeek) {
      moneyDisplay.textContent = "$0.00";
      return;
    }
    const weekly = yearly / 52;
    const daily = weekly / daysPerWeek;
    const [startHour, startMin] = start.split(":").map(Number);
    const [endHour, endMin] = end.split(":").map(Number);
    const totalSeconds = ((endHour * 60 + endMin) - (startHour * 60 + startMin)) * 60;
    const secondsWorked = getSecondsWorkedToday();
    let earned = 0;
    if (totalSeconds > 0) {
      earned = daily * (secondsWorked / totalSeconds);
    }
    moneyDisplay.textContent = `$${earned.toFixed(2)}`;
  }

  function startSalaryTimer() {
    if (!salaryTimer) {
      updateSalaryDisplay();
      salaryTimer = setInterval(updateSalaryDisplay, 1000);
    }
  }

  function stopSalaryTimer() {
    if (salaryTimer) {
      clearInterval(salaryTimer);
      salaryTimer = null;
    }
  }

  startBtn.addEventListener('click', () => {
    if (!timer) {
      lastTick = Date.now();
      timer = setInterval(tick, 1000);
      setButtonStates(true);
    }
  });

  stopBtn.addEventListener('click', () => {
    if (timer) {
      clearInterval(timer);
      timer = null;
      lastTick = null;
      setButtonStates(false);
    }
  });

  hourlyWageInput.addEventListener('change', () => {
    earned = 0;
    updateDisplay();
  });

  modeToggle.addEventListener('change', () => {
    updateModeUI();
    if (modeToggle.value === 'salary') {
      startSalaryTimer();
    } else {
      stopSalaryTimer();
    }
  });

  [yearlySalaryInput, startTimeInput, endTimeInput, daysPerWeekInput].forEach(input => {
    input.addEventListener('change', updateSalaryDisplay);
  });

  updateModeUI();
  setButtonStates(false);
  updateDisplay();

  if (modeToggle.value === 'salary') {
    startSalaryTimer();
  }
});
