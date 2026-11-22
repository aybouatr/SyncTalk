using System;
using DataAccesLayer;
using System.Collections.Generic;
using System.Net.Http.Json;



namespace BusinessLogicLayer
{
    public class ServiceMatch_Interactions
    {
        private static readonly HttpClient PresenceClient = new HttpClient();
        private const string PresenceEndpoint = "http://presence-service:8000/internal/presence";

        private static bool IsUserOnline(long userId)
        {
            try
            {
                PresenceResponse? response = PresenceClient
                    .GetFromJsonAsync<PresenceResponse>(
                        $"{PresenceEndpoint}/{userId}")
                    .GetAwaiter()
                    .GetResult();

                return response?.Online ?? false;
            }
            catch (Exception ex)
            {
                Console.WriteLine($"Presence lookup failed for user {userId}: {ex.Message}");
                return false;
            }
        }

        private static StudentPartnerDTO SerializeToStudentPartner(StudentResponseDTO studentResponse)
        {


            StudentPartnerDTO partner = new StudentPartnerDTO(
                 studentResponse.FirstName + " " + studentResponse.LastName,
                 studentResponse.Id,
                 studentResponse.NativeLanguage,
                 studentResponse.TargetLanguage,
                 studentResponse.LevelTargetLanguage,
                 IsUserOnline(studentResponse.Id),
                 studentResponse.Nationality,
                    studentResponse.PathToProfileImage,
                 5,
                 studentResponse.PreferredTopicsToDiscuss,
                 studentResponse.Interest
             );
            return partner;
        }

        private sealed class PresenceResponse
        {
            public bool Online { get; set; }
        }

        public static bool FindAllPartnerMatchedByStudentId(long studentId, int NumberOfPartner, out MatchInteractionsResponseDTO? matchInteractionsResponse)
        {
            matchInteractionsResponse = null;

            try
            {
                if (!MatchInteractions.GetRecentMatchInteractionsByStudentId(studentId, NumberOfPartner, out List<MatchInteractionsDTO>? matchInteractionsList))
                {
                    return false;
                }

                if (matchInteractionsList == null || matchInteractionsList.Count == 0)
                {
                    return false;
                }

                matchInteractionsResponse = new MatchInteractionsResponseDTO
                {
                    Id = matchInteractionsList[0].Id,
                    HostStudentId = matchInteractionsList[0].StudentId
                };

                foreach (var matchInteraction in matchInteractionsList)
                {
                    StudentResponseDTO? matchedStudent = StudentService.FindSTO(matchInteraction.PartnerStudentId);
                    if (matchedStudent != null)
                    {
                        matchInteractionsResponse.AllStudentMatched.Add(SerializeToStudentPartner(matchedStudent));
                    }

                }

                return true;
            }
            catch (Exception ex)
            {
                Console.WriteLine($"Error in FindAllPartnerMatchedByStudentId: {ex.Message}");
                return false;
            }
        }

        public static long CountAllPartnerMatchedByStudentId(long studentId)
        {
            try
            {
                if (!MatchInteractions.CountAllMatchInteractionsByStudentId(studentId, out long count))
                {
                    return 0;
                }

                return count;
            }
            catch (Exception ex)
            {
                Console.WriteLine($"Error in CountAllPartnerMatchedByStudentId: {ex.Message}");
                return 0;
            }
        }

        public static bool AddMatchInteraction(long studentId, long PartnerStudentId)
        {
            try
            {
                if (!StudentService.IsExistingStudent(studentId) || !StudentService.IsExistingStudent(PartnerStudentId))
                {
                    Console.WriteLine("Cannot add match interaction: studentId and PartnerStudentId are the same or one of them does not exist.");
                    return false;
                }


                return MatchInteractions.AddMatchInteractions(new MatchInteractionsDTO
                {
                    StudentId = studentId,
                    PartnerStudentId = PartnerStudentId,
                    DateMatched = DateTime.UtcNow
                });


            }
            catch (Exception ex)
            {
                Console.WriteLine($"Error in AddMatchInteraction: {ex.Message}");
                return false;
            }

        }

