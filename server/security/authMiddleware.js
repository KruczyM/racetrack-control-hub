import cookie from 'cookie';
import signature from 'cookie-signature';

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

//Middleware to check user has rights in WebSocket side
export const socketAuthMiddleware = (socket, next) => {

    //search cookie if not cookie then use socket role public and go on
    const headerCookie = socket.request.headers.cookie;

    if (!headerCookie) {
        socket.userRole  = 'public';
        socket.publicView = socket.handshake.auth.publicView ?? null;
        return next();
    }

    //when there is cookie then we use cookie library to change string to object and try to find there one of our role
    const parsedCookies = cookie.parse(headerCookie);

    const requestedRole = socket.handshake.auth.requestedRole;
    const rawValue = parsedCookies[requestedRole];

    //if so then we make sure it is signed cookie that starts always with s
    //when signed value match to our value we know this cookie is valid and can give socket role
    if (rawValue && rawValue.startsWith('s:')) {
        const signedValue = rawValue.slice(2);
        const validateValue = signature.unsign(signedValue, process.env.SECRET_KEY )

        if (validateValue === 'authorized') {
            socket.userRole = requestedRole;
        } else {
            socket.userRole = 'public';
        }
    } else {
        socket.userRole = 'public'
    }

    next();
}