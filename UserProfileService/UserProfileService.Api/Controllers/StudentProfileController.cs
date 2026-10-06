﻿using Microsoft.AspNetCore.Http;
using Microsoft.AspNetCore.Mvc;
using BusinessLogicLayer;
using DataAccesLayer;
using Microsoft.AspNetCore.Authorization;


namespace StudentProfileService.Api.Controllers;

[Authorize]
[Route("api/[controller]")]
[ApiController]
public class StudentController : ControllerBase
{
    private readonly IAuthorizationService authorizationService;

    public StudentController(IAuthorizationService authorizationService)
    {
        this.authorizationService = authorizationService;
    }

    // [Authorize(Roles = "Student")]
    // // [AllowAnonymous]
    // [HttpGet("GetAllStudents")]
    // [ProducesResponseType(StatusCodes.Status200OK)]
    // [ProducesResponseType(StatusCodes.Status404NotFound)]
    // [ProducesResponseType(StatusCodes.Status401Unauthorized)]
    // [ProducesResponseType(StatusCodes.Status403Forbidden)]
    // public IActionResult GetStudents()
    // {
    //     List<StudentResponseDTO>? students = StudentService.GetStudents();

    //     if (students?.Count > 0)
    //     {
    //         return Ok(students);
    //     }

    //     return NotFound("No students found.");
    // }

    [Authorize(Roles = "Student")]
    [HttpGet("GetStudentById")]
    [ProducesResponseType(StatusCodes.Status200OK)]
    [ProducesResponseType(StatusCodes.Status400BadRequest)]
    [ProducesResponseType(StatusCodes.Status404NotFound)]
    public async Task<ActionResult> GetStudentById(long id)
    {
        if (id <= 0)
        {
            return BadRequest("Invalid student ID.");
        }

        var authResult = await authorizationService.AuthorizeAsync(User, id, "StudentOwnerOrAdmin");
        if (!authResult.Succeeded)
        {
            return Forbid();
        }

        StudentResponseDTO? student = StudentService.FindSTO(id);

        if (student == null)
        {
            return NotFound($"Student with ID {id}  not found.");
        }

        return Ok(student);
    }

    private void UpdateDataInClass(StudentService existingStudent, StudentResponseDTO student)
    {

        if (existingStudent == null || student == null)
        {
            throw new ArgumentNullException(nameof(existingStudent), "Existing student cannot be null.");
        }

        existingStudent.JoinDate = student.JoinDate;
        existingStudent.interst = student.Interest;
        existingStudent.PathToProfileImage = student.PathToProfileImage;
        existingStudent.PreferredTopicsToDiscuss = student.PreferredTopicsToDiscuss;
        if (existingStudent.Persone == null)
        {
            throw new InvalidOperationException("Student person data is missing.");
        }
        existingStudent.Persone.FirstName = student.FirstName ?? existingStudent.Persone.FirstName;
        existingStudent.Persone.LastName = student.LastName ?? existingStudent.Persone.LastName;
        existingStudent.Persone.PhoneNumber = student.PhoneNumber ?? existingStudent.Persone.PhoneNumber;
        existingStudent.Persone.Email = student.Email ?? existingStudent.Persone.Email;
        if (existingStudent.Persone.Native_Language != null)
        {
            existingStudent.Persone.Native_Language.Name = student.NativeLanguage ?? existingStudent.Persone.Native_Language.Name;
        }
        if (student.DateOfBirth.HasValue)
        {
            existingStudent.Persone.DateOfBirth = student.DateOfBirth.Value;
        }

        if (existingStudent.Persone.Nationality != null)
        {
            existingStudent.Persone.Nationality.Name = student.Nationality ?? existingStudent.Persone.Nationality.Name;
        }

        if (!LevelLanguage.GetLevelLanguageByName(
                student.LevelTargetLanguage,
                out LevelLanguageDTO? level))
        {
            throw new InvalidOperationException(
                $"Level language {student.LevelTargetLanguage} does not exist.");
        }

        if (!Language.GetLanguageByName(
                student.TargetLanguage,
                out LanguageDTO? targetLanguage))
        {
            throw new InvalidOperationException(
                $"Target language {student.TargetLanguage} does not exist.");
        }

        existingStudent.InfoTargetLanguage = new InfoTargetLanguageDTO(
            existingStudent.InfoTargetLanguage?.Id ?? 0,
            level,
            targetLanguage);

    }

