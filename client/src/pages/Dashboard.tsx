import { useLayoutEffect, useState } from 'react'
import NavBar from '../components/navBar'
import Button from '../components/Button';

function Dashboard() {
    return (
        <>
            <NavBar/>
            <div>
                <ul>
                    <li>Instant Connection</li>
                    <li>Ready to practice your target language?</li>
                    <li>Get paired with a verified native speaker instantly for a 15-minute guided conversation session.</li>
                    <div className='flex gap-4'>
                        <Button className='bg-white text-blue-600'><span>⚡</span>Find Partner Now</Button>
                        <Button className='bg-blue-600 hover:bg-blue-400 hover:text-blue-900 duration-300 transition-all text-white'>Test Audio & Video</Button>
                    </div>
                </ul>
            </div>
        </>
    );
}

export default Dashboard;