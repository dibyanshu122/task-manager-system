"use client"

import { useEffect, useState } from "react"
import api from "@/services/api"
import toast from "react-hot-toast"
import { useRouter } from "next/navigation"

interface Task {
  id: string
  title: string
  description: string
  completed: boolean
}

export default function Dashboard() {



  const router = useRouter()

  useEffect(() => {

  const token = localStorage.getItem("accessToken")

  if (!token) {

    router.push("/login")

  }

}, [])

  const handleLogout = async () => {

  try {

    const refreshToken = localStorage.getItem("refreshToken")

    await api.post("/auth/logout", {
      refreshToken
    })

  } catch (error) {

    console.log("Logout API error ignored")

  }

  localStorage.removeItem("accessToken")
  localStorage.removeItem("refreshToken")

  toast.success("Logged out successfully")

  router.push("/login")

}

  const [tasks, setTasks] = useState<Task[]>([])
  const [search, setSearch] = useState("")
  const [statusFilter, setStatusFilter] = useState("")
  const [page, setPage] = useState(1)

  const [showCreateModal, setShowCreateModal] = useState(false)
  const [showEditModal, setShowEditModal] = useState(false)

  const [title, setTitle] = useState("")
  const [description, setDescription] = useState("")

  const [selectedTaskId, setSelectedTaskId] = useState<string | null>(null)

  const fetchTasks = async () => {

    try {

      const res = await api.get("/tasks", {
        params: {
          search,
          status: statusFilter,
          page
        }
      })

      setTasks(res.data.tasks)

    } catch {

      toast.error("Session expired")

      router.push("/login")

    }

  }

  useEffect(() => {

    fetchTasks()

  }, [search, statusFilter, page])

  const createTask = async () => {

    if (!title) {
      toast.error("Title required")
      return
    }

    try {

      await api.post("/tasks", {
        title,
        description
      })

      toast.success("Task created")

      setTitle("")
      setDescription("")
      setShowCreateModal(false)

      fetchTasks()

    } catch {

      toast.error("Create failed")

    }

  }

  const openEditModal = (task: Task) => {

    setSelectedTaskId(task.id)
    setTitle(task.title)
    setDescription(task.description)

    setShowEditModal(true)

  }

  const updateTask = async () => {

    if (!selectedTaskId) return

    try {

      await api.put(`/tasks/${selectedTaskId}`, {
        title,
        description
      })

      toast.success("Task updated")

      setShowEditModal(false)
      setTitle("")
      setDescription("")

      fetchTasks()

    } catch {

      toast.error("Update failed")

    }

  }

  const deleteTask = async (id: string) => {

    try {

      await api.delete(`/tasks/${id}`)

      toast.success("Task deleted")

      fetchTasks()

    } catch {

      toast.error("Delete failed")

    }

  }

  const toggleStatus = async (task: Task) => {

    try {

      await api.put(`/tasks/${task.id}`, {
        completed: !task.completed
      })

      fetchTasks()

    } catch {

      toast.error("Update failed")

    }

  }

  return (

    <div className="p-8">

      {/* HEADER */}
<div className="flex justify-between mb-6 items-center">

  <h1 className="text-2xl font-semibold">
    Task Dashboard
  </h1>

  <div className="flex gap-2">

    <button
      onClick={() => setShowCreateModal(true)}
      className="bg-blue-500 text-white px-4 py-2 rounded"
    >
      + Add Task
    </button>

    <button
      onClick={handleLogout}
      className="bg-red-500 text-white px-4 py-2 rounded"
    >
      Logout
    </button>

  </div>

</div>

      {/* FILTERS */}

      <div className="flex gap-4 mb-6">

        <input
          placeholder="Search tasks..."
          className="border p-2 rounded"
          onChange={(e) => setSearch(e.target.value)}
        />

        <select
          className="border p-2 rounded"
          onChange={(e) => setStatusFilter(e.target.value)}
        >
          <option value="">All</option>
          <option value="true">Completed</option>
          <option value="false">Pending</option>
        </select>

      </div>

      {/* TASK LIST */}

      <div className="space-y-4">

        {tasks.map((task) => (

          <div
            key={task.id}
            className="border p-4 rounded flex justify-between items-center"
          >

            <div>

              <h3 className="font-semibold">
                {task.title}
              </h3>

              <p className="text-gray-500">
                {task.description}
              </p>

              <span className="text-sm">

                Status:

                <b className="ml-1">
                  {task.completed ? "Completed" : "Pending"}
                </b>

              </span>

            </div>

            <div className="flex gap-2">

              <button
                onClick={() => openEditModal(task)}
                className="bg-blue-400 px-3 py-1 rounded"
              >
                Edit
              </button>

              <button
                onClick={() => toggleStatus(task)}
                className="bg-yellow-400 px-3 py-1 rounded"
              >
                Toggle
              </button>

              <button
                onClick={() => deleteTask(task.id)}
                className="bg-red-500 text-white px-3 py-1 rounded"
              >
                Delete
              </button>

            </div>

          </div>

        ))}

      </div>

      {/* PAGINATION */}

      <div className="flex gap-4 mt-6">

        <button
          onClick={() => setPage(page - 1)}
          disabled={page === 1}
          className="border px-3 py-1 rounded"
        >
          Prev
        </button>

        <span>
          Page {page}
        </span>

        <button
          onClick={() => setPage(page + 1)}
          className="border px-3 py-1 rounded"
        >
          Next
        </button>

      </div>

      {/* CREATE TASK MODAL */}

      {showCreateModal && (

        <div className="fixed inset-0 flex justify-center items-center bg-black/40">

          <div className="bg-white p-6 rounded space-y-4 w-[350px]">

            <h2 className="text-xl font-semibold">
              Create Task
            </h2>

            <input
              value={title}
              placeholder="Title"
              className="border p-2 w-full rounded"
              onChange={(e) => setTitle(e.target.value)}
            />

            <textarea
              value={description}
              placeholder="Description"
              className="border p-2 w-full rounded"
              onChange={(e) => setDescription(e.target.value)}
            />

            <div className="flex justify-end gap-2">

              <button
                onClick={() => setShowCreateModal(false)}
                className="border px-3 py-1 rounded"
              >
                Cancel
              </button>

              <button
                onClick={createTask}
                className="bg-green-500 text-white px-4 py-1 rounded"
              >
                Create
              </button>

            </div>

          </div>

        </div>

      )}

      {/* EDIT TASK MODAL */}

      {showEditModal && (

        <div className="fixed inset-0 flex justify-center items-center bg-black/40">

          <div className="bg-white p-6 rounded space-y-4 w-[350px]">

            <h2 className="text-xl font-semibold">
              Edit Task
            </h2>

            <input
              value={title}
              className="border p-2 w-full rounded"
              onChange={(e) => setTitle(e.target.value)}
            />

            <textarea
              value={description}
              className="border p-2 w-full rounded"
              onChange={(e) => setDescription(e.target.value)}
            />

            <div className="flex justify-end gap-2">

              <button
                onClick={() => setShowEditModal(false)}
                className="border px-3 py-1 rounded"
              >
                Cancel
              </button>

              <button
                onClick={updateTask}
                className="bg-blue-500 text-white px-4 py-1 rounded"
              >
                Update
              </button>

            </div>

          </div>

        </div>

      )}

    </div>

  )

}