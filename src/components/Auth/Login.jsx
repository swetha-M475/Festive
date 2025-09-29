import React, { useState } from 'react';
import CryptoJS from 'crypto-js';
import styles from './Auth.module.css';

const Login = ({ onLogin, onSwitchToSignup }) => {
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');

  const handleSubmit = (e) => {
    e.preventDefault();
    const users = JSON.parse(localStorage.getItem('festivalUsers')) || [];
    const hashedPassword = CryptoJS.SHA256(password).toString();
    const user = users.find(u => u.email === email && u.hashedPassword === hashedPassword);
    if (user) {
      onLogin(user);
    } else {
      setError('Invalid email or password');
    }
  };

  return (
    <div className={styles.authContainer}>
      <h2>Login to Festival Explorer</h2>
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
        {error && <p className={styles.error}>{error}</p>}
        <button type="submit" className={styles.submitButton}>Login</button>
      </form>
      <p>Don't have an account? <span className={styles.switchLink} onClick={onSwitchToSignup}>Sign up</span></p>
    </div>
  );
};

export default Login;