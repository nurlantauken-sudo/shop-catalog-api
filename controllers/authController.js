import { registerUser, authenticateUser } from "../services/authService.js";
import { createAccessToken } from "../services/tokenService.js";
import { prisma } from "../config/prisma.js";

function validateCredentials(body, registration = false) {
  if (!body || typeof body !== "object" || Array.isArray(body)) return "Request body must be a JSON object";
  const { name, email, password } = body;
  if (registration && (typeof name !== "string" || name.trim().length < 2 || name.trim().length > 100)) return "name must be 2–100 characters";
  if (typeof email !== "string" || email.length > 254 || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email.trim())) return "A valid email is required";
  if (typeof password !== "string" || password.length < 8 || password.length > 128) return "password must contain 8–128 characters";
  return null;
}
export async function register(req, res) {
  const invalid = validateCredentials(req.body, true);
  if (invalid) return res.status(400).json({ message: invalid });
  const user = await registerUser(req.body);
  res.status(201).json({ user });
}
export async function login(req, res) {
  const invalid = validateCredentials(req.body);
  if (invalid) return res.status(400).json({ message: invalid });
  const user = await authenticateUser(req.body.email, req.body.password);
  if (!user) return res.status(401).json({ message: "Invalid email or password" });
  res.json({ user, accessToken: createAccessToken(user) });
}
export async function getCurrentUser(req, res) {
  const user = await prisma.user.findUnique({
    where: { id: req.user.id },
    select: { id: true, name: true, email: true, role: true }
  });
  if (!user) return res.status(401).json({ message: "Authentication required" });
  res.json({ user });
}
