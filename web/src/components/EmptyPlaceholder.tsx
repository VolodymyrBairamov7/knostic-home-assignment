import type React from "react";

export const EmptyPlaceholder: React.FC<{ message: string }> = ({ message }) => (
    <p className="state">{message}</p>
);
