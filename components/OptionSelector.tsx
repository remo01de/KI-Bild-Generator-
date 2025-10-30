
import React from 'react';

interface OptionSelectorProps {
    label: string;
    value: string;
    onChange: (value: string) => void;
    options: string[];
}

export const OptionSelector: React.FC<OptionSelectorProps> = ({ label, value, onChange, options }) => {
    return (
        <div>
            <label className="block text-sm font-medium text-text-secondary mb-2">{label}</label>
            <select
                value={value}
                onChange={(e) => onChange(e.target.value)}
                className="w-full bg-base-300 border border-base-300 rounded-md shadow-sm p-3 text-text-primary focus:ring-brand-primary focus:border-brand-primary transition"
            >
                {options.map((option) => (
                    <option key={option} value={option} className="bg-base-200 text-text-primary">
                        {option}
                    </option>
                ))}
            </select>
        </div>
    );
};
