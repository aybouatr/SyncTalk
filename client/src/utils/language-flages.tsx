import useLanguages from "../services/languages.API";

export const getLanguageFlags = (language : string | null) => {
    const {data : languages, isLoading : isLoadingLanguages} = useLanguages();

    if (isLoadingLanguages) {
        return null;
    }
    const languageData = languages?.find((item) => item.language === language);
    if (!languageData) {
        return null;
    }
    return languageData?.flag || null;
};