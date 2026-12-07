import { prisma } from "../config/prisma.js";

export const productInclude = { categories: { select: { id: true, name: true } } };
export async function getAllProducts() {
  return prisma.products.findMany({ orderBy: { id: "asc" }, include: productInclude });
}
export async function findProductById(id) {
  return prisma.products.findUnique({ where: { id }, include: productInclude });
}
export async function addProduct(data) {
  return prisma.products.create({ data, include: productInclude });
}
export async function updateProductById(id, data) {
  return prisma.products.update({ where: { id }, data, include: productInclude });
}
export async function deleteProductById(id) {
  return prisma.products.delete({ where: { id }, include: productInclude });
}
export async function getProductsWithCategories() {
  return getAllProducts();
}
export async function getProductsByCategory(categoryName) {
  return prisma.products.findMany({ where: { categories: { is: { name: categoryName } } }, include: productInclude });
}
export async function getProductsByCategoryId(categoryId) {
  return prisma.products.findMany({ where: { category_id: categoryId }, include: productInclude });
}
