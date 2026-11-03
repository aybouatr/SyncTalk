using System;
using System.Collections.Generic;
using DataAccesLayer;

namespace BusinessLogicLayer
{
    
    public class StudentService
    {
        public long? Id { get; set; }
        public DateTime JoinDate { get; set; }

        public PersonDTO? Persone { get; set; }
        public long interst { get; set; }

        public long? AuthStudentId { get; set; }

        public string PathToProfileImage { get; set; } = string.Empty;
        public string? PreferredTopicsToDiscuss { get; set; }

        public InfoTargetLanguageDTO? InfoTargetLanguage { get; set; }
               private StudentService(StudentDTO student)
        {
            Id = student.Id;
            AuthStudentId = student.AuthStudentId;
            JoinDate = student.JoinDate;
            Persone = student.Person;
            interst = student.Interest;
            PathToProfileImage = student.PathToProfileImage;
            PreferredTopicsToDiscuss = student.PreferredTopicsToDiscuss;
            InfoTargetLanguage = student.infoTargetLanguage;
        }

        private static StudentResponseDTO ConvertToStudentResponseDTO(StudentDTO student)
        {
            return new StudentResponseDTO(student);
        }

        public static bool IsExistingStudent(string? firstName, string? email)
        {
            return Student.IsExistingStudent(firstName, email);
        }


        public static bool IsExistingStudent(long id)
        {
            return Student.IsExistingStudent(id);
        }

        private static List<StudentResponseDTO> ConvertStudentDTOToStudentResponseDTOList(List<StudentDTO> students)
        {
            List<StudentResponseDTO> studentResponseList = new List<StudentResponseDTO>();

            foreach (var student in students)
            {
                StudentResponseDTO studentResponse = ConvertToStudentResponseDTO(student);
                studentResponseList.Add(studentResponse);
            }

            return studentResponseList;
        }

        public static List<StudentResponseDTO>? GetStudents()
        {
            if (Student.GetAllStudents(
                out List<StudentDTO> students))
            {
                return ConvertStudentDTOToStudentResponseDTOList(students);
            }
            return null;
        }

        public static StudentService? Find(long id)
        {
            if (Student.GetStudentById(
                id,
                out StudentDTO? student) && student is not null)
            {
                return new StudentService(student);

            }
            else
            {
                return null;
            }

        }

        public static StudentResponseDTO? FindSTO(long id)
        {
            if (Student.GetStudentById(
                id,
                out StudentDTO? student) && student is not null)
            {
                StudentResponseDTO response = ConvertToStudentResponseDTO(student);
                response.numberofcallsIntiracte =
                    ServiceMatch_Interactions.CountAllPartnerMatchedByStudentId(id);
                response.Numberofhours =
                    response.numberofcallsIntiracte * 7m / 60m;
                return response;
            }
            return null;
        }


        public static StudentResponseDTO? FindSTO(string email)
        {
            if (Student.GetStudentByEmail(
                email,
                out StudentDTO? student) && student is not null)
            {
                StudentResponseDTO response = ConvertToStudentResponseDTO(student);
                response.numberofcallsIntiracte =
                    ServiceMatch_Interactions.CountAllPartnerMatchedByStudentId(student.Id);
                response.Numberofhours =
                    response.numberofcallsIntiracte * 7m / 60m;
                return response;
            }
            return null;
        }



        private bool _UpdateStudent()
        {
            if (Student.UpdateStudent(new StudentDTO(
                    this.Id ?? 0L,
                    this.JoinDate,
                    this.Persone,
                    this.interst,
                    this.PathToProfileImage,
                    this.InfoTargetLanguage,
                    this.PreferredTopicsToDiscuss)))
            {
                return true;
            }

            return false;
        }

        public static bool Delete(long id)
        {
            if (!Student.IsExistingStudent(id))
            {
                return false;
            }
            return Student.DeleteStudentById(id);
        }

        public bool Save() => _UpdateStudent();
    }
}
