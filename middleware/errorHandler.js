export function errorHandler(error, req, res, next) {
    if (res.headersSent) return next(error);

    if (error?.code === "P2025") {
        return res.status(404).json({ message: "Record not found" });
    }
    if (error?.code === "P2003") {
        return res.status(409).json({ message: "Foreign key constraint violation" });
    }
    if (error?.code === "P2002") {
        return res.status(409).json({ message: "A record with these values already exists" });
    }
    if (error instanceof SyntaxError && error.status === 400 && "body" in error) {
        return res.status(400).json({ message: "Invalid JSON" });
    }

    console.error(error);
    return res.status(500).json({ message: "Internal Server Error" });
}
