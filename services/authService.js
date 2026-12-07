import { prisma } from "../config/prisma.js";
import { hashPassword, verifyPassword } from "./passwordService.js";

export async function registerUser({ name, email, password }) {
  const normalizedEmail = email.trim().toLowerCase();
  const existing = await prisma.user.findUnique({ where: { email: normalizedEmail } });
  if (existing) {
    const error = new Error("Email already registered");
    error.status = 409;
    throw error;
  }
  const passwordHash = await hashPassword(password);
  return prisma.user.create({
    data: { name: name.trim(), email: normalizedEmail, passwordHash, role: "user" },
    select: { id: true, name: true, email: true, role: true }
  });
}

export async function authenticateUser(email, password) {
  const user = await prisma.user.findUnique({ where: { email: email.trim().toLowerCase() } });
  if (!user) return null;
  if (!(await verifyPassword(user.passwordHash, password))) return null;
  return { id: user.id, name: user.name, email: user.email, role: user.role };
}
