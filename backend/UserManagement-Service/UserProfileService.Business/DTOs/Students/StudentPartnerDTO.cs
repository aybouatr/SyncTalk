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

        public long? userId { get; set; }
        
        public string? nativeLanguage { get; set; }

        public string? targetLanguage { get; set; }

        public string? languageLevel { get; set; }

        public bool is_online { get; set; } = true;

        public string? Nationnality { get; set; } = "Unknown";

        public string? pathToProfileImage { get; set; }

        public int mutualRating { get; set; }

        public string? preferredTopicsToDiscuss { get; set; }


        public long interest { get; set; }


        public StudentPartnerDTO(
             string? userName,
             long? userId,
             string? nativeLanguage,
             string? targetLanguage,
             string? languageLevel,
             bool is_online,
             string? nationnality,
             string? pathToProfileImage,
             int mutualRating,
             string? preferredTopicsToDiscuss,
             long interest)
        {
            this.userName = userName;
            this.userId = userId;
            this.nativeLanguage = nativeLanguage;
            this.targetLanguage = targetLanguage;
            this.Nationnality = nationnality;
            this.pathToProfileImage = pathToProfileImage;
            this.languageLevel = languageLevel;
            this.is_online = is_online;
            this.mutualRating = mutualRating;
            this.preferredTopicsToDiscuss = preferredTopicsToDiscuss;
            this.interest = interest;
        }
    }

}