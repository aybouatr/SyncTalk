using System;
using System.Collections.Generic;
using DataAccesLayer;

namespace BusinessLogicLayer
{
    public enum enMode
    {
        AddNew = 1,
        Edit = 2
    }

    // id join_date FK_person interest password FK_info_Target_languge
    public class StudentService
    {
        public enMode _mode;

        public long? Id { get; set; }
        public DateTime JoinDate { get; set; }

        public PersonDTO? Persone { get; set; }
        public long interst { get; set; }

        public string? PassWord { get; set; }

        public string PathToProfileImage { get; set; } = string.Empty;
        public string? PreferredTopicsToDiscuss { get; set; }

        public InfoTargetLanguageDTO? InfoTargetLanguage { get; set; }
        // long person_id, string firstName, string lastName, LanguageDTO nativeLanguage, string email, DateTime dateOfBirth, NationalityDTO nationality, string phoneNumber
        public StudentService()
        {
            _mode = enMode.AddNew;
            Id = -1;
            JoinDate = DateTime.Now;
            Persone = new PersonDTO(-1, "deault", "deault", new LanguageDTO(-1, "deault"), "deault", DateTime.Now, new NationalityDTO(-1, "dfault"), "dfault");
            interst = 0;
            PassWord = string.Empty;
            PathToProfileImage = string.Empty;
            PreferredTopicsToDiscuss = null;
            InfoTargetLanguage = null;

        }

        private StudentService(StudentDTO student)
        {
            _mode = enMode.Edit;
            Id = student.Id;
            JoinDate = student.JoinDate;
            Persone = student.Person;
            interst = student.Interest;
            PassWord = student.PassWord;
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

        // IsExistingStudent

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

        public static bool ChangePassword(long studentId, string currentPassword, string newPassword)
        {
            if (string.IsNullOrWhiteSpace(currentPassword) || string.IsNullOrWhiteSpace(newPassword))
            {
                return false;
            }

            if (newPassword.Length < 8)
            {
                return false;
            }

            StudentService? student = Find(studentId);

            if (student == null)
            {
                return false;
            }

            if (BCrypt.Net.BCrypt.Verify(currentPassword, student.PassWord) == false)
            {
                return false;
            }

            return Student.ChangePassword(studentId, newPassword);
        }

        public static StudentService? Find(long id)
        {
            if (Student.GetStudentById(
                id,
                out StudentDTO? student) && student is not null)
            {
                return new StudentService(new StudentDTO(
                    student.Id,
                    student.JoinDate,
                    student.Person,
                    student.Interest,
                    student.PassWord,
                    student.PathToProfileImage,
                    student.infoTargetLanguage,
                    student.PreferredTopicsToDiscuss));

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

        private bool Validation()
        {

            return true;
        }

        private bool _AddNewStudent()
        {
            if (Student.IsExistingStudent(this.Persone?.Email))
            {
                throw new InvalidOperationException($"Student with Email {this.Persone?.Email} already exists.");
            }



            if (Student.AddNewStudent(new StudentDTO(
                     this.Id ?? 0L,
                     this.JoinDate,
                     this.Persone,
                     this.interst,
                     this.PassWord,
                     this.PathToProfileImage,
                     this.InfoTargetLanguage,
                     this.PreferredTopicsToDiscuss)) > 0)
            {
                return true;
            }

            return false;
        }

        private bool _UpdateStudent()
        {
            if (Student.UpdateStudent(new StudentDTO(
                    this.Id ?? 0L,
                    this.JoinDate,
                    this.Persone,
                    this.interst,
                    this.PassWord,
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

        public bool Save()
        {
            if (Validation() == false)
                return false;


            switch (_mode)
            {
                case enMode.AddNew:
                    return _AddNewStudent();

                case enMode.Edit:
                    return _UpdateStudent();

                default:
                    return false;
            }
        }

    }
}
