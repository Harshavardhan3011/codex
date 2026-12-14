import type { Metadata } from 'next';
import './globals.css';
export const metadata: Metadata = {title:'CodeXa Internship | Learn. Build. Deploy. Grow.',description:'Explore five remote internship domains at CodeXa Agency.',icons:{icon:'/brand/codexa-logo.webp'}};
export default function RootLayout({children}:{children:React.ReactNode}) {return <html lang="en"><body>{children}</body></html>}