        public static bool CountAllPArtnerMatchedByStudentId(long studentId, out long count)
        {
            count = 0;
            try
            {
                if (!MatchInteractions.CountAllPArtnerMatchedByStudentId(studentId, out count))
                {
                    return false;
                }

                return true;
            }
            catch (Exception ex)
            {
                Console.WriteLine($"Error in CountAllPartnerMatchedByStudentId: {ex.Message}");
                return false;
            }
        }

        public static bool GetMatchInteractionsByStudentId(long studentId, int page, int pageSize, out MatchInteractionsResponseDTO? matchInteractionsResponse)
        {
            matchInteractionsResponse = null;

            if (page < 1 || pageSize < 1)
            {
                return false;
            }

            if (!MatchInteractions.GetMatchInteractionsByStudentId(
                    studentId, page, pageSize,
                    out List<MatchInteractionsDTO>? matchInteractionsList) ||
                matchInteractionsList == null || matchInteractionsList.Count == 0)
            {
                return false;
            }

            matchInteractionsResponse = new MatchInteractionsResponseDTO
            {
                Id = matchInteractionsList[0].Id,
                HostStudentId = matchInteractionsList[0].StudentId
            };

            foreach (var matchInteraction in matchInteractionsList)
            {
                StudentResponseDTO? matchedStudent = StudentService.FindSTO(matchInteraction.PartnerStudentId);
                if (matchedStudent != null)
                {
                    matchInteractionsResponse.AllStudentMatched.Add(SerializeToStudentPartner(matchedStudent));
                }
            }

            return true;
        }

        public static bool GetPartnerById(long studentId,long partnerId, out StudentPartnerDTO? partner)
        {
            partner = null;
            try
            {
                if (!MatchInteractions.IsExistingMatchInteractions(studentId, partnerId))
                {
                    return false;
                }
                StudentResponseDTO? matchedStudent = StudentService.FindSTO(partnerId);
                if (matchedStudent == null)
                {
                    return false;
                }
                partner = SerializeToStudentPartner(matchedStudent);
                return true;
            }
            catch (Exception ex)
            {
                Console.WriteLine($"Error in GetPartnerById: {ex.Message}");
                return false;
            }
            // return false;
        }

        public static bool GetPartnerByName(long studentId, string name, out List<StudentPartnerDTO> partners)
        {
            partners = new List<StudentPartnerDTO>();

            try
            {
                if (string.IsNullOrWhiteSpace(name))
                {
                    return false;
                }

                if (!MatchInteractions.GetAllPartnersIDByStudentId(studentId, out List<long>? partnerIds) ||
                    partnerIds == null)
                {
                    return false;
                }

                string prefix = name.Trim();
                foreach (long partnerId in partnerIds)
                {
                    StudentResponseDTO? matchedStudent = StudentService.FindSTO(partnerId);
                    if (matchedStudent == null)
                    {
                        continue;
                    }

                    string firstName = matchedStudent.FirstName?.Trim() ?? string.Empty;
                    string lastName = matchedStudent.LastName?.Trim() ?? string.Empty;
                    string fullName = $"{firstName} {lastName}".Trim();

                    bool firstMatches = firstName.StartsWith(prefix, StringComparison.OrdinalIgnoreCase);
                    bool lastMatches = lastName.StartsWith(prefix, StringComparison.OrdinalIgnoreCase);
                    bool fullNameMatches = fullName.StartsWith(prefix, StringComparison.OrdinalIgnoreCase);
                    if (!firstMatches && !lastMatches && !fullNameMatches)
                    {
                        continue;
                    }

                    partners.Add(SerializeToStudentPartner(matchedStudent));
                }

                return partners.Count > 0;
            }
            catch (Exception ex)
            {
                Console.WriteLine($"Error in GetPartnerByName: {ex.Message}");
                partners.Clear();
                return false;
            }
        }

        public static bool GetAllPartnersIDByStudentId(long studentId, out List<long> partnerIds)
        {
            if (!MatchInteractions.GetAllPartnersIDByStudentId(studentId, out List<long>? matchedPartnerIds) ||
                matchedPartnerIds == null)
            {
                partnerIds = new List<long>();
                return false;
            }

            partnerIds = matchedPartnerIds;
            return true;
        }

    }

}
