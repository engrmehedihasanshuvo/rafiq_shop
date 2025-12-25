import React, { useState } from "react";
import styles from "./LoginPage.module.css";
import { supabase } from "../supabaseClient";
import { useNavigate } from "react-router-dom";

const SignupPage: React.FC = () => {
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [name, setName] = useState("");
  const [position, setPosition] = useState("");
  const [error, setError] = useState<string | null>(null);
  const [success, setSuccess] = useState<string | null>(null);
  const navigate = useNavigate();

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);
    setSuccess(null);
    // Insert new user into Supabase users table
    const { error } = await supabase.from("users").insert([
      {
        email,
        password,
        name,
        position,
        token: Math.random().toString(36).substring(2) // simple token for demo
      }
    ]);
    if (error) {
      setError(error.message);
      return;
    }
    setSuccess("Account created! You can now sign in.");
    setTimeout(() => navigate("/"), 1500);
  };

  return (
    <div className={styles.background}>
      <div className={styles.card}>
        <h1 className={styles.title}>Sign Up</h1>
        <form className={styles.form} onSubmit={handleSubmit}>
          <label className={styles.label} htmlFor="name">Name</label>
          <input
            className={styles.input}
            type="text"
            id="name"
            value={name}
            onChange={(e) => setName(e.target.value)}
            required
            placeholder="Enter your name"
          />
          <label className={styles.label} htmlFor="position">Position</label>
          <input
            className={styles.input}
            type="text"
            id="position"
            value={position}
            onChange={(e) => setPosition(e.target.value)}
            required
            placeholder="Enter your position"
          />
          <label className={styles.label} htmlFor="email">Email</label>
          <input
            className={styles.input}
            type="email"
            id="email"
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            required
            autoComplete="username"
            placeholder="Enter your email"
          />
          <label className={styles.label} htmlFor="password">Password</label>
          <input
            className={styles.input}
            type="password"
            id="password"
            value={password}
            onChange={(e) => setPassword(e.target.value)}
            required
            autoComplete="new-password"
            placeholder="Create a password"
          />
          <button className={styles.button} type="submit">Sign Up</button>
          {error && <div style={{ color: "#E53E3E", marginTop: "0.5rem" }}>{error}</div>}
          {success && <div style={{ color: "#38A169", marginTop: "0.5rem" }}>{success}</div>}
        </form>
        <div className={styles.links}>
          <a href="/" className={styles.link}>Already have an account? Sign In</a>
        </div>
      </div>
    </div>
  );
};

export default SignupPage;
