
import React, { useState } from "react";
import {
  firebaseSignUp,
  firebaseSignIn,
  firebaseSignInWithGoogle,
} from "../firebase";

// import {sendHeartbeat} from "../utils/heartbeat";


const PROFILE_KEY = "userProfiles";

const readProfiles = () => {
  try {
    return JSON.parse(localStorage.getItem(PROFILE_KEY) || "{}");
  } catch (e) {
    return {};
  }
};

const writeProfiles = (profiles) => {
  localStorage.setItem(PROFILE_KEY, JSON.stringify(profiles));
};

export default function AuthForm({ onLogin }) {
  const [mode, setMode] = useState("login");
  const [msg, setMsg] = useState("");


  const [fullName, setFullName] = useState("");
  const [signupEmail, setSignupEmail] = useState("");
  const [signupMobile, setSignupMobile] = useState("");
  const [signupUsername, setSignupUsername] = useState("");
  const [signupPassword, setSignupPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");

  const [loginInput, setLoginInput] = useState("");
  const [loginPassword, setLoginPassword] = useState("");

  
  const profiles = readProfiles();

  // ---------- SIGNUP ----------
  const handleSignup = async (e) => {
    e.preventDefault();
    setMsg("");

    // validations
    if (!fullName || !signupEmail || !signupMobile || !signupUsername || !signupPassword) {
      setMsg("All fields required.");
      return;
    }
    if (signupPassword !== confirmPassword) {
      setMsg("Passwords do not match.");
      return;
    }

    // uniqueness check
    if (profiles[signupUsername]) {
      setMsg("Username already taken.");
      return;
    }
    // email/mobile uniqueness
    for (const k of Object.keys(profiles)) {
      const p = profiles[k];
      if (p.email === signupEmail) {
        setMsg("Email already registered.");
        return;
      }
      if (p.mobile === signupMobile) {
        setMsg("Mobile already registered.");
        return;
      }
    }

    try {
     
      await firebaseSignUp(signupEmail, signupPassword);

     
      const next = { ...profiles };
      const profile = {
        name: fullName,
        email: signupEmail,
        mobile: signupMobile,
        username: signupUsername,
      };
      next[signupUsername] = profile;

      next[`__by_email__:${signupEmail}`] = signupUsername;
      next[`__by_mobile__:${signupMobile}`] = signupUsername;

      writeProfiles(next);

      setMsg("Signup successful. You can now login (or use Google).");
      setMode("login");

 
      setFullName("");
      setSignupEmail("");
      setSignupMobile("");
      setSignupUsername("");
      setSignupPassword("");
      setConfirmPassword("");
    } catch (err) {
      console.error("signup error:", err);
      setMsg(err?.message || "Signup failed.");
    }
  };

  // ---------- LOGIN ----------
  const handleLogin = async (e) => {
    e.preventDefault();
    setMsg("");

    if (!loginInput || !loginPassword) {
      setMsg("Provide login id and password.");
      return;
    }

    
    let emailToUse = null;

    if (loginInput.includes("@")) {
      emailToUse = loginInput.toLowerCase();
    } else {
      
      const byEmail = profiles[`__by_email__:${loginInput}`];
      const byMobile = profiles[`__by_mobile__:${loginInput}`];
      if (profiles[loginInput]) {
       
        emailToUse = profiles[loginInput].email;
      } else if (byEmail) {
        emailToUse = profiles[byEmail].email;
      } else if (byMobile) {
        emailToUse = profiles[byMobile].email;
      } else {
        setMsg("User not found.");
        return;
      }
    }

    try {
     
      const cred = await firebaseSignIn(emailToUse, loginPassword);
      
      const usernameKey = profiles[`__by_email__:${emailToUse}`] || null;
      const profile = usernameKey ? profiles[usernameKey] : { email: emailToUse, username: usernameKey || emailToUse };
      
      const userObj = {
        name: profile.name || "",
        email: profile.email || emailToUse,
        mobile: profile.mobile || "",
        username: profile.username || (emailToUse.split("@")[0]),
        loginMethod: "email",
      };

      
      localStorage.setItem("currentUser", JSON.stringify(userObj));
      setMsg("Login successful.");
      // await sendHeartbeat();
      onLogin(userObj);
    } catch (err) {
      console.error("login error:", err);
      setMsg("Invalid credentials or user does not exist.");
    }
  };

  // ---------- GOOGLE SIGN IN ----------
  const handleGoogle = async () => {
    setMsg("");
    try {
      const result = await firebaseSignInWithGoogle();
      const fbUser = result.user;
     
      const email = fbUser.email;
      const name = fbUser.displayName || "";
     
      const next = { ...profiles };
      let usernameKey = next[`__by_email__:${email}`];
      if (!usernameKey) {
      
        const base = (name && name.split(" ").join("_")) || email.split("@")[0];
        let uname = base.toLowerCase().replace(/[^a-z0-9_]/g, "_");
      
        let suffix = 0;
        while (next[uname]) {
          suffix += 1;
          uname = `${base}_${suffix}`;
        }

        const profile = {
          name,
          email,
          mobile: "",
          username: uname,
        };
        next[uname] = profile;
        next[`__by_email__:${email}`] = uname;
        writeProfiles(next);
        usernameKey = uname;
      }

      const profile = next[usernameKey];
      const userObj = {
        name: profile.name || name,
        email: profile.email || email,
        mobile: profile.mobile || "",
        username: profile.username || usernameKey,
        loginMethod: "google",
      };

      localStorage.setItem("currentUser", JSON.stringify(userObj));
      setMsg("Google sign-in successful.");
      // await sendHeartbeat();
      onLogin(userObj);
    } catch (err) {
      console.error("google auth err:", err);
      setMsg("Google sign-in failed.");
    }
  };

  return (
    <div style={styles.body}>
      <h1 style={styles.title}>Digital Will Transfer</h1>

      <div style={styles.card}>
        <h2>{mode === "login" ? "Login" : "Create account"}</h2>

        {/* GOOGLE */}
        <button style={styles.googleBtn} onClick={handleGoogle}>
          Continue with Google
        </button>

        <div style={styles.divider}>or</div>

        {mode === "signup" ? (
          <form style={styles.form} onSubmit={handleSignup}>
            <input style={styles.input} placeholder="Full name" value={fullName} onChange={(e) => setFullName(e.target.value)} />
            <input style={styles.input} placeholder="Email" type="email" value={signupEmail} onChange={(e) => setSignupEmail(e.target.value)} />
            <input style={styles.input} placeholder="Mobile" value={signupMobile} onChange={(e) => setSignupMobile(e.target.value)} />
            <input style={styles.input} placeholder="Username" value={signupUsername} onChange={(e) => setSignupUsername(e.target.value)} />
            <input style={styles.input} placeholder="Password" type="password" value={signupPassword} onChange={(e) => setSignupPassword(e.target.value)} />
            <input style={styles.input} placeholder="Confirm password" type="password" value={confirmPassword} onChange={(e) => setConfirmPassword(e.target.value)} />
            <button style={styles.button} type="submit">Sign up</button>
          </form>
        ) : (
          <form style={styles.form} onSubmit={handleLogin}>
            <input style={styles.input} placeholder="Email / Mobile / Username" value={loginInput} onChange={(e) => setLoginInput(e.target.value)} />
            <input style={styles.input} placeholder="Password" type="password" value={loginPassword} onChange={(e) => setLoginPassword(e.target.value)} />
            <button style={styles.button} type="submit">Login</button>
          </form>
        )}

        <p style={styles.switch}>
          {mode === "login" ? "No account?" : "Already have an account?"}{" "}
          <button
            style={styles.link}
            type="button"
            onClick={() => {
              setMode(mode === "login" ? "signup" : "login");
              setMsg("");
            }}
          >
            {mode === "login" ? "Sign up" : "Login"}
          </button>
        </p>

        {msg && <p style={styles.msg}>{msg}</p>}
      </div>
    </div>
  );
}

/* styles (kept internal as requested) */
const styles = {
  body: {
    width: "100vw",
    minHeight: "100vh",
    display: "flex",
    flexDirection: "column",
    alignItems: "center",
    gap: "2.5rem",
    padding: "1rem",
    // background: "radial-gradient(circle at top, #1e293b 0, #020617 55%)",
    boxSizing: "border-box",
    color: "#fff",
  },

  title: {
    fontSize: "2rem",
    fontWeight: 700,
  },

  card: {
    width: "100%",
    maxWidth: "480px",
    background: "rgba(255, 255, 255, 0.15)", // light translucent
    backdropFilter: "blur(10px)", // background blur
    WebkitBackdropFilter: "blur(10px)",
    padding: "1.25rem",
    borderRadius: "0.75rem",
    border: "1px solid rgba(75,85,99,0.6)",
    boxShadow: "0 18px 35px rgba(0,0,0,0.5)",
  },

  googleBtn: {
    width: "100%",
    padding: "0.8rem",
    borderRadius: "0.6rem",
    border: "none",
    background: "#fff",
    color: "#000",
    fontWeight: 700,
    cursor: "pointer",
    marginBottom: "0.75rem",
  },

  divider: {
    textAlign: "center",
    color: "#94a3b8",
    marginBottom: "0.75rem",
  },

  form: {
    display: "flex",
    flexDirection: "column",
    gap: "0.65rem",
  },

  input: {
    padding: "0.7rem",
    borderRadius: "0.45rem",
    border: "1px solid #475569",
    background: "#0f172a",
    color: "#e5e7eb",
    fontSize: "0.95rem",
    outline: "none",
  },

  button: {
    padding: "0.75rem",
    borderRadius: "0.45rem",
    border: "none",
    background: "#10b981",
    color: "#fff",
    fontWeight: 700,
    cursor: "pointer",
    marginTop: "0.5rem",
  },

  switch: {
    marginTop: "0.8rem",
    textAlign: "center",
    color: "#cbd5e1",
  },

  link: {
    background: "transparent",
    border: "none",
    color: "#60a5fa",
    cursor: "pointer",
  },

  msg: {
    marginTop: "0.75rem",
    color: "#f8fafc",
    textAlign: "center",
  },
};
