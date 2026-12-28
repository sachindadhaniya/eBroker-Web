import React from 'react';

const BecomeBuilderFooter = () => {
    return (
        <footer className="w-full bg-card border-t border-border py-4 mt-8 flex justify-center items-center">
            <p className="text-muted-foreground text-xs font-light">
                Copyright © {new Date().getFullYear()} Square29. All Rights Reserved.
            </p>
        </footer>
    );
};

export default BecomeBuilderFooter;
