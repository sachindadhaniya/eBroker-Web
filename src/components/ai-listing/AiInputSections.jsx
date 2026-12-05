"use client";
import { Textarea } from "@/components/ui/textarea";
import { Label } from "@/components/ui/label";
import { useTranslation } from "@/components/context/TranslationContext";
import PropertyTypeRadio from "@/components/reusable-components/add-property/PropertyTypeRadio";
import PropertyRentDuration from "@/components/reusable-components/add-property/PropertyRentDuration";
import ProjectTypeRadio from "@/components/reusable-components/add-project/ProjectTypeRadio";

export const PROMPT_MIN_LENGTH = 10;
export const PROMPT_MAX_LENGTH = 1000;

export const AiSectionCard = ({ Icon, title, description, children }) => (
    <section className="w-full bg-card text-card-foreground rounded-2xl border border-border shadow-card flex flex-col overflow-hidden">
        <div className="w-full p-3 sm:p-4 border-b border-border flex items-center gap-3 sm:gap-4">
            <div className="w-12 h-12 sm:w-14 sm:h-14 rounded-2xl primaryBgLight12 flex items-center justify-center shrink-0">
                <Icon className="w-5 h-5 sm:w-6 sm:h-6 primaryColor" aria-hidden="true" />
            </div>
            <div className="flex-1 min-w-0 flex flex-col items-start gap-1">
                <h3 className="text-foreground text-lg sm:text-xl font-bold leading-tight sm:leading-6">{title}</h3>
                {description && <p className="text-muted-foreground text-sm sm:text-base font-medium leading-5 sm:leading-6">{description}</p>}
            </div>
        </div>
        <div className="w-full p-3 sm:p-4 flex flex-col gap-4">{children}</div>
    </section>
);

const FieldLabel = ({ children }) => <span className="brandColor text-sm sm:text-base font-medium">{children}</span>;

export const AiTypeChoice = ({ entityType, typeValue, onChangeType, rentDuration, onChangeRentDuration }) => {
    const t = useTranslation();
    const handleChange = (_event, _name, value) => onChangeType(value);

    if (entityType === "project") {
        return (
            <div className="flex flex-col gap-2">
                <FieldLabel>{t("projectType")}</FieldLabel>
                <div className="grid grid-cols-2 gap-3">
                    <ProjectTypeRadio value="under_construction" name="aiProjectType" checked={typeValue === "under_construction"} onChange={handleChange} label={t("underConstruction")} />
                    <ProjectTypeRadio value="upcoming" name="aiProjectType" checked={typeValue === "upcoming"} onChange={handleChange} label={t("upcoming")} />
                </div>
            </div>
        );
    }

    return (
        <div className="flex flex-col gap-4">
            <div className="flex flex-col gap-2">
                <FieldLabel>{t("listingType")}</FieldLabel>
                <div className="grid grid-cols-2 gap-3">
                    <PropertyTypeRadio value="Sell" name="propertyType" checked={typeValue === "Sell"} onChange={handleChange} label={t("sell")} />
                    <PropertyTypeRadio value="Rent" name="propertyType" checked={typeValue === "Rent"} onChange={handleChange} label={t("rent")} />
                </div>
            </div>
            {typeValue === "Rent" && (
                <div className="flex flex-col gap-2">
                    <FieldLabel>{t("rentDuration")}</FieldLabel>
                    <PropertyRentDuration value={rentDuration} onChange={(value) => onChangeRentDuration(value)} />
                </div>
            )}
        </div>
    );
};

export const AiPromptField = ({ entityType, prompt, onChange, disabled }) => {
    const t = useTranslation();
    return (
        <div className="flex flex-col gap-2">
            <Label htmlFor="ai-prompt" className="sr-only">{t("aiPromptLabel")}</Label>
            <Textarea
                id="ai-prompt"
                value={prompt}
                maxLength={PROMPT_MAX_LENGTH}
                disabled={disabled}
                onChange={(e) => onChange(e.target.value)}
                placeholder={entityType === "project" ? t("aiPromptPlaceholderProject") : t("aiPromptPlaceholderProperty")}
                className="w-full min-h-32 sm:min-h-36 p-3 sm:p-4 bg-background border border-input rounded-xl text-sm sm:text-base text-foreground placeholder:text-muted-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:border-primary transition-colors resize-y"
            />
            <div className="flex items-center justify-between gap-3 text-xs sm:text-sm text-muted-foreground">
                <span>{t("aiCharacters").replace("{{count}}", prompt.length)} / {PROMPT_MAX_LENGTH}</span>
                {prompt && (
                    <button type="button" onClick={() => onChange("")} disabled={disabled} className="primaryColor font-semibold hover:underline disabled:opacity-50 cursor-pointer rounded focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring">
                        {t("clear")}
                    </button>
                )}
            </div>
        </div>
    );
};
