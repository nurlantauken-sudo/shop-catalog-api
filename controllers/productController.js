import * as service from "../services/productService.js";
export async function getProducts(req, res) { res.json(await service.getAllProducts()); }
export async function getProductById(req, res) {
  const product = await service.findProductById(Number(req.params.id));
  if (!product) return res.status(404).json({ message: "Product not found" });
  res.json(product);
}
export async function createProduct(req, res) { res.status(201).json(await service.addProduct(req.body)); }
export async function updateProduct(req, res) {
  res.json(await service.updateProductById(Number(req.params.id), req.body));
}
export async function deleteProduct(req, res) {
  await service.deleteProductById(Number(req.params.id));
  res.status(204).end();
}
export async function getWithCategories(req, res) { res.json(await service.getProductsWithCategories()); }
export async function getByCategory(req, res) {
  const name = req.query.name;
  if (typeof name !== "string" || !name.trim()) return res.status(400).json({ message: "Query parameter name is required" });
  res.json(await service.getProductsByCategory(name.trim()));
}
export async function getByCategoryId(req, res) {
  res.json(await service.getProductsByCategoryId(Number(req.params.id)));
}
