
import { useState } from "react";
import { useNavigate } from "react-router-dom";

import "./Auth.css";
import login from "../assets/login.png";
import logo from "../assets/logo.png";
import Background from "../assets/Background.png";

function Auth() {
  const [isLogin, setIsLogin] = useState(true);

  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");

  const [message, setMessage] = useState("");

  const navigate = useNavigate();

  function handleSubmit(event) {
    event.preventDefault();

    // Get registered users from localStorage
    const users = JSON.parse(localStorage.getItem("users")) || [];

    if (isLogin) {
      // Login
      const user = users.find(
        (user) => user.email === email && user.password === password
      );

      if (user) {
        localStorage.setItem("loggedInUser", JSON.stringify(user));
        navigate("/home");
      } else {
        setMessage("Invalid email or password!");
      }
    } else {
      // Sign Up
      if (password !== confirmPassword) {
        setMessage("Passwords do not match!");
        return;
      }

      const existingUser = users.find(
        (user) => user.email === email
      );

      if (existingUser) {
        setMessage("This email is already registered!");
        return;
      }

      const newUser = {
        name: name,
        email: email,
        password: password
      };

      users.push(newUser);

      localStorage.setItem("users", JSON.stringify(users));

      setMessage("Account created successfully! Please log in.");

      setIsLogin(true);
      setName("");
      setEmail("");
      setPassword("");
      setConfirmPassword("");
    }
  }

  return (
    <div
      className="auth-page"
      style={{ backgroundImage: `url(${Background})` }}
    >
      <div className="auth-right">
        <div className="auth-card">

          {/* Heading */}
          <div className="form-heading">
            <p className="form-heading-1">
              YOUR NEXT CHAPTER STARTS HERE
            </p>

            <h2>
              {isLogin ? "Welcome back!" : "Join the BIBLI family!"}
            </h2>

            <p>
              {isLogin
                ? "Pick up where your reading journey left off."
                : "Create an account and discover your next favourite book."}
            </p>
          </div>

          {/* Login and Signup Tabs */}
          <div className="auth-tabs">
            <button
              type="button"
              className={isLogin ? "active" : ""}
              onClick={() => {
                setIsLogin(true);
                setMessage("");
              }}
            >
              Login
            </button>

            <button
              type="button"
              className={!isLogin ? "active" : ""}
              onClick={() => {
                setIsLogin(false);
                setMessage("");
              }}
            >
              Sign Up
            </button>
          </div>

          {/* Form Fields */}
          <form onSubmit={handleSubmit}>

            {!isLogin && (
              <div className="input-group">
                <label>Full Name</label>
                <input
                  type="text"
                  placeholder="Enter your full name"
                  value={name}
                  onChange={(event) => setName(event.target.value)}
                  required
                />
              </div>
            )}

            <div className="input-group">
              <label>Email Address</label>
              <input
                type="email"
                placeholder="Enter your email address"
                value={email}
                onChange={(event) => setEmail(event.target.value)}
                required
              />
            </div>

            <div className="input-group">
              <label>Password</label>
              <input
                type="password"
                placeholder="Enter your password"
                value={password}
                onChange={(event) => setPassword(event.target.value)}
                required
              />
            </div>

            {!isLogin && (
              <div className="input-group">
                <label>Confirm Password</label>
                <input
                  type="password"
                  placeholder="Confirm your password"
                  value={confirmPassword}
                  onChange={(event) =>
                    setConfirmPassword(event.target.value)
                  }
                  required
                />
              </div>
            )}

            {/* Remember Me and Forgot Password */}
            {isLogin && (
              <div className="form-options">
                <label>
                  <input type="checkbox" />
                  Remember me
                </label>

                <button
                  type="button"
                  className="forgot-button"
                  onClick={() => setMessage("Password reset is not available in demo authentication.")}
                >
                  Forgot password?
                </button>
              </div>
            )}

            {/* Error and Success Message */}
            {message && <p className="auth-message">{message}</p>}

            {/* Submit Button */}
            <button type="submit" className="submit-button">
              {isLogin ? "Log In" : "Create Account"} →
            </button>

          </form>

          {/* Bottom Text */}
          <div className="bottom-text">
            {isLogin
              ? "Don't have an account?"
              : "Already have an account?"}

            <button
              type="button"
              onClick={() => {
                setIsLogin(!isLogin);
                setMessage("");
              }}
            >
              {isLogin ? "Sign Up" : "Login"}
            </button>
          </div>

          <p className="terms-text">
            By continuing, you agree to BIBLI's Terms & Privacy Policy.
          </p>

        </div>
      </div>
    </div>
  );
}

export default Auth;
