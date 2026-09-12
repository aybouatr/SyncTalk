using System;
using DataAccesLayer;
using System.Collections.Generic;


namespace BusinessLogicLayer
{
    public class ServiceAI_Suggestion_Subject
    {
        static public bool GetServiceAI_Suggestion_SubjectById(long id, out AI_Suggestion_SubjectDTO? serviceAI_Suggestion_Subject)
        {
            if (ServiceAI_Suggestion_Subject.GetServiceAI_Suggestion_SubjectById(id, out AI_Suggestion_SubjectDTO? serviceAI_Suggestion_SubjectDTO))
            {
                serviceAI_Suggestion_Subject = serviceAI_Suggestion_SubjectDTO;
            }
            else
            {
                serviceAI_Suggestion_Subject = null;
            }
            return serviceAI_Suggestion_Subject != null;
        }

        static public List<AI_Suggestion_SubjectDTO>? GetAllServiceAI_Suggestion_Subjects(long matchInteractionId)
        {
            List<AI_Suggestion_SubjectDTO> serviceAI_Suggestion_Subjects = new List<AI_Suggestion_SubjectDTO>();

            if (AI_Suggestion_Subject.Get_AI_Suggestion_SubjectDTO_MatchInteractions_Id(matchInteractionId, out List<AI_Suggestion_SubjectDTO>? serviceAI_Suggestion_SubjectDTOs))
                return serviceAI_Suggestion_SubjectDTOs;
            return null;

        }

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