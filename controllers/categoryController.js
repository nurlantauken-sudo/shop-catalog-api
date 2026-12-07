import * as service from "../services/categoryService.js";
import { prisma } from "../config/prisma.js";

export async function getCategories(req, res) {
  res.json(await service.getAllCategories());
}

export async function getCategoryById(req, res) {
  const category = await service.findCategoryById(Number(req.params.id));
  if (!category) return res.status(404).json({ message: "Category not found" });
  res.json(category);
}

export async function getWithProducts(req, res) {
  res.json(await service.getCategoriesWithProducts());
}

export async function createCategory(req, res) {
  const body = req.body;
  if (!body || typeof body !== "object" || Array.isArray(body)) {
    return res.status(400).json({ message: "Request body must be a JSON object" });
  }
  if (Object.keys(body).some((key) => key !== "name")) {
    return res.status(400).json({ message: "Request contains an unknown category field" });
  }
  const { name } = body;
  if (typeof name !== "string" || !name.trim() || name.trim().length > 100) {
    return res.status(400).json({ message: "name must be a non-empty string of at most 100 characters" });
  }
  const category = await prisma.categories.create({ data: { name: name.trim() } });
  res.status(201).json(category);
}
