import { Link } from 'react-router-dom';
import './Footer.css';

export function Footer() {
  const year = new Date().getFullYear();

  return (
    <footer className="site-footer">
      <div className="container footer-inner">
        <p className="mono-label">© {year} Suraj.dev — Built with MERN</p>
        <ul className="footer-links">
          <li>
            <Link to="/projects" className="footer-link">
              Projects
            </Link>
          </li>
          <li>
            <Link to="/blog" className="footer-link">
              Blog
            </Link>
          </li>
          <li>
            <Link to="/about" className="footer-link">
              About
            </Link>
          </li>
          <li>
            <Link to="/contact" className="footer-link">
              Contact
            </Link>
          </li>
        </ul>
      </div>
    </footer>
  );
}
