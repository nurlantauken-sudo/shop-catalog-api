const allowedFields = new Set([
    "name",
    "price",
    "description",
    "characteristics",
    "stockQuantity",
    "category_id"
]);

export function validateId(req, res, next) {
    const id = Number(req.params.id);
    if (!Number.isSafeInteger(id) || id <= 0) {
        return res.status(400).json({ message: "Invalid product ID" });
    }
    return next();
}

export function validateProduct(req, res, next) {
    const data = req.body;
    if (!data || typeof data !== "object" || Array.isArray(data)) {
        return res.status(400).json({ message: "Expected JSON object" });
    }

    const keys = Object.keys(data);
    if (keys.some((key) => !allowedFields.has(key))) {
        return res.status(400).json({ message: "Unknown product field" });
    }
    if (req.method === "PATCH" && keys.length === 0) {
        return res.status(400).json({ message: "No fields to update" });
    }
    if (req.method === "POST" && ["name", "price"].some((key) => !(key in data))) {
        return res.status(400).json({ message: "Required: name, price" });
    }

    if ("name" in data && (typeof data.name !== "string" || !data.name.trim() || data.name.length > 150)) {
        return res.status(400).json({ message: "Invalid name" });
    }
    if ("price" in data && (!Number.isSafeInteger(data.price) || data.price < 0)) {
        return res.status(400).json({ message: "Invalid price" });
    }
    if ("description" in data && data.description !== null && typeof data.description !== "string") {
        return res.status(400).json({ message: "Invalid description" });
    }
    if ("characteristics" in data && (!data.characteristics || typeof data.characteristics !== "object" || Array.isArray(data.characteristics))) {
        return res.status(400).json({ message: "Invalid characteristics" });
    }
    if ("stockQuantity" in data && (!Number.isSafeInteger(data.stockQuantity) || data.stockQuantity < 0)) {
        return res.status(400).json({ message: "Invalid stockQuantity" });
    }
    if ("category_id" in data && data.category_id !== null && (!Number.isSafeInteger(data.category_id) || data.category_id <= 0)) {
        return res.status(400).json({ message: "Invalid category_id" });
    }

    return next();
}
