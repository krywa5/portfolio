"use client";

import { FunctionComponent, ReactNode } from "react";
import { motion, useReducedMotion } from "framer-motion";
import { usePathname } from "@/i18n/navigation";

interface PageTransitionProps {
  children: ReactNode;
}

const PageTransition: FunctionComponent<PageTransitionProps> = ({
  children,
}) => {
  const pathname = usePathname();
  const prefersReducedMotion = useReducedMotion();

  return (
    <motion.div
      key={pathname}
      initial={prefersReducedMotion ? false : { opacity: 0, y: 8 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: prefersReducedMotion ? 0 : 0.25, ease: "easeOut" }}
    >
      {children}
    </motion.div>
  );
};

export default PageTransition;
