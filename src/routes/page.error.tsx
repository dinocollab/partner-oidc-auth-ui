import React from "react";

export const PageError = () => {
    return (
        <div style={{ color: 'red', padding: '20px', fontFamily: 'sans-serif' }}>
            <h3>Authentication Error</h3>
            <p>An unexpected authentication error occurred.</p>
        </div>
    );
};
