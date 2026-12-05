import React from "react";
import { BsX } from "react-icons/bs";

const CloseButton = ({ onClose }) => {
    return (
        <button
            onClick={onClose}
            className="flex items-center justify-center w-10 h-10 bg-card border border-border rounded-xl hover:bg-muted transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
            aria-label="Close modal"
            type="button"
        >
            <BsX className="w-6 h-6 text-muted-foreground" aria-hidden="true" />
        </button>
    );
};

export default CloseButton;