import { useState } from "react";
import axios from "axios";
import { useNavigate } from "react-router-dom";

export default function AdminLogin() {
  const [code, setCode] = useState("");
  const [error, setError] = useState("");
  const navigate = useNavigate();

  const login = async () => {
    setError("");

    try {
      const res = await axios.post(
        "http://127.0.0.1:5000/admin/login",
        { code: code.trim() }   // ✅ MUST be "code" and string
      );

      if (res.data.success) {
        localStorage.setItem("adminToken", res.data.token);
        navigate("/admin/dashboard");
      }
    } catch (err) {
      setError(err.response?.data?.error || "Login failed");
    }
  };

  return (
    <div className="min-h-screen flex items-center justify-center bg-gradient-to-br from-[#20a1b8] to-[#ffb97c] text-white">
      <div className="glass glow p-6 w-80 space-y-4">
        <h2 className="text-xl font-bold text-center">🔐 Admin Login</h2>

        <input
          placeholder="Enter Admin Code"
          value={code}
          onChange={e => setCode(e.target.value)}
        />

        {error && <p className="text-red-400 text-sm">{error}</p>}

        <button onClick={login} className="btn-primary w-full">
          Login
        </button>
      </div>
    </div>
  );
}
