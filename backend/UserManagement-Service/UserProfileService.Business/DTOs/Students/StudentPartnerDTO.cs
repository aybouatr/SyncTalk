using System;
using DataAccesLayer;

namespace BusinessLogicLayer
{

    //     export interface Partner {
    //   userName: string
    //   is_online: boolean
    //   nativeLanguage: string
    //   targetLanguage: string
    //   languageLevel: string
    //   mutualRating: number
    //   preferredTopicsToDiscuss: string
    //   interest: string[]
    // }
    public class StudentPartnerDTO
    {

        public string? userName { get; set; }
        
        public string? nativeLanguage { get; set; }

        public string? targetLanguage { get; set; }

        public string? languageLevel { get; set; }

        public bool is_online { get; set; } = true;

        public string? Nationnality { get; set; } = "Unknown";

        public int mutualRating { get; set; }

        public string? preferredTopicsToDiscuss { get; set; }


        public long interest { get; set; }


        public StudentPartnerDTO(
             string? userName,
             string? nativeLanguage,
             string? targetLanguage,
             string? languageLevel,
             string? nationnality,
             int mutualRating,
             string? preferredTopicsToDiscuss,
             long interest)
        {
            this.userName = userName;
            this.nativeLanguage = nativeLanguage;
            this.targetLanguage = targetLanguage;
            this.Nationnality = nationnality;
            this.languageLevel = languageLevel;
            this.mutualRating = mutualRating;
            this.preferredTopicsToDiscuss = preferredTopicsToDiscuss;
            this.interest = interest;
        }
    }

}