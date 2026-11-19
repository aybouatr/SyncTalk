﻿using Microsoft.AspNetCore.Http;
using Microsoft.AspNetCore.Mvc;
using BusinessLogicLayer;
using DataAccesLayer;
using Microsoft.AspNetCore.Authorization;
using System.Security.Claims;


namespace StudentProfileService.Api.Controllers;

// [Authorize]
[Route("api/[controller]")]
[ApiController]
public class StudentController : ControllerBase
{

    // [Authorize(Roles = "Student")]
    [HttpGet("GetStudentById")]
    [ProducesResponseType(StatusCodes.Status200OK)]
    [ProducesResponseType(StatusCodes.Status400BadRequest)]
    [ProducesResponseType(StatusCodes.Status404NotFound)]
    public IActionResult GetStudentById(long id)
    {
        if (id <= 0)
        {
            return BadRequest("Invalid student ID.");
        }

        if (!StudentAccess.CanAccess(User, id))
        {
            return StatusCode(StatusCodes.Status403Forbidden);
        }

        StudentResponseDTO? student = StudentService.FindSTO(id);

        if (student == null)
        {
            return NotFound($"Student with ID {id}  not found.");
        }

        return Ok(student);
    }


    // [Authorize(Roles = "Student")]
    [HttpGet("me")]
    [ProducesResponseType(StatusCodes.Status200OK)]
    [ProducesResponseType(StatusCodes.Status500InternalServerError)]
    public IActionResult GetCurrentStudent()
    {
       var userEmail = User.FindFirst(ClaimTypes.Email)?.Value;
       if (userEmail == null)
       {
            return StatusCode(StatusCodes.Status500InternalServerError, "Email claim is missing."); 
       }
       StudentResponseDTO? student = StudentService.FindSTO(userEmail);
       if (student == null)
         {
                return NotFound($"Student with email {userEmail} not found.");    
         }

        return Ok(student);
    }


    private void UpdateDataInClass(StudentService existingStudent, StudentUpdateDTO student)
    {

        if (existingStudent == null || student == null)
        {
            throw new ArgumentNullException(nameof(existingStudent), "Existing student cannot be null.");
        }

        if (student.JoinDate.HasValue)
        {
            existingStudent.JoinDate = student.JoinDate.Value;
        }
        if (student.Interest.HasValue)
        {
            existingStudent.interst = student.Interest.Value;
        }
        if (student.PathToProfileImage is not null)
        {
            existingStudent.PathToProfileImage = student.PathToProfileImage;
        }
        if (student.PreferredTopicsToDiscuss is not null)
        {
            existingStudent.PreferredTopicsToDiscuss = student.PreferredTopicsToDiscuss;
        }
        if (existingStudent.Persone == null)
        {
            throw new InvalidOperationException("Student person data is missing.");
        }
        existingStudent.Persone.FirstName = student.FirstName ?? existingStudent.Persone.FirstName;
        existingStudent.Persone.LastName = student.LastName ?? existingStudent.Persone.LastName;
        existingStudent.Persone.PhoneNumber = student.PhoneNumber ?? existingStudent.Persone.PhoneNumber;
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

        if (!string.IsNullOrWhiteSpace(student.LevelTargetLanguage) ||
            !string.IsNullOrWhiteSpace(student.TargetLanguage))
        {
            string levelName = student.LevelTargetLanguage
                ?? existingStudent.InfoTargetLanguage?.Level?.LevelName
                ?? throw new InvalidOperationException("Level target language is required.");
            string targetLanguageName = student.TargetLanguage
                ?? existingStudent.InfoTargetLanguage?.Language?.Name
                ?? throw new InvalidOperationException("Target language is required.");

            if (!LevelLanguage.GetLevelLanguageByName(levelName, out LevelLanguageDTO? level))
            {
                throw new InvalidOperationException($"Level language {levelName} does not exist.");
            }

            if (!Language.GetLanguageByName(targetLanguageName, out LanguageDTO? targetLanguage))
            {
                throw new InvalidOperationException($"Target language {targetLanguageName} does not exist.");
            }

            existingStudent.InfoTargetLanguage = new InfoTargetLanguageDTO(
                existingStudent.InfoTargetLanguage?.Id
                    ?? throw new InvalidOperationException("Student target language data is missing."),
                level,
                targetLanguage);
        }

    }

    // [Authorize(Roles = "Student")]
    [HttpPut("UpdateStudent")]
    [ProducesResponseType(StatusCodes.Status200OK)]
    [ProducesResponseType(StatusCodes.Status400BadRequest)]
    [ProducesResponseType(StatusCodes.Status404NotFound)]
    [ProducesResponseType(StatusCodes.Status500InternalServerError)]
    public IActionResult UpdateStudent(long id, [FromBody] StudentUpdateDTO student)
    {
        if (id <= 0 || student == null)
        {
            return BadRequest("Invalid student update request.");
        }

        if (!StudentAccess.CanAccess(User, id))
        {
             return StatusCode(StatusCodes.Status403Forbidden);
        }

        StudentService? existingStudent = StudentService.Find(id);
        if (existingStudent == null)
        {
            return NotFound($"Student with ID {id} not found.");
        }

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

    // [Authorize(Roles = "Student")]
    [HttpDelete("DeleteStudentById")]
    [ProducesResponseType(StatusCodes.Status200OK)]
    [ProducesResponseType(StatusCodes.Status400BadRequest)]
    [ProducesResponseType(StatusCodes.Status404NotFound)]
    [ProducesResponseType(StatusCodes.Status500InternalServerError)]
    public IActionResult DeleteStudent(long id)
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

            if (!StudentAccess.CanAccess(User, id))
            {
                return StatusCode(StatusCodes.Status403Forbidden);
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



}
