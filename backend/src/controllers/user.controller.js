import { createUser, deleteUser, getUser, listUsers, updateUser } from '../services/user.service.js'

export async function listUsersController(_req, res) {
  res.json({ success: true, data: await listUsers() })
}
export async function getUserController(req, res) {
  res.json({ success: true, data: await getUser(req.params.userId) })
}
export async function createUserController(req, res) {
  res.status(201).json({ success: true, data: await createUser(req.body) })
}
export async function updateUserController(req, res) {
  res.json({ success: true, data: await updateUser(req.params.userId, req.body) })
}
export async function deleteUserController(req, res) {
  res.json({ success: true, data: await deleteUser(req.params.userId) })
}
