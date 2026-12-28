"use client";

import React, { useRef } from "react";
import {
  useScroll,
  useTransform,
  useReducedMotion,
  motion,
  type MotionValue,
} from "framer-motion";
import {
  MOBILE_BREAKPOINT_PX,
  getContainerScrollRange,
} from "../../utils/containerScrollLogic";

export interface ContainerScrollProps {
  titleComponent: string | React.ReactNode;
  children: React.ReactNode;
  id?: string;
  className?: string;
}

export const ContainerScroll = ({
  titleComponent,
  children,
  id,
  className = "",
}: ContainerScrollProps) => {
  const containerRef = useRef<HTMLDivElement>(null);
  const prefersReducedMotion = Boolean(useReducedMotion());

  const { scrollYProgress } = useScroll({
    target: containerRef,
    offset: ["start 80%", "center 42%"],
  });

  const [isMobile, setIsMobile] = React.useState(false);

  React.useEffect(() => {
    const checkMobile = () => {
      setIsMobile(window.innerWidth <= MOBILE_BREAKPOINT_PX);
    };
    checkMobile();
    window.addEventListener("resize", checkMobile);
    return () => {
      window.removeEventListener("resize", checkMobile);
    };
  }, []);

  const range = getContainerScrollRange(isMobile, prefersReducedMotion);

  const rotate = useTransform(
    scrollYProgress,
    [0, 1],
    [range.rotateStart, range.rotateEnd]
  );
  const scale = useTransform(
    scrollYProgress,
    [0, 1],
    [range.scaleStart, range.scaleEnd]
  );
  const headerTranslate = useTransform(
    scrollYProgress,
    [0, 1],
    [range.headerTranslateStart, range.headerTranslateEnd]
  );
  const cardTranslate = useTransform(
    scrollYProgress,
    [0, 1],
    [range.cardTranslateStart, range.cardTranslateEnd]
  );

  return (
    <section
      ref={containerRef}
      id={id}
      data-testid="container-scroll-section"
      className={`relative flex w-full items-center justify-center overflow-x-clip px-4 pb-20 pt-14 sm:px-6 md:px-10 md:pb-28 md:pt-20 ${className}`}
    >
      <div
        className="relative mx-auto w-full max-w-[1260px] py-6 md:py-16"
        style={{
          perspective: prefersReducedMotion ? undefined : "1000px",
        }}
      >
        <Header translate={headerTranslate} titleComponent={titleComponent} />
        <Card
          rotate={rotate}
          translate={cardTranslate}
          scale={scale}
          prefersReducedMotion={prefersReducedMotion}
        >
          {children}
        </Card>
      </div>
    </section>
  );
};

export const Header = ({
  translate,
  titleComponent,
}: {
  translate: MotionValue<number>;
  titleComponent: string | React.ReactNode;
}) => {
  return (
    <motion.div
      data-testid="container-scroll-header"
      style={{
        translateY: translate,
      }}
      className="relative z-0 mx-auto max-w-4xl text-center will-change-transform"
    >
      {titleComponent}
    </motion.div>
  );
};

export const Card = ({
  rotate,
  scale,
  translate,
  prefersReducedMotion,
  children,
}: {
  rotate: MotionValue<number>;
  scale: MotionValue<number>;
  translate: MotionValue<number>;
  prefersReducedMotion?: boolean;
  children: React.ReactNode;
}) => {
  return (
    <motion.div
      data-testid="container-scroll-card"
      style={
        prefersReducedMotion
          ? undefined
          : {
              rotateX: rotate,
              scale,
              translateY: translate,
              transformOrigin: "50% 50%",
              boxShadow:
                "0 0 #0000004d, 0 9px 20px #0000004a, 0 37px 37px #00000042, 0 84px 50px #00000026, 0 149px 60px #0000000a, 0 233px 65px #00000003",
            }
      }
      className="relative z-10 mx-auto -mt-8 w-full rounded-[26px] border-4 border-[#9d95aa] bg-[#e4dfec] p-2 will-change-transform sm:-mt-10 sm:rounded-[30px] sm:p-3 md:-mt-12 md:p-5 dark:border-[#6C6C6C] dark:bg-[#222222]"
    >
      <div className="h-full min-h-[22rem] w-full overflow-hidden rounded-[18px] bg-[#f8f6fb] sm:min-h-[26rem] sm:rounded-[22px] md:min-h-[32rem] dark:bg-[#0a080f]">
        {children}
      </div>
    </motion.div>
  );
};
