import type React from "react";

export const ErrorMessage: React.FC<{ message?: string | null }> = ({ message }) => (
    <p className="state errorstate">{message}</p>
);
