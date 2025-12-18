const express = require('express');
const { PrismaClient } = require('@prisma/client');
const authMiddleware = require('../middleware/auth');

const router = express.Router();
const prisma = new PrismaClient();

router.use(authMiddleware);

router.get('/', async (req, res) => {
    try {
        const tasks = await prisma.task.findMany({
            where: { userId: req.userId },
            orderBy: { createdAt: 'desc' }
        });
        res.json(tasks);
    } catch (error) {
        console.error('Error al obtener tareas:', error);
        res.status(500).json({ error: 'Error al obtener las tareas' });
    }
});

router.post('/', async (req, res) => {
    try {
        const { title, description, status, priority } = req.body;

        if (!title) {
            return res.status(400).json({ error: 'El título es requerido' });
        }

        const task = await prisma.task.create({
            data: {
                title,
                description: description || null,
                status: status || 'PENDING',
                priority: priority || 'MEDIUM',
                userId: req.userId
            }
        });

        res.status(201).json(task);
    } catch (error) {
        console.error('Error al crear tarea:', error);
        res.status(500).json({ error: 'Error al crear la tarea' });
    }
});

router.put('/:id', async (req, res) => {
    try {
        const { id } = req.params;
        const { title, description, status, priority } = req.body;

        const existingTask = await prisma.task.findFirst({
            where: { id: parseInt(id), userId: req.userId }
        });

        if (!existingTask) {
            return res.status(404).json({ error: 'Tarea no encontrada' });
        }

        const task = await prisma.task.update({
            where: { id: parseInt(id) },
            data: {
                title: title !== undefined ? title : existingTask.title,
                description: description !== undefined ? description : existingTask.description,
                status: status !== undefined ? status : existingTask.status,
                priority: priority !== undefined ? priority : existingTask.priority
            }
        });

        res.json(task);
    } catch (error) {
        console.error('Error al actualizar tarea:', error);
        res.status(500).json({ error: 'Error al actualizar la tarea' });
    }
});

router.delete('/:id', async (req, res) => {
    try {
        const { id } = req.params;

        const existingTask = await prisma.task.findFirst({
            where: { id: parseInt(id), userId: req.userId }
        });

        if (!existingTask) {
            return res.status(404).json({ error: 'Tarea no encontrada' });
        }

        await prisma.task.delete({ where: { id: parseInt(id) } });

        res.json({ message: 'Tarea eliminada exitosamente' });
    } catch (error) {
        console.error('Error al eliminar tarea:', error);
        res.status(500).json({ error: 'Error al eliminar la tarea' });
    }
});

module.exports = router;
