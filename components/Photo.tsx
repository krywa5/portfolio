"use client";

import { FunctionComponent } from "react";
import { motion, useReducedMotion } from "framer-motion";
import Image from "next/image";
import { useTranslations } from "next-intl";

const Photo: FunctionComponent = () => {
  const tAll = useTranslations();
  const prefersReducedMotion = useReducedMotion();

  return (
    <div className="w-full h-full relative">
      {/* image */}
      <div className="absolute inset-0 flex items-center justify-center">
        <motion.div
          initial={prefersReducedMotion ? false : { opacity: 0, scale: 0.96 }}
          animate={{
            opacity: 1,
            scale: 1,
            transition: {
              delay: prefersReducedMotion ? 0 : 0.15,
              duration: 0.35,
              ease: "easeOut",
            },
          }}
          className="relative w-[298px] h-[298px] xl:w-[440px] xl:h-[440px] mix-blend-lighten"
          style={{
            maskImage:
              "linear-gradient(to bottom, black 68%, transparent 100%)",
            WebkitMaskImage:
              "linear-gradient(to bottom, black 68%, transparent 100%)",
          }}
        >
          <Image
            src="/assets/photo.png"
            priority
            quality={85}
            fill
            sizes="(min-width: 1200px) 440px, 298px"
            alt={tAll("General.photo-of-me")}
            className="object-contain saturate-50"
          />
        </motion.div>
      </div>

      {/* circle */}
      <motion.div
        initial={prefersReducedMotion ? false : { opacity: 0 }}
        animate={{
          opacity: 1,
          transition: { duration: 0.35, ease: "easeOut" },
        }}
      >
        <motion.svg
          className="w-[300px] xl:w-[506px] h-[300px] xl:h-[506px]"
          fill="transparent"
          viewBox="0 0 506 506"
          xmlns="http://www.w3.org/2000/svg"
          aria-hidden="true"
        >
          <motion.circle
            cx="253"
            cy="253"
            r="250"
            stroke="#00ff99"
            strokeWidth="4"
            strokeLinecap="round"
            strokeLinejoin="round"
            initial={{ strokeDasharray: "24 10 0 0" }}
            animate={
              prefersReducedMotion
                ? undefined
                : {
                    strokeDasharray: [
                      "15 120 25 25",
                      "16 25 92 72",
                      "4 250 22 22",
                    ],
                    rotate: [120, 360],
                  }
            }
            transition={{
              duration: 20,
              repeat: Infinity,
              repeatType: "reverse",
            }}
          />
        </motion.svg>
      </motion.div>
    </div>
  );
};

export default Photo;
