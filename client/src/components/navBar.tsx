import { useState, useRef, useLayoutEffect } from 'react';
import logo from '../assets/logo.svg';

const links = [
    { id: 'Home', label: 'Home', href: '#Home' },
    { id: 'AudioCheck', label: 'Audio & Video Check', href: '#AudioCheck' },
    { id: 'MyProgress', label: 'My Progress', href: '#MyProgress' },
    { id: 'RecentPartners', label: 'Recent Partners', href: '#RecentPartners' },
];

function Navbar() {
    const [activeLink, setActiveLink] = useState('Home');
    const [pillStyle, setPillStyle] = useState({ width: 0, transform: 'translateX(0px)' });
    const linkRefs = useRef<Record<string, HTMLAnchorElement | null>>({});

    useLayoutEffect(() => {
        const measure = () => {
            const el = linkRefs.current[activeLink];
            if (el) {
                setPillStyle({
                    width: el.offsetWidth,
                    transform: `translateX(${el.offsetLeft}px)`,
                });
            }
        };
        measure();
        window.addEventListener('resize', measure);
        return () => window.removeEventListener('resize', measure);
    }, [activeLink]);

    const getLinkClass = (linkName: string) => {
        const baseClass = "relative z-10 px-3.5 py-2 rounded-lg transition-colors duration-200 text-sm font-medium inline-block text-center";
        const activeClass = "text-blue-700 font-semibold";
        const inactiveClass = "text-gray-600 hover:text-blue-600 hover:bg-blue-50";

        return `${baseClass} ${activeLink === linkName ? activeClass : inactiveClass}`;
    };

    return (
        <nav className="flex items-center justify-between px-8 py-3 bg-white shadow-md border-b border-gray-100">

            {/* Left side: Logo & Online Badge */}
            <div className="flex items-center space-x-4">
                <a 
                    href="#Home"
                    onClick={() => setActiveLink('Home')}
                    className="flex items-center space-x-2.5 group cursor-pointer"
                >
                    <img
                        src={logo}
                        alt="Synctalk Logo"
                        className="w-8 h-8 transform group-hover:scale-110 duration-200 transition-transform"
                    />
                    <span className="text-xl font-bold tracking-wider text-gray-900 group-hover:text-blue-600 transition-colors duration-200">
                        Synctalk
                    </span>
                </a>

                <div className='flex items-center space-x-2 rounded-full px-3 py-1 bg-green-50 border border-green-200 shadow-xs'>
                    <span className="w-2.5 h-2.5 bg-green-600 rounded-full inline-block animate-pulse"></span>
                    <span className='text-xs font-medium text-green-800 whitespace-nowrap'>
                        142 active peers online
                    </span>
                </div>
            </div>

            {/* Middle: Sliding Pill Navigation Bar */}
            <ul className="relative flex items-center space-x-2 px-2 py-2">
                <span
                    className="absolute top-2 left-0 h-[calc(100%-16px)] bg-blue-100 border border-blue-200/50 rounded-lg shadow-xs transition-all duration-300 ease-out"
                    style={pillStyle}
                />
                {links.map((link) => (
                    <li key={link.id}>
                        <a
                            ref={(el) => { linkRefs.current[link.id] = el; }}
                            href={link.href}
                            onClick={() => setActiveLink(link.id)}
                            className={getLinkClass(link.id)}
                        >
                            {link.label}
                        </a>
                    </li>
                ))}
            </ul>

            {/* Right side: Profile */}
            <div className="flex items-center space-x-2.5 cursor-pointer group">
                <div className='w-8 h-8 bg-blue-50 rounded-full flex items-center justify-center overflow-hidden border border-gray-200 group-hover:border-blue-500 transition-colors'>
                    <a href='#Profile' className="text-xs font-bold text-blue-700">ST</a>
                </div>
                <a href='#Profile' className='text-sm font-medium text-gray-700 group-hover:text-blue-600 transition-colors whitespace-nowrap'>
                    Profile
                </a>
            </div>
            
        </nav>
    );
}

export default Navbar;