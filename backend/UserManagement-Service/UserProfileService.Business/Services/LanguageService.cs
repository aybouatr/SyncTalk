using DataAccesLayer;
using System;
using System.Collections.Generic;



namespace BusinessLogicLayer
{

    public class LanguageService
    {
        public static List<LanguageDTO> GetAllLanguages()
        {
            Language.GetAllLanguages(out List<LanguageDTO> languages);
            return languages;
        }
    }

}
