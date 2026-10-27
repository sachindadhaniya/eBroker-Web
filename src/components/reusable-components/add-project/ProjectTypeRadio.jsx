import React from 'react'

const ProjectTypeRadio = ({ value, checked, onChange, label, name }) => {
    const handleChange = (e) => {
        onChange(e, name, value);
    };

    return (
        <label
            htmlFor={`projectType_${value}`}
            className={`flex items-center gap-3.5 p-3.5 sm:p-4 rounded-xl border transition-all cursor-pointer flex-1 select-none ${
                checked
                    ? "primaryBgLight12 primaryBorderColor shadow-xs"
                    : "bg-white newBorderColor hover:border-neutral-300"
            }`}
        >
            <input
                id={`projectType_${value}`}
                type="radio"
                name={name}
                value={value}
                checked={checked}
                onChange={handleChange}
                className="sr-only"
            />
            <div
                className={`w-5 h-5 rounded-full border-2 flex items-center justify-center shrink-0 transition-colors ${
                    checked ? "primaryBorderColor bg-white" : "newBorderColor bg-white"
                }`}
            >
                {checked && <div className="w-2.5 h-2.5 rounded-full primaryBg"></div>}
            </div>
            <span className={`text-sm sm:text-base font-semibold leading-tight ${
                checked ? "primaryColor" : "brandColor"
            }`}>
                {label}
            </span>
        </label>
    );
};

export default ProjectTypeRadio;