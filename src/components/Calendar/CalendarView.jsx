import React, { useState } from 'react';
import { Calendar, Plus, Bell, X, Star } from 'lucide-react';
import styles from './CalendarView.module.css';

const CalendarView = ({ festivalData, reminders, setReminders }) => {
  const [currentMonth, setCurrentMonth] = useState(new Date().getMonth());
  const [currentYear] = useState(2025);
  const [selectedDate, setSelectedDate] = useState(null);
  const [showReminderModal, setShowReminderModal] = useState(false);
  const [reminderText, setReminderText] = useState('');

  const months = [
    'January', 'February', 'March', 'April', 'May', 'June',
    'July', 'August', 'September', 'October', 'November', 'December'
  ];

  const getAllFestivals = () => {
    const allFestivals = [];
    Object.entries(festivalData).forEach(([country, festivals]) => {
      festivals.forEach(festival => {
        allFestivals.push({ ...festival, country });
      });
    });
    return allFestivals;
  };

  const festivals = getAllFestivals();

  const getDaysInMonth = (month, year) => {
    return new Date(year, month + 1, 0).getDate();
  };

  const getFirstDayOfMonth = (month, year) => {
    return new Date(year, month, 1).getDay();
  };

  const getDateString = (year, month, day) => {
    return `${year}-${(month + 1).toString().padStart(2, '0')}-${day.toString().padStart(2, '0')}`;
  };

  const hasEventOnDate = (year, month, day) => {
    const dateString = getDateString(year, month, day);
    
    // Check for festivals
    const hasFestival = festivals.some(festival => {
      const festivalDate = new Date(festival.date);
      const festivalDateString = `${festivalDate.getFullYear()}-${(festivalDate.getMonth() + 1).toString().padStart(2, '0')}-${festivalDate.getDate().toString().padStart(2, '0')}`;
      return festivalDateString === dateString;
    });

    // Check for custom reminders
    const hasReminder = reminders && reminders.some(reminder => {
      if (reminder.customDate) {
        return reminder.customDate === dateString;
      }
      if (reminder.date) {
        const reminderDate = new Date(reminder.date);
        const reminderDateString = `${reminderDate.getFullYear()}-${(reminderDate.getMonth() + 1).toString().padStart(2, '0')}-${reminderDate.getDate().toString().padStart(2, '0')}`;
        return reminderDateString === dateString;
      }
      return false;
    });

    return hasFestival || hasReminder;
  };

  const handleDateClick = (day) => {
    const dateString = getDateString(currentYear, currentMonth, day);
    setSelectedDate(dateString);
    setShowReminderModal(true);
  };

  const addCustomReminder = () => {
    if (reminderText.trim() && selectedDate) {
      const newReminder = {
        id: Date.now(),
        customDate: selectedDate,
        text: reminderText,
        isCustom: true
      };
      setReminders(prev => [...(prev || []), newReminder]);
      setReminderText('');
      setShowReminderModal(false);
      setSelectedDate(null);
    }
  };

  const getSpecialDatesForMonth = (month) => {
    const specialDates = [];
    
    // Add festivals for this month
    festivals.forEach(festival => {
      const festivalDate = new Date(festival.date);
      if (festivalDate.getMonth() === month && festivalDate.getFullYear() === currentYear) {
        specialDates.push({
          type: 'festival',
          date: festivalDate.getDate(),
          name: festival.name,
          country: festival.country,
          description: festival.description
        });
      }
    });

    // Add custom reminders for this month
    if (reminders) {
      reminders.forEach(reminder => {
        if (reminder.customDate) {
          const reminderDate = new Date(reminder.customDate);
          if (reminderDate.getMonth() === month && reminderDate.getFullYear() === currentYear) {
            specialDates.push({
              type: 'reminder',
              date: reminderDate.getDate(),
              name: reminder.text || 'Custom Reminder',
              isCustom: true
            });
          }
        }
      });
    }

    return specialDates.sort((a, b) => a.date - b.date);
  };

  const renderCalendar = () => {
    const daysInMonth = getDaysInMonth(currentMonth, currentYear);
    const firstDay = getFirstDayOfMonth(currentMonth, currentYear);
    const days = [];

    // Empty cells for days before the first day of the month
    for (let i = 0; i < firstDay; i++) {
      days.push(<div key={`empty-${i}`} className={styles.emptyDay}></div>);
    }

    // Days of the month
    for (let day = 1; day <= daysInMonth; day++) {
      const hasEvent = hasEventOnDate(currentYear, currentMonth, day);
      const isToday = new Date().getDate() === day && 
                     new Date().getMonth() === currentMonth && 
                     new Date().getFullYear() === currentYear;

      days.push(
        <div
          key={day}
          className={`${styles.calendarDay} ${hasEvent ? styles.hasEvent : ''} ${isToday ? styles.today : ''}`}
          onClick={() => handleDateClick(day)}
        >
          {day}
          {hasEvent && <div className={styles.eventDot}></div>}
        </div>
      );
    }

    return days;
  };

  const specialDates = getSpecialDatesForMonth(currentMonth);

  return (
    <div className={styles.calendarContainer}>
      <h2>
        <Calendar className={styles.sectionIcon} />
        Festival Calendar 2025
      </h2>

      {/* Month Navigation */}
      <div className={styles.monthNavigation}>
        <button 
          onClick={() => setCurrentMonth(prev => prev === 0 ? 11 : prev - 1)}
          className={styles.navButton}
        >
          ←
        </button>
        <h3>{months[currentMonth]} {currentYear}</h3>
        <button 
          onClick={() => setCurrentMonth(prev => prev === 11 ? 0 : prev + 1)}
          className={styles.navButton}
        >
          →
        </button>
      </div>

      {/* Calendar Grid */}
      <div className={styles.calendarGrid}>
        <div className={styles.weekdays}>
          {['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'].map(day => (
            <div key={day} className={styles.weekday}>{day}</div>
          ))}
        </div>
        <div className={styles.daysGrid}>
          {renderCalendar()}
        </div>
      </div>

      {/* Special Dates for Current Month */}
      {specialDates.length > 0 && (
        <div className={styles.specialDatesSection}>
          <h3>
            <Star className={styles.starIcon} />
            Special Dates in {months[currentMonth]}
          </h3>
          <div className={styles.specialDatesList}>
            {specialDates.map((item, index) => (
              <div key={index} className={`${styles.specialDateItem} ${styles[item.type]}`}>
                <div className={styles.specialDate}>
                  <span className={styles.dateNumber}>{item.date}</span>
                </div>
                <div className={styles.specialDateInfo}>
                  <h4>{item.name}</h4>
                  {item.country && <p className={styles.country}>{item.country}</p>}
                  {item.description && <p className={styles.description}>{item.description}</p>}
                  {item.isCustom && <span className={styles.customBadge}>Custom</span>}
                </div>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* Reminder Modal */}
      {showReminderModal && (
        <div className={styles.modalOverlay}>
          <div className={styles.modal}>
            <div className={styles.modalHeader}>
              <h3>Add Reminder for {selectedDate}</h3>
              <button 
                onClick={() => {setShowReminderModal(false); setSelectedDate(null); setReminderText('');}}
                className={styles.closeButton}
              >
                <X size={20} />
              </button>
            </div>
            <div className={styles.modalContent}>
              <textarea
                value={reminderText}
                onChange={(e) => setReminderText(e.target.value)}
                placeholder="Enter your reminder text..."
                className={styles.reminderInput}
              />
              <div className={styles.modalActions}>
                <button onClick={addCustomReminder} className={styles.addButton}>
                  <Bell size={16} />
                  Add Reminder
                </button>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default CalendarView;