import { useEffect } from 'react';
import { motion } from 'framer-motion';
import { Sprout } from 'lucide-react';

export function SplashScreen({ onComplete }) {
  useEffect(() => { const timeout = setTimeout(onComplete, 1050); return () => clearTimeout(timeout); }, [onComplete]);
  return <motion.div className="splash-screen" initial={{ opacity: 1 }} exit={{ opacity: 0, transition: { duration: 0.45 } }} aria-label="Bienvenido a Pomodoro Love"><motion.div initial={{ y: 15, opacity: 0 }} animate={{ y: 0, opacity: 1 }}><Sprout size={56} strokeWidth={1} /><span className="wordmark">pomodoro love</span><span className="eyebrow">PREPARANDO TU PEQUEÑO REFUGIO</span></motion.div></motion.div>;
}
