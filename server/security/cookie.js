//set cookie with staff role that we can then check with out middleware who decides if user can see this page
const cookieOptions = {
        maxAge: 60 * 60 * 1000, //hour
        signed: true, // Enable signing
        httpOnly: true,
        sameSite: 'strict',
        path: '/',
    };


export const setAuthCookie = (res, role) => {
    res.cookie(role, "authorized", cookieOptions);
};

export const clearAuthCookie = (res, role) => {
    res.clearCookie(role, cookieOptions);
};

// Only one user can be logged in at a time
// export const setAuthCookie = (res,role) => {
//     res.cookie('auth_token', role, cookieOptions)
// }