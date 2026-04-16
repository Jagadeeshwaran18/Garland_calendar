// App State
let currentDate = new Date();
let selectedDates = JSON.parse(localStorage.getItem('selectedDates')) || [];

// DOM Elements
const monthDisplay = document.getElementById('currentMonth');
const calendarGrid = document.getElementById('calendarGrid');
const prevBtn = document.getElementById('prevMonth');
const nextBtn = document.getElementById('nextMonth');
const printBtn = document.getElementById('btnPrint');
const countDisplay = document.getElementById('selectedCount');
const modal = document.getElementById('summaryModal');
const summaryBody = document.getElementById('summaryBody');
const closeBtn = document.getElementById('closeModal');
const confirmBtn = document.getElementById('confirmPrint');

// Initialization
function init() {
    renderCalendar();
    updateUI();
    setupEventListeners();
}

// Render Calendar Logic
function renderCalendar() {
    calendarGrid.innerHTML = '';
    
    const year = currentDate.getFullYear();
    const month = currentDate.getMonth();
    
    // Set Header
    const monthNames = ["January", "February", "March", "April", "May", "June",
        "July", "August", "September", "October", "November", "December"];
    monthDisplay.textContent = `${monthNames[month]} ${year}`;
    
    // Get first day of month and total days
    const firstDay = new Date(year, month, 1).getDay();
    const daysInMonth = new Date(year, month + 1, 0).getDate();
    
    // Previous month's empty slots
    for (let i = 0; i < firstDay; i++) {
        const emptyDiv = document.createElement('div');
        emptyDiv.classList.add('day', 'empty');
        calendarGrid.appendChild(emptyDiv);
    }
    
    // Month days
    const today = new Date();
    for (let day = 1; day <= daysInMonth; day++) {
        const dayDiv = document.createElement('div');
        dayDiv.classList.add('day');
        dayDiv.textContent = day;
        
        const dateKey = `${year}-${String(month + 1).padStart(2, '0')}-${String(day).padStart(2, '0')}`;
        
        // Mark selected
        if (selectedDates.includes(dateKey)) {
            dayDiv.classList.add('selected');
        }
        
        // Mark today
        if (day === today.getDate() && month === today.getMonth() && year === today.getFullYear()) {
            dayDiv.classList.add('today');
        }
        
        dayDiv.addEventListener('click', () => toggleDate(dateKey));
        calendarGrid.appendChild(dayDiv);
    }
}

// Selection Logic
function toggleDate(dateKey) {
    const index = selectedDates.indexOf(dateKey);
    if (index === -1) {
        selectedDates.push(dateKey);
    } else {
        selectedDates.splice(index, 1);
    }
    
    localStorage.setItem('selectedDates', JSON.stringify(selectedDates));
    renderCalendar();
    updateUI();
    
    // Haptic feedback simulation (visual)
    if ('vibrate' in navigator) {
        navigator.vibrate(10);
    }
}

// UI Sync
function updateUI() {
    countDisplay.textContent = selectedDates.length;
    printBtn.disabled = selectedDates.length === 0;
}

// Event Listeners
function setupEventListeners() {
    prevBtn.addEventListener('click', () => {
        currentDate.setMonth(currentDate.getMonth() - 1);
        renderCalendar();
    });
    
    nextBtn.addEventListener('click', () => {
        currentDate.setMonth(currentDate.getMonth() + 1);
        renderCalendar();
    });
    
    printBtn.addEventListener('click', showSummary);
    
    closeBtn.addEventListener('click', () => {
        modal.classList.remove('active');
    });
    
    confirmBtn.addEventListener('click', () => {
        window.print();
        resetApp();
    });
    
    // Close modal on outside click
    window.addEventListener('click', (e) => {
        if (e.target === modal) {
            modal.classList.remove('active');
        }
    });
}

// Print & Reset Logic
function showSummary() {
    // Sort dates for better display
    const sortedDates = [...selectedDates].sort();
    
    // Constants for calculation
    const GARLANDS_PER_DAY = 2;
    const PRICE_PER_GARLAND = 300;
    
    // Calculate Totals
    const totalDays = selectedDates.length;
    const totalGarlands = totalDays * GARLANDS_PER_DAY;
    const totalRupees = totalGarlands * PRICE_PER_GARLAND;

    let tableRows = sortedDates.map(d => {
        const dateObj = new Date(d);
        const dayName = dateObj.toLocaleDateString(undefined, { weekday: 'long' });
        const dateFormatted = dateObj.toLocaleDateString(undefined, { month: 'short', day: 'numeric' });
        const dayTotalRupee = GARLANDS_PER_DAY * PRICE_PER_GARLAND;
        
        return `
            <tr>
                <td>${dayName}</td>
                <td>${dateFormatted}</td>
                <td style="text-align: center;">${GARLANDS_PER_DAY}</td>
                <td style="text-align: right;"><span class="rupee-symbol">₹</span>${dayTotalRupee}</td>
            </tr>
        `;
    }).join('');

    summaryBody.innerHTML = `
        <p>Selection Summary for <strong>${totalDays}</strong> Days</p>
        
        <div class="summary-table-container">
            <table class="summary-table">
                <thead>
                    <tr>
                        <th>Day</th>
                        <th>Date</th>
                        <th style="text-align: center;">Garlands</th>
                        <th style="text-align: right;">Amount</th>
                    </tr>
                </thead>
                <tbody>
                    ${tableRows}
                </tbody>
                <tfoot>
                    <tr class="total-row">
                        <td colspan="2">TOTAL</td>
                        <td style="text-align: center;">${totalGarlands}</td>
                        <td style="text-align: right;"><span class="rupee-symbol">₹</span>${totalRupees}</td>
                    </tr>
                </tfoot>
            </table>
        </div>
        
        <p style="margin-top: 20px; font-size: 0.8rem; color: var(--text-secondary);">
            * Rate calculated at ₹300 per garland.
        </p>
        <p style="margin-top: 8px; font-size: 0.8rem; color: var(--danger-color);">
            Note: Confirming will reset your current selection.
        </p>
    `;
    
    modal.classList.add('active');
}

function formatDate(dateStr) {
    const options = { weekday: 'long', year: 'numeric', month: 'long', day: 'numeric' };
    return new Date(dateStr).toLocaleDateString(undefined, options);
}

function resetApp() {
    selectedDates = [];
    localStorage.removeItem('selectedDates');
    modal.classList.remove('active');
    renderCalendar();
    updateUI();
}

// Run App
init();
