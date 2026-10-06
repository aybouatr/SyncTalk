using System;

namespace DataAccesLayer
{
    public class AI_Suggestion_SubjectDTO
    {
        public long Id { get; set; }
        public string? SubjectName { get; set; }
        public MatchInteractionsDTO? MatchInteraction { get; set; }
        public DateTime? InteractionDate { get; set; }

        public AI_Suggestion_SubjectDTO(long id, string? subjectName, DateTime? interactionDate, MatchInteractionsDTO matchInteractions)
        {
            Id = id;
            SubjectName = subjectName;
            InteractionDate = interactionDate;
            MatchInteraction = matchInteractions;
        }
    }
}