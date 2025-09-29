import React, { useState } from 'react';
import CryptoJS from 'crypto-js';
import styles from './Auth.module.css';

const Signup = ({ onSignup, onSwitchToLogin }) => {
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [error, setError] = useState('');

  const handleSubmit = (e) => {
    e.preventDefault();
    if (password !== confirmPassword) {
      setError('Passwords do not match');
      return;
    }
    const users = JSON.parse(localStorage.getItem('festivalUsers')) || [];
    if (users.find(u => u.email === email)) {
      setError('Email already registered');
      return;
    }
    const hashedPassword = CryptoJS.SHA256(password).toString();
    const newUser = { email, hashedPassword, reminders: [] };
    users.push(newUser);
    localStorage.setItem('festivalUsers', JSON.stringify(users));
    onSignup(newUser);
  };

  return (
    <div className={styles.authContainer}>
      <h2>Sign Up for Festival Explorer</h2>
      <form onSubmit={handleSubmit}>
        <div className={styles.formGroup}>
          <label>Email:</label>
          <input
            type="email"
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            required
          />
        </div>
        <div className={styles.formGroup}>
          <label>Password:</label>
          <input
            type="password"
            value={password}
            onChange={(e) => setPassword(e.target.value)}
            required
          />
        </div>
        <div className={styles.formGroup}>
          <label>Confirm Password:</label>
          <input
            type="password"
            value={confirmPassword}
            onChange={(e) => setConfirmPassword(e.target.value)}
            required
          />
        </div>
        {error && <p className={styles.error}>{error}</p>}
        <button type="submit" className={styles.submitButton}>Sign Up</button>
      </form>
      <p>Already have an account? <span className={styles.switchLink} onClick={onSwitchToLogin}>Login</span></p>
    </div>
  );
};

export default Signup;