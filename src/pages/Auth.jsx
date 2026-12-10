
import { useState } from "react";
import "./Auth.css";
import login from "../assets/login.png";
import logo from "../assets/logo.png";
import Background from "../assets/Background.png"

function Auth() {
  const [isLogin, setIsLogin] = useState(true);

  return (
    // <div className="left">
    //   <div
    //   className="auth-logo"
    //   style={{ backgroundImage: `url(${logo})` }}
    //   >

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
              className={isLogin ? "active" : ""}
              onClick={() => setIsLogin(true)}
            >
              Login
            </button>

            <button
              className={!isLogin ? "active" : ""}
              onClick={() => setIsLogin(false)}
            >
              Sign Up
            </button>

          </div>

          {/* Form Fields */}

          <form>

            {!isLogin && (
              <div className="input-group">
                <label>Full Name</label>
                <input type="text" placeholder="Enter your full name" />
              </div>
            )}

            <div className="input-group">
              <label>Email Address</label>
              <input type="email" placeholder="Enter your email address" />
            </div>

            <div className="input-group">
              <label>Password</label>
              <input type="password" placeholder="Enter your password" />
            </div>

            {!isLogin && (
              <div className="input-group">
                <label>Confirm Password</label>
                <input type="password" placeholder="Confirm your password" />
              </div>
            )}

            {/* Remember Me and Forgot Password */}

            {isLogin && (
              <div className="form-options">

                <label>
                  <input type="checkbox" />
                  Remember me
                </label>

                <button type="button" className="forgot-button">
                  Forgot password?
                </button>

              </div>
            )}

            {/* Submit Button */}

            <button type="button" className="submit-button">
              {isLogin ? "Log In" : "Create Account"} →
            </button>

          </form>

          {/* Bottom Text */}

          <div className="bottom-text">

            {isLogin
              ? "Don't have an account?"
              : "Already have an account?"}

            <button
              onClick={() => setIsLogin(!isLogin)}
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
