/**
 * ZenSpace Premium Booking System
 * Logic for Stage Transitions, Calendar, and Persistence
 */

const BookingApp = {
    // Current State
    state: {
        currentStage: 'stage-services',
        selectedService: null,
        selectedDate: null,
        selectedTime: null,
        currentViewDate: new Date()
    },

    // Mock Booked Slots (simulates database)
    bookedSlots: {
        '2026-03-15': ['10:00 AM', '02:00 PM'],
        '2026-03-20': ['09:00 AM', '11:00 AM', '04:00 PM']
    },

    init() {
        this.cacheDOM();
        this.bindEvents();
        this.renderCalendar();
    },

    cacheDOM() {
        // Stages
        this.stages = document.querySelectorAll('.stage');
        
        // Navigation / Interaction
        this.serviceCards = document.querySelectorAll('.service-card');
        this.calendarGrid = document.getElementById('calendar-days-grid');
        this.timeSlotsGrid = document.getElementById('time-slots-grid');
        this.monthDisplay = document.getElementById('current-month-display');
        this.bookingForm = document.getElementById('booking-form');
        
        // Buttons
        this.prevMonthBtn = document.getElementById('prev-month');
        this.nextMonthBtn = document.getElementById('next-month');
        this.toServicesBtn = document.getElementById('to-services');
        this.toDateTimeBtn = document.getElementById('to-datetime');
        this.viewBookingsBtn = document.getElementById('view-my-bookings');
        this.closeModalBtn = document.querySelector('.close-modal');
        this.modal = document.getElementById('bookings-modal');
    },

    bindEvents() {
        // Service Selection
        this.serviceCards.forEach(card => {
            card.addEventListener('click', () => {
                this.state.selectedService = card.getAttribute('data-service');
                this.goToStage('stage-datetime');
            });
        });

        // Calendar Nav
        this.prevMonthBtn.addEventListener('click', () => this.changeMonth(-1));
        this.nextMonthBtn.addEventListener('click', () => this.changeMonth(1));

        // Form Submission
        this.bookingForm.addEventListener('submit', (e) => this.handleBooking(e));

        // Back Navigation
        this.toServicesBtn.addEventListener('click', () => this.goToStage('stage-services'));
        this.toDateTimeBtn.addEventListener('click', () => this.goToStage('stage-datetime'));

        // Modal Logic
        this.viewBookingsBtn.addEventListener('click', () => this.toggleModal(true));
        this.closeModalBtn.addEventListener('click', () => this.toggleModal(false));
    },

    // --- Navigation Logic ---
    goToStage(stageId) {
        this.stages.forEach(stage => stage.classList.remove('active'));
        document.getElementById(stageId).classList.add('active');
        this.state.currentStage = stageId;
        window.scrollTo({ top: 0, behavior: 'smooth' });
    },

    // --- Calendar Logic ---
    renderCalendar() {
        const year = this.state.currentViewDate.getFullYear();
        const month = this.state.currentViewDate.getMonth();
        
        this.monthDisplay.textContent = new Intl.DateTimeFormat('en-US', { month: 'long', year: 'numeric' }).format(this.state.currentViewDate);

        const firstDay = new Date(year, month, 1).getDay();
        const daysInMonth = new Date(year, month + 1, 0).getDate();
        const today = new Date();
        today.setHours(0,0,0,0);

        this.calendarGrid.innerHTML = '';

        // Fill empty spaces for first week
        for (let i = 0; i < firstDay; i++) {
            const emptyDiv = document.createElement('div');
            emptyDiv.classList.add('calendar-day', 'empty');
            this.calendarGrid.appendChild(emptyDiv);
        }

        // Fill actual days
        for (let d = 1; d <= daysInMonth; d++) {
            const dateObj = new Date(year, month, d);
            const dayDiv = document.createElement('div');
            dayDiv.classList.add('calendar-day');
            dayDiv.textContent = d;

            // Mark Today
            if (dateObj.getTime() === today.getTime()) dayDiv.classList.add('today');
            
            // Mark Past
            if (dateObj < today) dayDiv.classList.add('past');
            
            // Selection Logic
            dayDiv.addEventListener('click', () => {
                const prevActive = this.calendarGrid.querySelector('.active');
                if (prevActive) prevActive.classList.remove('active');
                dayDiv.classList.add('active');
                
                this.state.selectedDate = `${year}-${String(month + 1).padStart(2, '0')}-${String(d).padStart(2, '0')}`;
                this.renderTimeSlots();
            });

            this.calendarGrid.appendChild(dayDiv);
        }
    },

    changeMonth(offset) {
        this.state.currentViewDate.setMonth(this.state.currentViewDate.getMonth() + offset);
        this.renderCalendar();
    },

    // --- Time Slot Logic ---
    renderTimeSlots() {
        const slots = ['09:00 AM', '10:00 AM', '11:00 AM', '12:00 PM', '01:00 PM', '02:00 PM', '03:00 PM', '04:00 PM', '05:00 PM'];
        this.timeSlotsGrid.innerHTML = '';

        const bookedForDate = this.bookedSlots[this.state.selectedDate] || [];

        slots.forEach(slot => {
            const slotItem = document.createElement('div');
            slotItem.classList.add('time-slot');
            slotItem.textContent = slot;

            if (bookedForDate.includes(slot)) {
                slotItem.classList.add('booked');
            } else {
                slotItem.addEventListener('click', () => {
                    const prevSelected = this.timeSlotsGrid.querySelector('.selected');
                    if (prevSelected) prevSelected.classList.remove('selected');
                    slotItem.classList.add('selected');
                    
                    this.state.selectedTime = slot;
                    
                    // Auto-advance to finalize after selection (small delay for feedback)
                    setTimeout(() => {
                        this.goToStage('stage-contact');
                    }, 400);
                });
            }

            this.timeSlotsGrid.appendChild(slotItem);
        });
    },

    // --- Booking Logic ---
    handleBooking(e) {
        e.preventDefault();
        
        const bookingData = {
            id: Date.now(),
            service: this.state.selectedService,
            date: this.state.selectedDate,
            time: this.state.selectedTime,
            userName: document.getElementById('user-name').value,
            userEmail: document.getElementById('user-email').value,
            notes: document.getElementById('user-notes').value
        };

        // Save to LocalStorage
        const existingBookings = JSON.parse(localStorage.getItem('zenBookings') || '[]');
        existingBookings.push(bookingData);
        localStorage.setItem('zenBookings', JSON.stringify(existingBookings));

        // Update Success Message
        const summary = document.getElementById('confirmation-summary');
        summary.textContent = `Your ${bookingData.service === 'studio' ? 'Pro Studio' : bookingData.service === 'meeting' ? 'Meeting Hub' : 'Vibe Lounge'} session is set for ${bookingData.date} at ${bookingData.time}.`;

        this.goToStage('stage-success');
    },

    // --- Modal Logic ---
    toggleModal(show) {
        this.modal.style.display = show ? 'block' : 'none';
        if (show) this.renderBookingsList();
    },

    renderBookingsList() {
        const container = document.getElementById('bookings-list');
        const bookings = JSON.parse(localStorage.getItem('zenBookings') || '[]');
        
        if (bookings.length === 0) {
            container.innerHTML = '<p style="color: grey; text-align:center;">No bookings found yet.</p>';
            return;
        }

        container.innerHTML = bookings.map(b => `
            <div class="booking-item">
                <div style="display:flex; justify-content:space-between; align-items:center;">
                    <h4 style="text-transform: capitalize;">${b.service}</h4>
                    <span style="color: var(--primary); font-size: 0.8rem;">#${b.id.toString().slice(-4)}</span>
                </div>
                <p style="font-size: 0.9rem; margin: 8px 0;">📅 ${b.date} at 🕒 ${b.time}</p>
                <p style="font-size: 0.8rem; color: var(--text-muted);">Guest: ${b.userName}</p>
            </div>
        `).join('');
    }
};

// Start the App
document.addEventListener('DOMContentLoaded', () => BookingApp.init());
