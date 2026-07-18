import React from "react";

export const LogoutError = () => {
    return (
        <div style={{ color: 'red', padding: '20px', fontFamily: 'sans-serif' }}>
            <h3>Logout Failed</h3>
            <p>There was an error processing your logout. Please try again.</p>
        </div>
    );
};
