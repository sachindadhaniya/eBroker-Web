import React from 'react';

const PropertyFormShell = ({ title, tabItems, activeTab, onTabChange, children, showRoundedBorders = false }) => {
    return (
        <div className="space-y-4 p-2 md:p-0">
            <h1 className="text-2xl font-semibold text-foreground">{title}</h1>

            <div className={`bg-card text-card-foreground border border-border shadow-card w-full overflow-hidden ${showRoundedBorders ? 'rounded-2xl' : 'rounded-2xl'}`}>

                <div className="border-b border-border">
                    <div className="flex overflow-x-auto">
                        {tabItems.map((tab) => (
                            <button
                                key={tab.id}
                                type="button"
                                onClick={() => onTabChange(tab.id)}
                                className={`relative px-6 py-3 rounded-none border-b-2 whitespace-nowrap transition-colors cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring ${activeTab === tab.id
                                    ? 'border-primary text-primary font-medium'
                                    : 'border-transparent text-muted-foreground hover:text-foreground'
                                    }`}
                            >
                                {tab.label}
                            </button>
                        ))}
                    </div>
                </div>

                <div className="p-6">{children}</div>
            </div>
        </div>
    );
};

export default PropertyFormShell;