    [Authorize(Roles = "Student")]
    [HttpPut("UpdateStudent")]
    [ProducesResponseType(StatusCodes.Status200OK)]
    [ProducesResponseType(StatusCodes.Status400BadRequest)]
    [ProducesResponseType(StatusCodes.Status404NotFound)]
    [ProducesResponseType(StatusCodes.Status500InternalServerError)]
    public async Task<ActionResult> UpdateStudent(long id, [FromBody] StudentResponseDTO student)
    {
        var authResult = await authorizationService.AuthorizeAsync(User, id, "StudentOwnerOrAdmin");
        if (!authResult.Succeeded)
        {
            return Forbid();
        }


        StudentService? existingStudent = StudentService.Find(id);
        if (existingStudent == null)
        {
            // Console.WriteLine($"Student with ID {id} not found.");
            return NotFound($"Student with ID {id} not found.");
        }

        existingStudent.JoinDate = student.JoinDate;

        if (existingStudent.Persone == null)
        {
            return StatusCode(StatusCodes.Status500InternalServerError, "Student person data is missing.");
        }
        try
        {
            UpdateDataInClass(existingStudent, student);
            if (existingStudent.Save())
            {
                return Ok(StudentService.FindSTO(id));
                // return Ok("this is a test");
            }
        }
        catch (Exception ex)
        {

            string logDirectory = Path.Combine(AppContext.BaseDirectory, "Logs");
            Directory.CreateDirectory(logDirectory);

            string logFile = Path.Combine(logDirectory, "errors.txt");

            System.IO.File.AppendAllText(
                 logFile,
                 $"[{DateTime.Now:yyyy-MM-dd HH:mm:ss}] " +
                 $"DATA ERROR: {ex}\n" +
                 "----------------------------------------\n");
            return StatusCode(StatusCodes.Status500InternalServerError, $"Error updating student data: {ex.Message}");
        }

        return StatusCode(StatusCodes.Status500InternalServerError, "Failed to update the student.");


    }



    [HttpPatch("ChangePassword")]
    [ProducesResponseType(StatusCodes.Status200OK)]
    [ProducesResponseType(StatusCodes.Status400BadRequest)]
    [ProducesResponseType(StatusCodes.Status404NotFound)]
    public async Task<ActionResult> ChangePassWord([FromBody] StudentChangePssWordDTO studentChangePssWordDTO)
    {
        if (studentChangePssWordDTO == null)
        {
            return BadRequest("Student password change data is required.");
        }

        if (string.IsNullOrWhiteSpace(studentChangePssWordDTO.OldPassword) ||  string.IsNullOrWhiteSpace(studentChangePssWordDTO.NewPassword))
        {
            return BadRequest("Current and new passwords are required.");
        }

        var authResult = await authorizationService.AuthorizeAsync(User, studentChangePssWordDTO.StudentId, "StudentOwnerOrAdmin");

        if (!authResult.Succeeded)
        {
            return Forbid();
        }

        if (StudentService.ChangePassword(studentChangePssWordDTO.StudentId, studentChangePssWordDTO.OldPassword, studentChangePssWordDTO.NewPassword))
        {
            return Ok("Password changed successfully.");
        }

        return NotFound("Not implemented yet.");

    }

