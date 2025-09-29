import React from 'react';
import { NavLink } from 'react-router-dom';
import styles from './Navigation.module.css';

const Navigation = ({ onLogout }) => {
  return (
    <nav className={styles.navigation}>
      <div className={styles.navBrand}>
        <h2>Festival Explorer</h2>
      </div>
      <div className={styles.navLinks}>
        <NavLink
          to="/home"
          component="button"
          className={({ isActive }) => isActive ? styles.active : ''}
          style={{ textDecoration: 'none', appearance: 'button' }}
        >
          Home
        </NavLink>
        <NavLink
          to="/calendar"
          component="button"
          className={({ isActive }) => isActive ? styles.active : ''}
          style={{ textDecoration: 'none', appearance: 'button' }}
        >
          Calendar
        </NavLink>
        <NavLink
          to="/reminders"
          component="button"
          className={({ isActive }) => isActive ? styles.active : ''}
          style={{ textDecoration: 'none', appearance: 'button' }}
        >
          Reminders
        </NavLink>
        <NavLink
          to="/community"
          component="button"
          className={({ isActive }) => isActive ? styles.active : ''}
          style={{ textDecoration: 'none', appearance: 'button' }}
        >
          Memories
        </NavLink>
        <NavLink
          to="/wishes"
          component="button"
          className={({ isActive }) => isActive ? styles.active : ''}
          style={{ textDecoration: 'none', appearance: 'button' }}
        >
          Send Wishes
        </NavLink>
        <button
          onClick={onLogout}
          className={styles.logoutButton}
        >
          Logout
        </button>
      </div>
    </nav>
  );
};

export default Navigation;