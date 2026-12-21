// Legacy browser-only admin has been retired. All administration is server-authenticated.
if (location.pathname.startsWith('/admin')) location.replace('/admin');
