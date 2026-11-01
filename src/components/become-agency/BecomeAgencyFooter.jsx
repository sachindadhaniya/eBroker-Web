import React from 'react';

const BecomeAgencyFooter = () => {
    return (
        <footer className="w-full bg-black py-4 mt-8 flex justify-center items-center">
            <p className="text-white text-xs font-light">
                Copyright © {new Date().getFullYear()} eBroker. All Rights Reserved.
            </p>
        </footer>
    );
};

export default BecomeAgencyFooter;

