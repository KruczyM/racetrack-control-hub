import { verifyAccessKey } from "../security/accessKeys.js";

import express from "express";
import { setAuthCookie, clearAuthCookie } from "../security/cookie.js";
import { authorizeRoleMiddleware } from "../security/authMiddleware.js";


const router = express.Router();

// get password from client side
router.post("/verify-key", async (req, res) => {
    const userRole = req.body.role;
    const userKey = req.body.key;
    const result = await verifyAccessKey(userRole, userKey);

    if (!result) {
        return res.status(401).json({ message: "Wrong key, try again" });
    }

    setAuthCookie(res, result) //greate auth_token cookie here
     return res.json({ success: true, role: result });

});

router.get("/front-desk", authorizeRoleMiddleware("front-desk"), (req, res) => {
    res.json({ authenticated: true, role: "front-desk" });
});

router.get("/race-control", authorizeRoleMiddleware("race-control"), (req, res) => {
    res.json({ authenticated: true, role: "race-control" });
});

router.get("/lap-line-tracker", authorizeRoleMiddleware("lap-line-tracker"), (req, res) => {
    res.json({ authenticated: true, role: "lap-line-tracker" });
});

router.post("/logout", (req, res) => {
    const { role } = req.body;
    clearAuthCookie(res, role);
    res.json({ success: true });
});


// router.post("/logout", (req, res) => {
//     res.clearCookie("auth_token", {
//         httpOnly: true,
//         sameSite: "strict",
//         signed: true,
//         path: "/",
//     });

//     res.json({ success: true });
// });


export default router;