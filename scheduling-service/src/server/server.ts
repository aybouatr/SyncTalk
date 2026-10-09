import express from 'express'
import { readUser } from '../utils/userDataReader';
import appointmentRouter from './SessionRouters'

const app = express();

app.use(readUser);
app.use(express.json());
app.use('/api/appointments', appointmentRouter)

const PORT = process.env.APPOINTMENTS_PORT || 8080;
app.listen(PORT, () => {
    console.log(`server running on port ${PORT}`);
})