import { verifyAccessToken } from "../services/tokenService.js";

function getBearerToken(req) {
    const header = req.headers.authorization;
    if (!header) return null;

    const [scheme, token] = header.split(" ");
    return scheme === "Bearer" && token ? token : null;
}

export function requireAuth(req, res, next) {
    const token = getBearerToken(req);
    if (!token) {
        return res.status(401).json({ message: "Authentication required" });
    }

    try {
        const payload = verifyAccessToken(token);
        req.user = { id: Number(payload.sub), role: payload.role };
        return next();
    } catch {
        return res.status(401).json({ message: "Invalid or expired token" });
    }
}

export function requireRole(...allowedRoles) {
    return function (req, res, next) {
        if (!req.user) {
            return res.status(401).json({ message: "Authentication required" });
        }
        if (!allowedRoles.includes(req.user.role)) {
            return res.status(403).json({ message: "Forbidden" });
        }
        return next();
    };
}
