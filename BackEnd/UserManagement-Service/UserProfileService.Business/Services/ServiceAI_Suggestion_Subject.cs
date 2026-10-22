using System;
using DataAccesLayer;
using System.Collections.Generic;


namespace BusinessLogicLayer
{
    public class ServiceAI_Suggestion_Subject
    {
        static public bool GetAll_AI_Suggestion_SubjectByStudentsId(long id_student1,long id_student2, out List<AI_Suggestion_SubjectDTO>? aiSuggestionSubjects)
        {
            if (id_student1 == -1 || id_student2 == -1)
            {
                aiSuggestionSubjects = null;
                return false;
            }
            
             MatchInteractions.GetIDByStudentIds(id_student1, id_student2, out long matchInteractionId);
            if (matchInteractionId == -1)
            {
                aiSuggestionSubjects = null;
                return false;
            }
             if (AI_Suggestion_Subject.Get_AI_Suggestion_SubjectDTO_MatchInteractions_Id(matchInteractionId, out aiSuggestionSubjects))
            {
                return true;
            }
            
            return false;
        }

        // static public List<AI_Suggestion_SubjectDTO>? GetAllServiceAI_Suggestion_Subjects(long matchInteractionId)
        // {
        //     List<AI_Suggestion_SubjectDTO> serviceAI_Suggestion_Subjects = new List<AI_Suggestion_SubjectDTO>();

        //     if (AI_Suggestion_Subject.Get_AI_Suggestion_SubjectDTO_MatchInteractions_Id(matchInteractionId, out List<AI_Suggestion_SubjectDTO>? serviceAI_Suggestion_SubjectDTOs))
        //         return serviceAI_Suggestion_SubjectDTOs;
        //     return null;

        // }

        static public bool AddNewServiceAI_Suggestion_Subject(ref AI_Suggestion_SubjectDTO? serviceAI_Suggestion_SubjectDTO)
        {
           
            if (AI_Suggestion_Subject.Add_AI_Suggestion_SubjectDTO(ref serviceAI_Suggestion_SubjectDTO))
            {
                return true;
            }
            return false;
        }

    }



}