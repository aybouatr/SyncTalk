# What we learned

- **FastAPI:** a Python web framework that routes requests, validates input and prepares responses.
- **Uvicorn:** the server that receives HTTP requests and runs the FastAPI application.
- **Library vs framework:** you call a library; a framework also calls your code at the appropriate time.
- **Endpoint:** an HTTP method + path, such as `POST /queue/join`.
- **Handler:** the function called when a request matches an endpoint.
- **Decorator:** Python's `@` syntax applies something to the function directly below it. `@app.get("/health")` registers that function as a route; its name can differ from the path.
- **Pydantic model:** defines and validates request data, e.g. `student_id: int`.
- **HTTPException:** returns an HTTP error: `409` for duplicate joins, `404` for missing users. Invalid request data normally gets `422`; successful handlers default to `200`.
- **Dictionary:** stores key/value pairs. Our queue maps student IDs to UTC join timestamps.
- **Set:** stores unique values, but does not track arrival order; our first queue used one.
- **List comprehension:** `[... for ... in ...]` builds a list from existing data.
- **Lambda:** a small anonymous function; `lambda item: item[1]` selects the timestamp for sorting.
- **JSON serialization:** FastAPI prepares Python data as JSON, including converting timestamps to strings.

## Request flow

`Client → Uvicorn → FastAPI validation/routing → handler → JSON response`

## What we built

- `GET /health`: service response.
- `GET /hello?name=Saad`: required query parameter.
- `POST /queue/join`: store a student ID and join time; reject duplicates.
- `POST /queue/leave`: remove a waiting student; reject missing IDs.
- `GET /queue`: list waiting students, oldest first.

Run: `uvicorn main:app --reload` (`main.py`, object `app`, restart on changes).
Test endpoints at `/docs`.

**Current limits:** queue is in memory, resets on restart and is not shared between worker processes. Database access, authentication, concurrency protection and matching are not implemented yet.
