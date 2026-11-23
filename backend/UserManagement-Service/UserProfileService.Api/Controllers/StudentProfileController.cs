﻿using Microsoft.AspNetCore.Http;
using Microsoft.AspNetCore.Mvc;
using BusinessLogicLayer;
using DataAccesLayer;
using Microsoft.AspNetCore.Authorization;
using System.Security.Claims;



namespace StudentProfileService.Api.Controllers;

[Route("api/[controller]")]
[ApiController]
public class StudentController : ControllerBase
{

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
            if (existingStudent.Save(student))
            {
                return Ok(StudentService.FindSTO(id));
                // return Ok("this is a test");
            }
        }
        catch (ArgumentException ex)
        {
            return BadRequest(ex.Message);
        }
        catch (Exception ex)
        {
            return StatusCode(StatusCodes.Status500InternalServerError, $"Error updating student data: {ex.Message}");
        }

        return StatusCode(StatusCodes.Status500InternalServerError, "Failed to update the student.");


    }

    



}
