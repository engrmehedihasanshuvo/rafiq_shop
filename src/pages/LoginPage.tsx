import React, { useState } from "react";
import { useNavigate } from "react-router-dom";
import { supabase } from "../supabaseClient";
import styles from "./LoginPage.module.css";

const LoginPage: React.FC = () => {
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState<string | null>(null);
  const navigate = useNavigate();

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);
    // Check user credentials in Supabase users table
    const { data, error } = await supabase
      .from("users")
      .select("*")
      .eq("email", email)
      .eq("password", password)
      .single();
    if (error || !data) {
      setError("Invalid email or password");
      return;
    }
    // On success, redirect to dashboard
    navigate("/dashboard");
  };

  return (
    <div className={styles.background}>
      <div className={styles.card}>
        <h1 className={styles.title}>Sign In</h1>
        <form className={styles.form} onSubmit={handleSubmit}>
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
            autoComplete="current-password"
            placeholder="Enter your password"
          />
          <button className={styles.button} type="submit">Sign In</button>
          {error && <div style={{ color: "#E53E3E", marginTop: "0.5rem" }}>{error}</div>}
        </form>
        <div className={styles.links}>
          <a href="#" className={styles.link}>Forgot Password?</a>
          <span className={styles.divider}>|</span>
          <a href="/signup" className={styles.link}>Don't have an account? Sign Up</a>
        </div>
      </div>
    </div>
  );
};

export default LoginPage;
