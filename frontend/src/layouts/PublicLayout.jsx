import { Outlet } from 'react-router-dom';
import { FloatingNav } from '../components/navigation/FloatingNav';
import { Footer } from '../components/layout/Footer';
import { IntroExperience } from '../components/intro/IntroExperience';

export function PublicLayout() {
  return (
    <>
      <a href="#main-content" className="skip-link">
        Skip to main content
      </a>
      <IntroExperience />
      <FloatingNav />
      <main id="main-content" tabIndex={-1}>
        <Outlet />
      </main>
      <Footer />
    </>
  );
}
