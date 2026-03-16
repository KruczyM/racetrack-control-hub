import { verifyAccessKey } from "../security/accessKeys.js";

import express from "express";
import { setAuthCookie } from "../security/cookie.js";

 const router = express.Router();

// get password from client side
router.post("/verify-key", async (req, res) => {
    const userRole = req.body.role;
    const userKey = req.body.key;
    const result = await verifyAccessKey(userRole,userKey);

    if (result != null) {
        setAuthCookie(res,result) //greate auth_token cookie here
        return res.json({ url: result });
    }
    res.status(401).json({ message: "Wrong key, try again" });
});

export default router;