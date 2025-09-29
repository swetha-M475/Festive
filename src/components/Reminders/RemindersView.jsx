import React, { useState, useEffect } from 'react';
import { Bell, Calendar, MapPin, Trash2, Filter, Star, Clock } from 'lucide-react';
import emailjs from '@emailjs/browser';
import styles from './RemindersView.module.css';

const RemindersView = ({ reminders, setReminders, user }) => {
  const [filter, setFilter] = useState('all'); // 'all', 'festivals', 'custom', 'upcoming'
  const [sortBy, setSortBy] = useState('date'); // 'date', 'name', 'type'

  useEffect(() => {
    emailjs.init('ofMQg77RofWPkCNhz'); // Replace with your EmailJS Public Key

    // Check and send due reminders
    const checkAndSendReminders = async () => {
      const today = new Date();
      today.setHours(0, 0, 0, 0); // Normalize to start of day

      const updatedReminders = [...reminders];
      let needsUpdate = false;

      for (let i = 0; i < updatedReminders.length; i++) {
        const reminder = updatedReminders[i];
        if (reminder.sent) continue;

        const reminderDate = new Date(reminder.customDate || reminder.date);
        reminderDate.setHours(0, 0, 0, 0);

        if (reminderDate <= today) {
          // Send email
          const templateParams = {
            to_email: user.email,
            message: `Reminder: ${reminder.text || reminder.festivalName} is today! ${reminder.description || ''}`,
          };

          try {
            await emailjs.send(
                'service_1rbn21t', // Replace with your EmailJS service ID
                'template_tulzrmj',
              templateParams
            );
            updatedReminders[i] = { ...reminder, sent: true };
            needsUpdate = true;
          } catch (error) {
            console.error('Failed to send reminder:', error);
          }
        }
      }

      if (needsUpdate) {
        setReminders(updatedReminders);
      }
    };

    if (user && reminders.length > 0) {
      checkAndSendReminders();
    }
  }, [reminders, user, setReminders]);

  // Sort and filter reminders
  const getFilteredAndSortedReminders = () => {
    if (!reminders || reminders.length === 0) return [];

    let filtered = [...reminders];

    // Apply filters
    switch (filter) {
      case 'festivals':
        filtered = filtered.filter(r => !r.isCustom);
        break;
      case 'custom':
        filtered = filtered.filter(r => r.isCustom);
        break;
      case 'upcoming':
        const now = new Date();
        filtered = filtered.filter(r => {
          const reminderDate = r.customDate ? new Date(r.customDate) : new Date(r.date);
          return reminderDate >= now;
        });
        break;
    }

    // Apply sorting
    filtered.sort((a, b) => {
      const dateA = a.customDate ? new Date(a.customDate) : new Date(a.date);
      const dateB = b.customDate ? new Date(b.customDate) : new Date(b.date);

      switch (sortBy) {
        case 'date':
          return dateA - dateB;
        case 'name':
          const nameA = a.text || a.festivalName || '';
          const nameB = b.text || b.festivalName || '';
          return nameA.localeCompare(nameB);
        case 'type':
          if (a.isCustom && !b.isCustom) return 1;
          if (!a.isCustom && b.isCustom) return -1;
          return dateA - dateB;
        default:
          return dateA - dateB;
      }
    });

    return filtered;
  };

  const filteredReminders = getFilteredAndSortedReminders();

  const removeReminder = (id) => {
    setReminders(prev => prev.filter(r => r.id !== id));
  };

  const getTimeUntilReminder = (reminderDate) => {
    const now = new Date();
    const target = new Date(reminderDate);
    const diffTime = target - now;
    const diffDays = Math.ceil(diffTime / (1000 * 60 * 60 * 24));

    if (diffDays < 0) return 'Past';
    if (diffDays === 0) return 'Today';
    if (diffDays === 1) return 'Tomorrow';
    if (diffDays < 7) return `${diffDays} days`;
    if (diffDays < 30) return `${Math.floor(diffDays / 7)} weeks`;
    if (diffDays < 365) return `${Math.floor(diffDays / 30)} months`;
    return `${Math.floor(diffDays / 365)} years`;
  };

  const getReminderStats = () => {
    if (!reminders) return { total: 0, festivals: 0, custom: 0, upcoming: 0 };
    
    const now = new Date();
    const upcoming = reminders.filter(r => {
      const reminderDate = r.customDate ? new Date(r.customDate) : new Date(r.date);
      return reminderDate >= now;
    }).length;

    return {
      total: reminders.length,
      festivals: reminders.filter(r => !r.isCustom).length,
      custom: reminders.filter(r => r.isCustom).length,
      upcoming
    };
  };

  const stats = getReminderStats();

  return (
    <div className={styles.remindersContainer}>
      <div className={styles.header}>
        <h2>
          <Bell className={styles.sectionIcon} />
          My Reminders
        </h2>
        <div className={styles.stats}>
          <div className={styles.statItem}>
            <span className={styles.statNumber}>{stats.total}</span>
            <span className={styles.statLabel}>Total</span>
          </div>
          <div className={styles.statItem}>
            <span className={styles.statNumber}>{stats.upcoming}</span>
            <span className={styles.statLabel}>Upcoming</span>
          </div>
        </div>
      </div>

      {reminders && reminders.length > 0 && (
        <div className={styles.controls}>
          <div className={styles.filters}>
            <Filter className={styles.controlIcon} />
            <button
              className={`${styles.filterButton} ${filter === 'all' ? styles.active : ''}`}
              onClick={() => setFilter('all')}
            >
              All ({stats.total})
            </button>
            <button
              className={`${styles.filterButton} ${filter === 'festivals' ? styles.active : ''}`}
              onClick={() => setFilter('festivals')}
            >
              Festivals ({stats.festivals})
            </button>
            <button
              className={`${styles.filterButton} ${filter === 'custom' ? styles.active : ''}`}
              onClick={() => setFilter('custom')}
            >
              Custom ({stats.custom})
            </button>
            <button
              className={`${styles.filterButton} ${filter === 'upcoming' ? styles.active : ''}`}
              onClick={() => setFilter('upcoming')}
            >
              Upcoming ({stats.upcoming})
            </button>
          </div>

          <div className={styles.sorting}>
            <label>Sort by:</label>
            <select 
              value={sortBy} 
              onChange={(e) => setSortBy(e.target.value)}
              className={styles.sortSelect}
            >
              <option value="date">Date</option>
              <option value="name">Name</option>
              <option value="type">Type</option>
            </select>
          </div>
        </div>
      )}

      {filteredReminders.length === 0 ? (
        <div className={styles.noReminders}>
          {reminders && reminders.length > 0 ? (
            <div>
              <p>No reminders match your current filter.</p>
              <button onClick={() => setFilter('all')} className={styles.resetFilter}>
                Show All Reminders
              </button>
            </div>
          ) : (
            <div>
              <Bell className={styles.emptyIcon} />
              <p>No reminders set yet.</p>
              <p className={styles.emptySubtext}>
                Add festival reminders from festival details or create custom reminders from the calendar!
              </p>
            </div>
          )}
        </div>
      ) : (
        <div className={styles.remindersList}>
          {filteredReminders.map(reminder => {
            const reminderDate = reminder.customDate ? new Date(reminder.customDate) : new Date(reminder.date);
            const timeUntil = getTimeUntilReminder(reminderDate);
            const isPast = timeUntil === 'Past';
            const isToday = timeUntil === 'Today';

            return (
              <div 
                key={reminder.id} 
                className={`${styles.reminderItem} ${reminder.isCustom ? styles.customReminder : styles.festivalReminder} ${isPast ? styles.pastReminder : ''} ${isToday ? styles.todayReminder : ''}`}
              >
                <div className={styles.reminderIcon}>
                  {reminder.isCustom ? (
                    <Star className={styles.iconStar} />
                  ) : (
                    <Calendar className={styles.iconCalendar} />
                  )}
                </div>

                <div className={styles.reminderContent}>
                  <div className={styles.reminderMain}>
                    <h4>{reminder.text || reminder.festivalName}</h4>
                    {reminder.country && (
                      <p className={styles.reminderCountry}>
                        <MapPin size={16} />
                        {reminder.country}
                      </p>
                    )}
                    <div className={styles.reminderMeta}>
                      <span className={styles.reminderDate}>
                        <Clock size={16} />
                        {reminderDate.toLocaleDateString('en-US', { 
                          weekday: 'long', 
                          year: 'numeric', 
                          month: 'long', 
                          day: 'numeric' 
                        })}
                      </span>
                      <span className={`${styles.timeUntil} ${isToday ? styles.todayBadge : isPast ? styles.pastBadge : styles.upcomingBadge}`}>
                        {timeUntil}
                      </span>
                      {reminder.sent && <span className={styles.sentBadge}>Sent</span>}
                    </div>
                  </div>

                  <div className={styles.reminderActions}>
                    <span className={`${styles.reminderType} ${reminder.isCustom ? styles.customBadge : styles.festivalBadge}`}>
                      {reminder.isCustom ? 'Custom' : 'Festival'}
                    </span>
                    <button
                      onClick={() => removeReminder(reminder.id)}
                      className={styles.removeButton}
                      title="Remove reminder"
                    >
                      <Trash2 size={18} />
                    </button>
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
};

export default RemindersView;