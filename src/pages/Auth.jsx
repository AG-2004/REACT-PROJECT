
import { useState } from "react";
import { useNavigate } from "react-router-dom";
import "./Auth.css";
import Background from "../assets/Background.png";

function Auth() {
  const [isLogin, setIsLogin] = useState(true);

  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");

  const [message, setMessage] = useState("");
  const [messageType, setMessageType] = useState("");
  const [errors, setErrors] = useState({});

  const navigate = useNavigate();

  function changeMode(loginMode) {
    setIsLogin(loginMode);
    setMessage("");
    setMessageType("");
    setErrors({});
    setName("");
    setEmail("");
    setPassword("");
    setConfirmPassword("");
  }

  function validateForm() {
    const newErrors = {};

    const cleanName = name.trim();
    const cleanEmail = email.trim().toLowerCase();

    if (!isLogin) {
      const namePattern =
        /^[\p{L}\p{M}][\p{L}\p{M} .'-]*$/u;

      if (!cleanName) {
        newErrors.name = "Please enter your full name.";
      } else if (cleanName.length < 2 || cleanName.length > 50) {
        newErrors.name = "Name must be between 2 and 50 characters.";
      } else if (!namePattern.test(cleanName)) {
        newErrors.name = "Name can contain only letters and valid name characters.";
      }
    }

    const emailPattern = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/;

    if (!cleanEmail) {
      newErrors.email = "Please enter your email address.";
    } else if (
      cleanEmail.length > 254 ||
      !emailPattern.test(cleanEmail)
    ) {
      newErrors.email = "Please enter a valid email address.";
    }

    if (!password) {
      newErrors.password = "Please enter your password.";
    } else if (!isLogin) {
      if (password.length < 8) {
        newErrors.password = "Password must contain at least 8 characters.";
      } else if (!/[A-Z]/.test(password)) {
        newErrors.password = "Include at least one uppercase letter.";
      } else if (!/[a-z]/.test(password)) {
        newErrors.password = "Include at least one lowercase letter.";
      } else if (!/[0-9]/.test(password)) {
        newErrors.password = "Include at least one number.";
      }
    }

    if (!isLogin) {
      if (!confirmPassword) {
        newErrors.confirmPassword = "Please confirm your password.";
      } else if (password !== confirmPassword) {
        newErrors.confirmPassword = "Passwords do not match.";
      }
    }

    setErrors(newErrors);

    return Object.keys(newErrors).length === 0;
  }

  function handleSubmit(event) {
    event.preventDefault();

    setMessage("");
    setMessageType("");

    if (!validateForm()) {
      return;
    }

    const cleanEmail = email.trim().toLowerCase();

    let users = [];

    try {
      const savedUsers = JSON.parse(
        localStorage.getItem("users") || "[]"
      );

      users = Array.isArray(savedUsers) ? savedUsers : [];
    } catch (error) {
      setMessage("Unable to access saved accounts. Please try again.");
      setMessageType("error");
      return;
    }

    if (isLogin) {
      // LOGIN
      const user = users.find(
        (savedUser) =>
          savedUser.email?.trim().toLowerCase() === cleanEmail &&
          savedUser.password === password
      );

      if (user) {
        localStorage.setItem("loggedInUser", JSON.stringify(user));
        navigate("/home");
      } else {
        setMessage(
          "Invalid email or password. Please check your details or create an account."
        );
        setMessageType("error");
      }
    } else {
      // SIGN UP
      const existingUser = users.find(
        (savedUser) =>
          savedUser.email?.trim().toLowerCase() === cleanEmail
      );

      if (existingUser) {
        setMessage("This email is already registered. Please log in.");
        setMessageType("error");
        return;
      }

      const newUser = {
        name: name.trim(),
        email: cleanEmail,
        password: password,
      };

      try {
        users.push(newUser);

        localStorage.setItem("users", JSON.stringify(users));

        setMessage("Account created successfully! You can now log in.");
        setMessageType("success");

        setIsLogin(true);
        setName("");
        setEmail("");
        setPassword("");
        setConfirmPassword("");
        setErrors({});
      } catch (error) {
        setMessage("Unable to save your account. Please try again.");
        setMessageType("error");
      }
    }
  }

  return (
    <div
      className="auth-page"
      style={{ backgroundImage: `url(${Background})` }}
    >
      <div className="auth-right">
        <div className="auth-card">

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

          <div className="auth-tabs">
            <button
              type="button"
              className={isLogin ? "active" : ""}
              onClick={() => changeMode(true)}
            >
              Login
            </button>

            <button
              type="button"
              className={!isLogin ? "active" : ""}
              onClick={() => changeMode(false)}
            >
              Sign Up
            </button>
          </div>

          <form onSubmit={handleSubmit} noValidate>

            {!isLogin && (
              <div className="input-group">
                <label>Full Name</label>

                <input
                  type="text"
                  placeholder="Enter your full name"
                  value={name}
                  maxLength={50}
                  autoComplete="name"
                  onChange={(event) => {
                    setName(event.target.value);
                    setErrors((previous) => ({
                      ...previous,
                      name: "",
                    }));
                  }}
                />

                {errors.name && (
                  <p className="auth-field-error">{errors.name}</p>
                )}
              </div>
            )}

            <div className="input-group">
              <label>Email Address</label>

              <input
                type="email"
                placeholder="Enter your email address"
                value={email}
                maxLength={254}
                autoComplete="email"
                onChange={(event) => {
                  setEmail(event.target.value);
                  setErrors((previous) => ({
                    ...previous,
                    email: "",
                  }));
                }}
              />

              {errors.email && (
                <p className="auth-field-error">{errors.email}</p>
              )}
            </div>

            <div className="input-group">
              <label>Password</label>

              <input
                type="password"
                placeholder="Enter your password"
                value={password}
                autoComplete={
                  isLogin ? "current-password" : "new-password"
                }
                onChange={(event) => {
                  setPassword(event.target.value);
                  setErrors((previous) => ({
                    ...previous,
                    password: "",
                    confirmPassword: "",
                  }));
                }}
              />

              {errors.password && (
                <p className="auth-field-error">{errors.password}</p>
              )}
            </div>

            {!isLogin && (
              <div className="input-group">
                <label>Confirm Password</label>

                <input
                  type="password"
                  placeholder="Confirm your password"
                  value={confirmPassword}
                  autoComplete="new-password"
                  onChange={(event) => {
                    setConfirmPassword(event.target.value);
                    setErrors((previous) => ({
                      ...previous,
                      confirmPassword: "",
                    }));
                  }}
                />

                {errors.confirmPassword && (
                  <p className="auth-field-error">
                    {errors.confirmPassword}
                  </p>
                )}
              </div>
            )}

            {isLogin && (
              <div className="form-options">
                <label>
                  <input type="checkbox" />
                  Remember me
                </label>

                <button
                  type="button"
                  className="forgot-button"
                  onClick={() => {
                    setMessage(
                      "Password reset is not available in demo authentication."
                    );
                    setMessageType("error");
                  }}
                >
                  Forgot password?
                </button>
              </div>
            )}

            {message && (
              <p
                className="auth-message"
                style={{
                  color:
                    messageType === "success" ? "#237A35" : "#D93030",
                }}
              >
                {message}
              </p>
            )}

            <button type="submit" className="submit-button">
              {isLogin ? "Log In" : "Create Account"} →
            </button>

          </form>

          <div className="bottom-text">
            {isLogin
              ? "Don't have an account?"
              : "Already have an account?"}

            <button
              type="button"
              onClick={() => changeMode(!isLogin)}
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
