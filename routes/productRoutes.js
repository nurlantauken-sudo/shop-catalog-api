import { Router } from "express";
import * as controller from "../controllers/productController.js";
import { validateId, validateProduct } from "../middleware/validateProduct.js";
import { requireAuth, requireRole } from "../middleware/authMiddleware.js";

const router = Router();
router.get("/", controller.getProducts);
router.get("/with-categories", controller.getWithCategories);
router.get("/by-category", controller.getByCategory);
router.get("/by-category-id/:id", validateId, controller.getByCategoryId);
router.get("/:id", validateId, controller.getProductById);
router.post("/", requireAuth, requireRole("admin"), validateProduct, controller.createProduct);
router.patch("/:id", requireAuth, requireRole("admin"), validateId, validateProduct, controller.updateProduct);
router.delete("/:id", requireAuth, requireRole("admin"), validateId, controller.deleteProduct);
export default router;
