import type { LanguagesDTO } from "../types/languagesDTO";

export const getLanguageFlags = (Target: string | null | undefined, options: LanguagesDTO[] | null | undefined) => {
    if (!Target || !options) 
        return "🌐";
    return options.find(option => option.language.toLowerCase() === Target.toLowerCase())?.flag || "🌐";
};