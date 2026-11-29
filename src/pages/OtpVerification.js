import { useState } from "react";
import { useNavigate } from "react-router-dom";

export default function OtpVerification() {

  const [otp, setOtp] = useState("");
  const [error, setError] = useState("");

  const navigate = useNavigate();

  const email = localStorage.getItem("pendingEmail");

  const verifyOtp = async () => {

    try {

      const response = await fetch(
        `${process.env.REACT_APP_API_URL || 'http://localhost:8080'}/api/auth/verify-otp?email=${email}&otp=${otp}`,
        {
          method: "POST"
        }
      );

      const message = await response.text();

      if (message === "OTP Verified") {

        localStorage.setItem("isLoggedIn", "true");

        alert("OTP Verified Successfully");

        navigate("/dashboard");

      } else {

        setError("Invalid OTP");

      }

    } catch (err) {

      setError("Server Error");

    }

  };

  return (
    <div className="min-h-screen flex items-center justify-center">
      <div className="p-8 bg-white rounded-xl shadow-lg">

        <h2 className="text-2xl font-bold mb-4">
          Enter OTP
        </h2>

        <input
          type="text"
          placeholder="Enter OTP"
          value={otp}
          onChange={(e)=>setOtp(e.target.value)}
          className="border p-3 w-full mb-3"
        />

        {error && (
          <p className="text-red-500 mb-3">
            {error}
          </p>
        )}

        <button
          onClick={verifyOtp}
          className="bg-blue-600 text-white px-5 py-2 rounded"
        >
          Verify OTP
        </button>

      </div>
    </div>
  );
}