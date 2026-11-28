
import { Link } from "react-router-dom";
import Navbar from "../components/Navbar";
import Footer from "../components/Footer";
import useAuth from "../context/useAuth";

const SearchIcon = () => (
  <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round">
    <circle cx="11" cy="11" r="7" />
    <path d="m16 16 4 4" />
  </svg>
);

const CommunityIcon = () => (
  <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round">
    <circle cx="9" cy="8" r="3" />
    <path d="M3 20v-2a6 6 0 0 1 12 0v2" />
    <path d="M16 5a3 3 0 0 1 0 6" />
    <path d="M19 14a5 5 0 0 1 2 4v2" />
  </svg>
);

const ExchangeIcon = () => (
  <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round">
    <path d="M7 7h13l-3-3" />
    <path d="m20 7-3 3" />
    <path d="M17 17H4l3 3" />
    <path d="m4 17 3-3" />
  </svg>
);

const ShoppingIcon = () => (
  <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round">
    <path d="M3 8h18l-2 12H5L3 8Z" />
    <path d="M8 8a4 4 0 0 1 8 0" />
  </svg>
);

const Home = () => {
  const { user } = useAuth();

  return (
    <>
      <Navbar />

      <main className="home">
        <section className="hero">
          <div className="hero-content">
            <span className="hero-tag">
              THE MARKETPLACE BUILT FOR STUDENTS
            </span>

            <h1>
              Buy, Sell & Connect
              <br />
              Within Your <span>Campus.</span>
            </h1>

            <p>
              Discover affordable student essentials, sell things
              you no longer need, and connect with students
              across your campus.
            </p>

            <div className="hero-buttons">
              <Link to="/products" className="primary-btn">
                Explore Marketplace
                <span aria-hidden="true">↗</span>
              </Link>

              <Link
                to={user ? "/sell" : "/signup"}
                className="secondary-btn"
              >
                Start Selling
              </Link>
            </div>

            <div className="hero-caption">
              A smarter way to exchange within your campus community.
            </div>
          </div>

          <div className="hero-visual">
            <div className="visual-card">
              <div className="visual-card-top">
                <div className="visual-icon">
                  <ShoppingIcon />
                </div>
                <span>STUDENT EXCHANGE</span>
              </div>

              <h3>Campus Marketplace</h3>

              <p>
                Everything you need, shared by the people around you.
              </p>

              <div className="visual-divider" />

              <div className="visual-items">
                <div>
                  <span>01</span>
                  <strong>Books & Study Material</strong>
                  <span>↗</span>
                </div>

                <div>
                  <span>02</span>
                  <strong>Electronics & Gadgets</strong>
                  <span>↗</span>
                </div>

                <div>
                  <span>03</span>
                  <strong>Cycles & Accessories</strong>
                  <span>↗</span>
                </div>

                <div>
                  <span>04</span>
                  <strong>Everyday Essentials</strong>
                  <span>↗</span>
                </div>
              </div>

              <div className="visual-card-footer">
                <span>BUILT FOR CAMPUS LIFE</span>
                <span>INDIA</span>
              </div>
            </div>
          </div>
        </section>

        <section className="features">
          <div className="section-heading">
            <span>WHY CAMPUSMARKET?</span>
            <h2>Made for your campus life.</h2>
            <p>
              A simpler, more convenient way to buy and sell
              within your college community.
            </p>
          </div>

          <div className="feature-grid">
            <div className="feature-card">
              <div className="feature-icon">
                <SearchIcon />
              </div>

              <h3>Easy Discovery</h3>

              <p>
                Find useful products listed by fellow students
                without searching beyond your campus.
              </p>
            </div>

            <div className="feature-card">
              <div className="feature-icon">
                <CommunityIcon />
              </div>

              <h3>Student Community</h3>

              <p>
                Connect with buyers and sellers from your
                college in one convenient place.
              </p>
            </div>

            <div className="feature-card">
              <div className="feature-icon">
                <ExchangeIcon />
              </div>

              <h3>Affordable Exchanges</h3>

              <p>
                Give unused belongings a second life while
                helping another student save money.
              </p>
            </div>
          </div>
        </section>

        <section className="cta-section">
          <span className="cta-label">YOUR CAMPUS. YOUR MARKETPLACE.</span>

          <h2>
            Something you need.
            <br />
            Someone has it.
          </h2>

          <p>
            Join your student community and make campus exchanges
            simpler than ever.
          </p>

          <Link to={user ? "/products" : "/signup"} className="primary-btn">
            {user ? "Explore Marketplace" : "Create Your Account"}
            <span aria-hidden="true">↗</span>
          </Link>
        </section>
      </main>

      <Footer />
    </>
  );
};

export default Home;
