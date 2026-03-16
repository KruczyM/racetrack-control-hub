//Middleware that checks persona and decides if youser has access there

export const authorizeRoleMiddleware = (requiredRole) => {
    return (req, res, next) => {
        //read first cookie
        //const userRole = req.signedCookies.auth_token;

        
        const authCookie = req.signedCookies[requiredRole];
                if (!authCookie) {
            return res.status(401).json({ message: "Not signed in." });
        }

        // if(!userRole) {
        //     return res.status(401).json({ message: "No access; not yet signed in." });
        // }
        
        // if(userRole !== requiredRole) {
        //     return res.status(403).json({ message: `No access; wrong role. Access for role ${requiredRole}, signed in as ${userRole}.` });
        // }

        //if all good then move forward
        //req.userRole = userRole;

        next()
    }
}

