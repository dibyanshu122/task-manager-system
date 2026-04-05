import prisma from '../lib/prisma.js'
import { Request, Response } from 'express'

export const createTask = async (req: Request, res: Response) => {

  const { title, description } = req.body

  const task = await prisma.task.create({
    data: {
      title,
      description,
      userId: req.user!.userId
    }
  })

  res.status(201).json(task)

}


export const getTasks = async (req: any, res: any) => {

  try {

    const userId = req.user.userId

    const page = parseInt(req.query.page) || 1
    const limit = parseInt(req.query.limit) || 10
    const status = req.query.status
    const search = req.query.search

    const skip = (page - 1) * limit

    const where: any = {
      userId
    }

    if (status) {
      where.status = status
    }

    if (search) {
      where.title = {
        contains: search
      }
    }

    const tasks = await prisma.task.findMany({
      where,
      skip,
      take: limit,
      orderBy: {
        createdAt: "desc"
      }
    })

    const totalTasks = await prisma.task.count({
      where
    })

    res.json({
      totalTasks,
      currentPage: page,
      totalPages: Math.ceil(totalTasks / limit),
      tasks
    })

  } catch (error) {

    console.error(error)

    res.status(500).json({
      message: "Failed to fetch tasks"
    })

  }

}

export const updateTask = async (req: any, res: any) => {

  const { id } = req.params
  const { title, description, status } = req.body

  const task = await prisma.task.findUnique({
    where: { id }
  })

  if (!task) {
    return res.status(404).json({
      message: 'Task not found'
    })
  }

  if (task.userId !== req.user.userId) {
    return res.status(403).json({
      message: 'Not authorized'
    })
  }

  const updatedTask = await prisma.task.update({
    where: { id },
    data: {
      title,
      description,
      status
    }
  })

  res.json(updatedTask)

}

export const deleteTask = async (req: any, res: any) => {

  const { id } = req.params

  const task = await prisma.task.findUnique({
    where: { id }
  })

  if (!task) {
    return res.status(404).json({
      message: 'Task not found'
    })
  }

  if (task.userId !== req.user.userId) {
    return res.status(403).json({
      message: 'Not authorized'
    })
  }

  await prisma.task.delete({
    where: { id }
  })

  res.json({
    message: 'Task deleted successfully'
  })

}

export const toggleTaskStatus = async (req: any, res: any) => {

  const { id } = req.params

  const task = await prisma.task.findUnique({
    where: { id }
  })

  if (!task) {
    return res.status(404).json({
      message: 'Task not found'
    })
  }

  if (task.userId !== req.user.userId) {
    return res.status(403).json({
      message: 'Not authorized'
    })
  }

  const updatedTask = await prisma.task.update({
    where: { id },
    data: {
      status: task.status === "done" ? "todo" : "done"
    }
  })

  res.json(updatedTask)
}