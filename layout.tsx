import './globals.css';import type {Metadata} from 'next';
export const metadata:Metadata={title:'BannerScore | As-Salam SS3',description:'Advanced Web Design banner assessment',manifest:'/manifest.json',icons:{icon:'/icon.svg',apple:'/icon.svg'},appleWebApp:{capable:true,title:'BannerScore'}};
export default function RootLayout({children}:{children:React.ReactNode}){return <html lang="en"><body>{children}</body></html>}
