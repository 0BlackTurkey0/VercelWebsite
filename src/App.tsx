import { BrowserRouter, Routes, Route } from 'react-router-dom';

import { BounceBackground, Navbar } from './components';
import { ColorModeProvider } from './contexts';
import * as Pages from './pages';

export default function App() {
  return (
    <ColorModeProvider>
      <BrowserRouter>
        <BounceBackground />
        <Navbar />
        <Routes>
          {Object.entries(Pages).map(([PageName, PageComponent]) => {
            const path = PageName.toLowerCase() === 'home' ? '/' : `/${PageName.toLowerCase()}`;
            return <Route key={PageName} path={path} element={<PageComponent />} />;
          })}
        </Routes>
      </BrowserRouter>
    </ColorModeProvider>
  );
}
