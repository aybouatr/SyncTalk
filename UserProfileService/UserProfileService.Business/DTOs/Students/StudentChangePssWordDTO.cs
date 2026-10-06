using System;
using DataAccesLayer;

namespace BusinessLogicLayer
{

    public class StudentChangePssWordDTO
    {

        public long StudentId { get; set; }
        public string? OldPassword { get; set; }
         public string? NewPassword { get; set; }

        public string? ConfirmNewPassword { get; set; }

       public StudentChangePssWordDTO(
            long studentId,
            string? oldPassword,
            string? newPassword,
            string? confirmNewPassword)
        {
            StudentId = studentId;
            OldPassword = oldPassword;
            NewPassword = newPassword;
            ConfirmNewPassword = confirmNewPassword;
        }
    }

}