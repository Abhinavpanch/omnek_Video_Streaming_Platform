import { BrowserRouter as Router, Routes, Route, useLocation } from 'react-router-dom';
import { AnimatePresence, motion } from 'framer-motion';
import HomePage from './homepage';
import LoginPage from './loginpage';
import SignupPage from './signuppage';
import ProfilePage from './profilepage';
import VideoUploadPage from './videouploadpage';
import VideoViewerPage from './videoviewerpage';
import MyVideosPage from './myvideospage';

/* ─── Page Transition Wrapper ─── */
function PageTransition({ children }) {
  return (
    <motion.div
      initial={{ opacity: 0, y: 12 }}
      animate={{ opacity: 1, y: 0 }}
      exit={{ opacity: 0, y: -12 }}
      transition={{
        type: "spring",
        stiffness: 260,
        damping: 24,
        mass: 0.8,
      }}
    >
      {children}
    </motion.div>
  );
}

/* ─── Animated Routes ─── */
function AnimatedRoutes() {
  const location = useLocation();

  return (
    <AnimatePresence mode="wait">
      <motion.div
        key={location.pathname}
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        exit={{ opacity: 0 }}
        transition={{ duration: 0.15 }}
      >
        <Routes location={location}>
          <Route path="/" element={<PageTransition><HomePage /></PageTransition>} />
          <Route path="/u/login" element={<PageTransition><LoginPage /></PageTransition>} />
          <Route path="/u/signup" element={<PageTransition><SignupPage /></PageTransition>} />
          <Route path="/u/profile" element={<PageTransition><ProfilePage /></PageTransition>} />
          <Route path="/video/upload" element={<PageTransition><VideoUploadPage /></PageTransition>} />
          <Route path="/video/:id" element={<PageTransition><VideoViewerPage /></PageTransition>} />
          <Route path="/u/videos" element={<PageTransition><MyVideosPage /></PageTransition>} />
        </Routes>
      </motion.div>
    </AnimatePresence>
  );
}

function Omnek() {
  return (
    <Router>
      <AnimatedRoutes />
    </Router>
  );
}

export default Omnek;