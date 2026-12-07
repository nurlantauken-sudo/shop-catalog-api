import { Router } from "express";
import * as controller from "../controllers/categoryController.js";
import { validateId } from "../middleware/validateProduct.js";
import { requireAuth, requireRole } from "../middleware/authMiddleware.js";

const router = Router();
router.get("/", controller.getCategories);
router.get("/with-products", controller.getWithProducts);
router.get("/:id", validateId, controller.getCategoryById);
router.post("/", requireAuth, requireRole("admin"), controller.createCategory);
export default router;
