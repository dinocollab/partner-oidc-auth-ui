import React from "react";

export const LoginError = () => {
    return (
        <div style={{ color: 'red', padding: '20px', fontFamily: 'sans-serif' }}>
            <h3>Login Failed</h3>
            <p>There was an error processing your login. Please try again.</p>
        </div>
    );
};