    [Authorize(Roles = "Student")]
    [HttpDelete("DeleteStudentById")]
    [ProducesResponseType(StatusCodes.Status200OK)]
    [ProducesResponseType(StatusCodes.Status400BadRequest)]
    [ProducesResponseType(StatusCodes.Status404NotFound)]
    [ProducesResponseType(StatusCodes.Status500InternalServerError)]
    public async Task<ActionResult> DeleteStudent(long id)
    {
            if (id <= 0)
            {
                return BadRequest("Invalid student ID.");
            }

            if (StudentService.IsExistingStudent(id) == false)
            {
                return NotFound($"Student with ID {id} not found.");
            }

            try
            {

                var authResult = await authorizationService.AuthorizeAsync(User, id, "StudentOwnerOrAdmin");
                if (!authResult.Succeeded)
                {
                    return Forbid();
                }

                if (StudentService.Delete(id))
                {
                    return Ok($"Student with ID {id} has been deleted successfully.");
                }
                else
                {
                    return StatusCode(StatusCodes.Status404NotFound, "Failed to delete the student.");
                }
            }
            catch (Exception ex)
            {
                return StatusCode(StatusCodes.Status500InternalServerError, $"Error deleting student: {ex.Message}");
            }
    }

    private void AssignDataToStudentService(StudentService? existingStudent, StudentResponseDTO student)
    {
        if (existingStudent == null || student == null)
        {
            throw new ArgumentNullException(nameof(existingStudent), "Existing student cannot be null.");
        }


        existingStudent.JoinDate = student.JoinDate;
        existingStudent.interst = student.Interest;
        existingStudent.PathToProfileImage = student.PathToProfileImage;
        existingStudent.PreferredTopicsToDiscuss = student.PreferredTopicsToDiscuss;
        if (existingStudent.Persone == null)
        {
            throw new InvalidOperationException("Student person data is missing.");
        }
        existingStudent.Persone.FirstName = student.FirstName ?? existingStudent.Persone.FirstName;
        existingStudent.Persone.LastName = student.LastName ?? existingStudent.Persone.LastName;
        existingStudent.Persone.PhoneNumber = student.PhoneNumber ?? existingStudent.Persone.PhoneNumber;
        existingStudent.Persone.Email = student.Email ?? existingStudent.Persone.Email;
        if (existingStudent.Persone.Native_Language != null)
        {
            existingStudent.Persone.Native_Language.Name = student.NativeLanguage ?? existingStudent.Persone.Native_Language.Name;
        }
        if (student.DateOfBirth.HasValue)
        {
            existingStudent.Persone.DateOfBirth = student.DateOfBirth.Value;
        }

        if (existingStudent.Persone.Nationality != null)
        {
            existingStudent.Persone.Nationality.Name = student.Nationality ?? existingStudent.Persone.Nationality.Name;
        }

        if (!LevelLanguage.GetLevelLanguageByName(
                student.LevelTargetLanguage,
                out LevelLanguageDTO? level))
        {
            throw new InvalidOperationException(
                $"Level language '{student.LevelTargetLanguage}' does not exist.");
        }

        if (!Language.GetLanguageByName(
                student.TargetLanguage,
                out LanguageDTO? targetLanguage))
        {
            throw new InvalidOperationException(
                $"Target language '{student.TargetLanguage}' does not exist.");
        }

        existingStudent.InfoTargetLanguage = new InfoTargetLanguageDTO(
            0,
            level,
            targetLanguage);
    }

    [AllowAnonymous]
    [HttpPost("Register")]
    [ProducesResponseType(StatusCodes.Status200OK)]
    [ProducesResponseType(StatusCodes.Status400BadRequest)]
    [ProducesResponseType(StatusCodes.Status404NotFound)]
    [ProducesResponseType(StatusCodes.Status500InternalServerError)]
    public IActionResult AddNewStudent([FromBody] StudentResponseDTO student)
    {

        if (student == null)
        {
            return BadRequest("Student data is required.");
        }

        StudentService existingStudent = new StudentService();
        try
        {
            AssignDataToStudentService(existingStudent, student);
            if (existingStudent.Save())
            {
                Console.WriteLine(
                    $"Student with ID {existingStudent.Id} has been added successfully.");
                return Ok();
            }
        }
        catch (Exception ex)
        {
            Console.Error.WriteLine(
                $"Error while saving student with ID {existingStudent.Id}: {ex}");

            return StatusCode(500, $"An error occurred while saving the student: {ex.Message}");
        }


        return StatusCode(StatusCodes.Status500InternalServerError, "Failed to add the student.");
    }

}
