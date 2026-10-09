export const INSERT_NEW_SESSION = `
    INSERT INTO scheduled_sessions (
      user_a, 
      user_b, 
      start_at, 
      status
    ) 
    VALUES ($1, $2, $3, $4)
    RETURNING *;
  `

export const SELECT_SESSION_BY_ID = `
    
`

export const SELECT_SESSIONS_BELONG_TO_USER_ID = `

`

export const UPDATE_SESSION_STATUS = `

`
