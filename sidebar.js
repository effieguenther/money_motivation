document.addEventListener('DOMContentLoaded', () => {
  const moneyDisplay = document.getElementById('money-display');
  const hourlyWageInput = document.getElementById('hourly-wage');
  const startBtn = document.getElementById('start-btn');
  const stopBtn = document.getElementById('stop-btn');
  const stopwatchInputs = document.getElementById('stopwatch-inputs');
  const salaryInputs = document.getElementById('salary-inputs');
  const yearlySalaryInput = document.getElementById('yearly-salary');
  const startTimeInput = document.getElementById('start-time');
  const endTimeInput = document.getElementById('end-time');
  const daysPerWeekInput = document.getElementById('days-per-week');
  const timePassedDisplay = document.getElementById('time-passed-display');
  const addToBankBtn = document.getElementById('add-to-bank-btn');
  const bankRows = document.getElementById('bank-rows');
  const stopwatchModeBtn = document.getElementById('stopwatch-mode-btn');
  const salaryModeBtn = document.getElementById('salary-mode-btn');
  const clearBtn = document.getElementById('clear-btn');
  const clearBankBtn = document.getElementById('clear-bank-btn');
  const bankTotalRow = document.getElementById('bank-total-row');

  let timer = null;
  let lastTick = null;
  let salaryTimer = null;
  let elapsedSeconds = 0;
  let stopwatchEarned = 0;
  let salaryEarned = 0;
  let modeToggle = 'stopwatch';
  let bankData = {};

  function updateDisplay() {
    if (modeToggle === 'stopwatch') {
      moneyDisplay.textContent = `$${stopwatchEarned.toFixed(2)}`;
    } else {
      moneyDisplay.textContent = `$${salaryEarned.toFixed(2)}`;
    }
  }

  function formatTime(seconds) {
    const hrs = Math.floor(seconds / 3600);
    const mins = Math.floor((seconds % 3600) / 60);
    const secs = Math.floor(seconds % 60);
    return `${hrs.toString().padStart(2, '0')}:${mins.toString().padStart(2, '0')}:${secs.toString().padStart(2, '0')}`;
  }

  function updateTimePassedDisplay() {
    timePassedDisplay.textContent = `Time Passed: ${formatTime(elapsedSeconds)}`;
  }

  // Load persisted data from chrome.storage
  function loadPersistedData() {
    if (!window.chrome || !chrome.storage) return;
    chrome.storage.local.get([
      'hourlyWage', 'elapsedSeconds', 'stopwatchEarned', 'salaryEarned', 'mode',
      'yearlySalary', 'daysPerWeek', 'startTime', 'endTime'
    ], (data) => {
      if (typeof data.hourlyWage !== 'undefined') hourlyWageInput.value = data.hourlyWage;
      if (typeof data.elapsedSeconds !== 'undefined') elapsedSeconds = data.elapsedSeconds;
      if (typeof data.stopwatchEarned !== 'undefined') stopwatchEarned = data.stopwatchEarned;
      if (typeof data.salaryEarned !== 'undefined') salaryEarned = data.salaryEarned;
      if (typeof data.yearlySalary !== 'undefined') yearlySalaryInput.value = data.yearlySalary;
      if (typeof data.daysPerWeek !== 'undefined') daysPerWeekInput.value = data.daysPerWeek;
      if (typeof data.startTime !== 'undefined') startTimeInput.value = data.startTime;
      if (typeof data.endTime !== 'undefined') endTimeInput.value = data.endTime;
      if (typeof data.mode !== 'undefined') {
        modeToggle = data.mode;
        if (data.mode === 'salary') {
          startSalaryTimer();
        }
      }
      updateDisplay();
      updateTimePassedDisplay();
      updateModeUI();
      updateModeButtons();
    });
  }

  // Save data to chrome.storage
  function persistData() {
    if (!window.chrome || !chrome.storage) return;
    chrome.storage.local.set({
      hourlyWage: hourlyWageInput.value,
      elapsedSeconds,
      stopwatchEarned,
      salaryEarned,
      mode: modeToggle,
      yearlySalary: yearlySalaryInput.value,
      daysPerWeek: daysPerWeekInput.value,
      startTime: startTimeInput.value,
      endTime: endTimeInput.value
    });
  }

  function tick() {
    const now = Date.now();
    if (lastTick) {
      const seconds = (now - lastTick) / 1000;
      elapsedSeconds += seconds;
      const hourly = parseFloat(hourlyWageInput.value) || 0;
      stopwatchEarned += (hourly / 3600) * seconds;
      updateDisplay();
      updateTimePassedDisplay();
      persistData();
    }
    lastTick = now;
  }

  function setButtonStates(running) {
    if (running) {
      startBtn.disabled = true;
      stopBtn.disabled = false;
      hourlyWageInput.disabled = true;
    } else {
      startBtn.disabled = false;
      stopBtn.disabled = true;
      hourlyWageInput.disabled = false;
    }
  }

  function updateModeUI() {
    if (modeToggle === 'stopwatch') {
      stopwatchInputs.style.display = '';
      salaryInputs.style.display = 'none';
    } else {
      stopwatchInputs.style.display = 'none';
      salaryInputs.style.display = '';
    }
  }

  // Helper to set selected mode button
  function updateModeButtons() {
    if (modeToggle === 'stopwatch') {
      stopwatchModeBtn.classList.add('selected');
      salaryModeBtn.classList.remove('selected');
    } else {
      salaryModeBtn.classList.add('selected');
      stopwatchModeBtn.classList.remove('selected');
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
      salaryEarned = 0;
      updateDisplay();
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
    salaryEarned = earned;
    updateDisplay();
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

  hourlyWageInput.addEventListener('change', resetStopwatchData);

  // Button click handlers
  stopwatchModeBtn.addEventListener('click', () => {
    if (modeToggle !== 'stopwatch') {
      modeToggle = 'stopwatch';
      updateModeUI();
      updateDisplay();
      updateModeButtons();
      stopSalaryTimer();
      persistData();
      // loadBankDataAndRender();
    }
  });
  salaryModeBtn.addEventListener('click', () => {
    if (modeToggle !== 'salary') {
      modeToggle = 'salary';
      updateModeUI();
      updateDisplay();
      updateModeButtons();
      startSalaryTimer();
      persistData();
    }
  });

  [yearlySalaryInput, startTimeInput, endTimeInput, daysPerWeekInput].forEach(input => {
    input.addEventListener('change', updateSalaryDisplay);
  });

  // Update persist on relevant changes
  hourlyWageInput.addEventListener('change', persistData);
  yearlySalaryInput.addEventListener('change', persistData);
  daysPerWeekInput.addEventListener('change', persistData);
  startTimeInput.addEventListener('change', persistData);
  endTimeInput.addEventListener('change', persistData);

  // Reset stopwatch data on mode change or wage change
  function resetStopwatchData() {
    stopwatchEarned = 0;
    elapsedSeconds = 0;
    updateDisplay();
    updateTimePassedDisplay();
    persistData();
  }

  // Helper to get today's date string (YYYY-MM-DD)
  function getTodayKey() {
    const now = new Date();
    const result = now.toISOString().slice(0, 10);
    console.log('Today key:', result);
    return result;
  }

  // Helper to format date as 'Mon DD, YYYY'
  function formatDisplayDate(dateStr) {
    // Parse as local date, not UTC
    const [year, month, day] = dateStr.split('-').map(Number);
    const date = new Date(year, month - 1, day); // month is 0-based
    return date.toLocaleDateString('en-US', {
      year: 'numeric',
      month: 'short',
      day: '2-digit'
    });
  }

  // Helper to format seconds as HH:MM:SS
  function formatHMS(seconds) {
    const hrs = Math.floor(seconds / 3600);
    const mins = Math.floor((seconds % 3600) / 60);
    const secs = Math.floor(seconds % 60);
    return `${hrs.toString().padStart(2, '0')}:${mins.toString().padStart(2, '0')}:${secs.toString().padStart(2, '0')}`;
  }

  // Helper to format HH:MM:SS as HH:MM
  function formatHM(hms) {
    return hms.split(':').slice(0, 2).join(':');
  }

  // --- TEST DATA FOR BANK (for UI preview, remove in production) ---
  function addTestBankData() {
    if (!window.chrome || !chrome.storage) return;
    const today = new Date();
    const testBankData = {};
    for (let i = 0; i < 5; i++) {
      const d = new Date(today);
      d.setDate(today.getDate() - i);
      const key = d.toISOString().slice(0, 10);
      testBankData[key] = { amount: 100 + i * 23.45, time: '00:00:00' }; // Example values
    }
    chrome.storage.local.set({ bankData: testBankData }, loadBankDataAndRender);
  }

  // Render bank rows and total
  function renderBankRows(bankData) {
    bankRows.innerHTML = '';
    let totalAmount = 0;
    let totalTimeSeconds = 0;
    const today = getTodayKey();
    let keys = Object.keys(bankData);
    let hasToday = keys.includes(today);
    if (!hasToday) {
      bankData[today] = { amount: 0, time: '00:00:00' };
      keys.push(today);
    }
    keys = keys.sort().reverse();
    if (keys.length === 0) {
      bankRows.innerHTML = `<div style="display:flex;justify-content:space-between;align-items:center;width:100%;box-sizing:border-box;padding:2px 0;word-break:break-all;"><span>${formatDisplayDate(today)}</span><span>00:00</span><span>$0.00</span></div>`;
      bankTotalRow.innerHTML = `<div style="display:flex;justify-content:space-between;align-items:center;width:100%;padding:2px 0;word-break:break-all;"><span>Total</span><span>00:00</span><span>$0.00</span></div>`;
      return;
    }
    keys.forEach((date, idx) => {
      let row = bankData[date];
      let amount, time;
      if (typeof row === 'number') {
        amount = row;
        time = '00:00:00';
      } else {
        amount = row.amount || 0;
        time = row.time || '00:00:00';
      }
      totalAmount += amount;
      // Convert HH:MM:SS to seconds
      const [h, m, s] = time.split(':').map(Number);
      totalTimeSeconds += h * 3600 + m * 60 + s;
      const bg = idx % 2 === 1 ? 'background:#fffbe6;' : '';
      bankRows.innerHTML += `<div style="display:flex;justify-content:space-between;align-items:center;width:100%;box-sizing:border-box;padding:2px 0;word-break:break-all;${bg}"><span>${formatDisplayDate(date)}</span><span>${formatHM(time)}</span><span>$${amount.toFixed(2)}</span></div>`;
    });
    // Format total time as HH:MM
    const totalH = Math.floor(totalTimeSeconds / 3600);
    const totalM = Math.floor((totalTimeSeconds % 3600) / 60);
    bankTotalRow.innerHTML = `<div style="display:flex;justify-content:space-between;align-items:center;width:100%;padding:2px 0;word-break:break-all;border-top:1px solid #eee;"><span>Total</span><span>${totalH.toString().padStart(2,'0')}:${totalM.toString().padStart(2,'0')}</span><span>$${totalAmount.toFixed(2)}</span></div>`;
  }

  // Load bank data from chrome.storage (once)
  function loadBankDataAndRender() {
    if (!window.chrome || !chrome.storage) return;
    chrome.storage.local.get(['bankData'], (data) => {
      bankData = data.bankData || {};
      if (Object.keys(bankData).length === 0) {
        addTestBankData();
      } else {
        renderBankRows(bankData);
      }
    });
  }

  // Add to bank handler (no storage read)
  addToBankBtn.addEventListener('click', () => {
    const today = getTodayKey();
    const addAmount = parseFloat(stopwatchEarned) || 0;
    const timePassed = formatHMS(elapsedSeconds);
    if (!bankData[today]) bankData[today] = { amount: 0, time: '00:00:00' };
    bankData[today].amount += addAmount;
    bankData[today].time = timePassed;
    chrome.storage.local.set({ bankData }, () => {
      renderBankRows(bankData);
      stopwatchEarned = 0;
      elapsedSeconds = 0;
      updateDisplay();
      updateTimePassedDisplay();
      persistData();
    });
  });

  // Clear bank handler
  clearBankBtn.addEventListener('click', () => {
    bankData = {};
    chrome.storage.local.set({ bankData }, () => {
      renderBankRows(bankData);
    });
  });

  clearBtn.addEventListener('click', () => {
    stopwatchEarned = 0;
    elapsedSeconds = 0;
    updateDisplay();
    updateTimePassedDisplay();
    persistData();
  });

  // On load
  loadBankDataAndRender()
  loadPersistedData();
  updateModeUI();
  setButtonStates(false);
  updateDisplay();
  updateModeButtons();
  if (modeToggle.value === 'salary') {
    startSalaryTimer();
  }
});
