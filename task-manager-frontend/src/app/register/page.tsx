"use client"

import { useState } from "react"
import api from "@/services/api"
import toast from "react-hot-toast"
import { useRouter } from "next/navigation"

export default function RegisterPage() {

  const router = useRouter()

  const [email, setEmail] = useState("")
  const [password, setPassword] = useState("")
  const [loading, setLoading] = useState(false)

  const handleRegister = async () => {

    if (!email || !password) {
      toast.error("All fields required")
      return
    }

    try {

      setLoading(true)

      await api.post("/auth/register", {
        email,
        password
      })

      toast.success("Account created successfully")

      router.push("/login")

    } catch (error: any) {

      toast.error(
        error.response?.data?.message ||
        "Registration failed"
      )

    } finally {

      setLoading(false)

    }

  }

  return (

    <div className="flex h-screen justify-center items-center bg-gray-100">

      <div className="bg-white shadow-lg rounded-xl p-8 w-[350px] space-y-4">

        <h2 className="text-2xl font-semibold text-center">
          Create Account
        </h2>

        <input
          placeholder="Email"
          type="email"
          className="border p-2 w-full rounded"
          onChange={(e) => setEmail(e.target.value)}
        />

        <input
          placeholder="Password"
          type="password"
          className="border p-2 w-full rounded"
          onChange={(e) => setPassword(e.target.value)}
        />

        <button
          onClick={handleRegister}
          disabled={loading}
          className="bg-blue-500 hover:bg-blue-600 text-white w-full py-2 rounded"
        >
          {loading ? "Creating..." : "Register"}
        </button>

        <p className="text-sm text-center">

          Already have account?

          <span
            onClick={() => router.push("/login")}
            className="text-blue-500 cursor-pointer ml-1"
          >
            Login
          </span>

        </p>

      </div>

    </div>

  )

}