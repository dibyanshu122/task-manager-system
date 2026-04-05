"use client"

import { useState } from "react"
import api from "@/services/api"
import { useAuthStore } from "@/store/authStore"
import toast from "react-hot-toast"
import { useRouter } from "next/navigation"

export default function LoginPage() {

  const router = useRouter()

  const setToken = useAuthStore((state) => state.setToken)

  const [email, setEmail] = useState("")
  const [password, setPassword] = useState("")

  const handleLogin = async () => {

    try {

      const res = await api.post("/auth/login", {
        email,
        password
      })

      setToken(res.data.accessToken)

      localStorage.setItem("refreshToken", res.data.refreshToken)

      toast.success("Login successful")

      router.push("/dashboard")

    } catch {

      toast.error("Login failed")

    }

  }

  return (

    <div className="flex h-screen justify-center items-center">

      <div className="space-y-4">

        <input
          placeholder="Email"
          onChange={(e) => setEmail(e.target.value)}
          className="border p-2"
        />

        <input
          placeholder="Password"
          type="password"
          onChange={(e) => setPassword(e.target.value)}
          className="border p-2"
        />

        <button
          onClick={handleLogin}
          className="bg-blue-500 text-white px-4 py-2"
        >
          Login
        </button>

      </div>

    </div>

  )

}