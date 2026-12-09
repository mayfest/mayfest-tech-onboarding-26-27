import type { ReactNode } from 'react';
import './style.css';
export const metadata = { title:'Mayfest Field Guide' };
export default function Layout({children}:{children:ReactNode}) {
  return <html lang="en"><body><header>Mayfest Tech / Field Guide</header><main>{children}</main></body></html>;
}
