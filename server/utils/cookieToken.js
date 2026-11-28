const cookieToken = (user,res) => {
    const token = user.getJwtToken();
    const expiresInDays = Number(process.env.COOKIE_EXPIRES) || 7;
    const options = {
        expires: new Date(Date.now() + expiresInDays * 24 * 60 * 60 * 1000),
        httpOnly: true,
        sameSite: 'lax',
        secure: process.env.NODE_ENV === 'production'
    }

    user.password=undefined;
    res.status(200).cookie('token', token, options).json({
        success:true,
        token,
        user
    });
}

module.exports = cookieToken;