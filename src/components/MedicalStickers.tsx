import { motion } from 'motion/react';

/**
 * Animated medical clipboard with floating capsule, beating heart, and looping EKG wave.
 */
export function MedicalClipboardDoodle({ size = 108 }: { size?: number }) {
  return (
    <motion.svg
      width={size}
      height={size}
      viewBox="0 0 120 120"
      fill="none"
      className="select-none shrink-0"
      initial={{ opacity: 0, scale: 0.94 }}
      animate={{ opacity: 1, scale: 1 }}
      transition={{ duration: 0.35, ease: [0.16, 1, 0.3, 1] }}
    >
      <circle cx="60" cy="62" r="46" fill="#FFE4EA" opacity="0.6" />

      {/* Floating medical capsule */}
      <motion.g
        animate={{ y: [0, -4, 0], rotate: [-8, -2, -8] }}
        transition={{ duration: 3.2, repeat: Infinity, ease: 'easeInOut' }}
        style={{ transformOrigin: '24px 35px' }}
      >
        <rect x="13" y="28" width="22" height="11" rx="5.5" fill="#F43F5E" />
        <path
          d="M24 28h5.5a5.5 5.5 0 0 1 0 11H24V28Z"
          fill="#FFFFFF"
          stroke="#FDA4AF"
          strokeWidth="1.3"
        />
      </motion.g>

      {/* Beating floating heart */}
      <motion.path
        d="M97 30c-2-2.2-5.6-1.8-7.2.6-1.6-2.4-5.2-2.8-7.2-.6-2.2 2.4-1.8 6.2.8 8.4l6.4 5.2 6.4-5.2c2.6-2.2 3-6 .8-8.4Z"
        fill="#FB7185"
        animate={{ scale: [1, 1.15, 1], y: [0, -2.5, 0] }}
        transition={{ duration: 2, repeat: Infinity, ease: 'easeInOut' }}
        style={{ transformOrigin: '90px 36px' }}
      />

      {/* Clipboard */}
      <rect
        x="34"
        y="24"
        width="52"
        height="68"
        rx="10"
        fill="#FFFFFF"
        stroke="#FDA4AF"
        strokeWidth="2.2"
      />
      <rect x="49" y="18" width="22" height="10" rx="5" fill="#2563EB" />
      <circle cx="60" cy="23" r="2" fill="#FFFFFF" />

      {/* Medical cross */}
      <rect x="52" y="37" width="16" height="16" rx="5" fill="#EFF6FF" />
      <path
        d="M60 40.5v9M55.5 45h9"
        stroke="#2563EB"
        strokeWidth="2.4"
        strokeLinecap="round"
      />

      {/* Looping EKG pulse */}
      <motion.path
        d="M42 66h8l2.8-5.5 4 11 3-5.5H78"
        stroke="#F43F5E"
        strokeWidth="2.3"
        strokeLinecap="round"
        strokeLinejoin="round"
        initial={{ pathLength: 0 }}
        animate={{ pathLength: 1 }}
        transition={{
          duration: 1.7,
          repeat: Infinity,
          repeatDelay: 1,
          ease: 'easeInOut',
        }}
      />

      <rect x="43" y="77" width="34" height="3.5" rx="1.75" fill="#E2E8F0" />
      <rect x="43" y="83" width="22" height="3.5" rx="1.75" fill="#F1F5F9" />
    </motion.svg>
  );
}

/**
 * Animated medical bottle + floating bubbles + pulse wave for list / sidebars.
 */
export function MedicalPotionDoodle({ size = 84 }: { size?: number }) {
  return (
    <motion.svg
      width={size}
      height={size}
      viewBox="0 0 96 96"
      fill="none"
      className="select-none shrink-0"
    >
      <circle cx="48" cy="50" r="36" fill="#E8F0FE" opacity="0.85" />

      {/* Floating heart & sparkles */}
      <motion.circle
        cx="23"
        cy="34"
        r="3"
        fill="#FBBF24"
        animate={{ y: [0, -5, 0], opacity: [0.5, 1, 0.5] }}
        transition={{ duration: 2.2, repeat: Infinity, ease: 'easeInOut' }}
      />
      <motion.path
        d="M73 25l1.6 3.6 3.6 1.6-3.6 1.6-1.6 3.6-1.6-3.6-3.6-1.6 3.6-1.6 1.6-3.6Z"
        fill="#FB7185"
        animate={{ scale: [0.85, 1.15, 0.85], rotate: [0, 15, 0] }}
        transition={{ duration: 2.6, repeat: Infinity, ease: 'easeInOut' }}
        style={{ transformOrigin: '73px 30px' }}
      />

      {/* Syringe / Medicine bottle */}
      <motion.g
        animate={{ y: [0, -3, 0] }}
        transition={{ duration: 3, repeat: Infinity, ease: 'easeInOut' }}
      >
        <rect x="40" y="21" width="16" height="7" rx="2.5" fill="#2563EB" />
        <rect
          x="33"
          y="29"
          width="30"
          height="42"
          rx="8"
          fill="#FFFFFF"
          stroke="#93C5FD"
          strokeWidth="2.2"
        />
        <rect x="37" y="42" width="22" height="23" rx="4" fill="#FFE4EA" />
        <motion.path
          d="M40 53h4l2-4.5 3 9 2-4.5h5"
          stroke="#E11D48"
          strokeWidth="2"
          strokeLinecap="round"
          strokeLinejoin="round"
          initial={{ pathLength: 0 }}
          animate={{ pathLength: 1 }}
          transition={{ duration: 1.6, repeat: Infinity, repeatDelay: 1.1 }}
        />
      </motion.g>
    </motion.svg>
  );
}

/**
 * Animated journal notebook with stethoscope, floating heart, and tilted pencil.
 */
export function JournalNotebookDoodle() {
  return (
    <motion.svg
      width="92"
      height="92"
      viewBox="0 0 96 96"
      fill="none"
      className="select-none shrink-0"
      initial={{ scale: 0.92, opacity: 0 }}
      animate={{ scale: 1, opacity: 1 }}
      transition={{ duration: 0.35, ease: [0.16, 1, 0.3, 1] }}
    >
      <circle cx="48" cy="50" r="38" fill="#FDECEF" />

      {/* Floating tiny heart */}
      <motion.path
        d="M21 28c-1.4-1.5-3.9-1.2-5 .4-1.1-1.6-3.6-1.9-5-.4-1.5 1.6-1.2 4.3.6 5.8L16 37l4.4-3.2c1.8-1.5 2.1-4.2.6-5.8Z"
        fill="#FB7185"
        animate={{ y: [0, -4, 0], scale: [1, 1.14, 1] }}
        transition={{ duration: 2.3, repeat: Infinity, ease: 'easeInOut' }}
        style={{ transformOrigin: '16px 32px' }}
      />

      {/* Notebook */}
      <motion.g
        animate={{ y: [0, -2.5, 0] }}
        transition={{ duration: 3.6, repeat: Infinity, ease: 'easeInOut' }}
      >
        <rect
          x="26"
          y="20"
          width="42"
          height="54"
          rx="8"
          fill="#FFFDFB"
          stroke="#E11D48"
          strokeWidth="2.2"
        />
        <path
          d="M23 29h6M23 39h6M23 49h6M23 59h6"
          stroke="#E11D48"
          strokeWidth="2.4"
          strokeLinecap="round"
        />
        <path
          d="M39 33v7a8 8 0 0 0 16 0v-7"
          stroke="#475569"
          strokeWidth="2.2"
          strokeLinecap="round"
        />
        <path
          d="M47 48v5a5 5 0 0 0 10 0v-2"
          stroke="#475569"
          strokeWidth="2"
          strokeLinecap="round"
        />
        <circle cx="57" cy="49" r="3.2" fill="#FB7185" stroke="#475569" strokeWidth="1.8" />
        {/* Looping EKG pulse inside cover */}
        <motion.path
          d="M34 64h6l2-3.5 3 7 2-3.5h12"
          stroke="#F43F5E"
          strokeWidth="1.9"
          strokeLinecap="round"
          strokeLinejoin="round"
          initial={{ pathLength: 0 }}
          animate={{ pathLength: 1 }}
          transition={{ duration: 1.8, repeat: Infinity, repeatDelay: 1.2 }}
        />
      </motion.g>

      {/* Tilted pencil */}
      <motion.g
        animate={{ rotate: [0, 4, 0], y: [0, -2, 0] }}
        transition={{ duration: 2.8, repeat: Infinity, ease: 'easeInOut' }}
        style={{ transformOrigin: '68px 46px' }}
      >
        <path
          d="M72 26l6 6-18 18-7 1 1-7 18-18Z"
          fill="#FBBF24"
          stroke="#78350F"
          strokeWidth="1.8"
          strokeLinejoin="round"
        />
        <path d="M69 29l6 6" stroke="#F59E0B" strokeWidth="1.8" />
      </motion.g>
    </motion.svg>
  );
}

export function BentoSticker({ index }: { index: number }) {
  const kind = index % 5;

  if (kind === 0) {
    // Smiling stethoscope with gentle sway + twinkling sparkle
    return (
      <motion.svg
        width="56"
        height="56"
        viewBox="0 0 64 64"
        fill="none"
        animate={{ y: [0, -2, 0] }}
        transition={{ duration: 2.8, repeat: Infinity, ease: 'easeInOut' }}
        whileHover={{ rotate: [0, -6, 6, 0], scale: 1.08 }}
      >
        <path
          d="M18 14v12a10 10 0 0 0 20 0V14"
          stroke="#334155"
          strokeWidth="3"
          strokeLinecap="round"
        />
        <circle cx="18" cy="14" r="3" fill="#FDA4AF" stroke="#334155" strokeWidth="2" />
        <circle cx="38" cy="14" r="3" fill="#FDA4AF" stroke="#334155" strokeWidth="2" />
        <path
          d="M28 36v8a8 8 0 0 0 16 0v-6"
          stroke="#334155"
          strokeWidth="3"
          strokeLinecap="round"
        />
        <circle cx="44" cy="36" r="8" fill="#FFFFFF" stroke="#334155" strokeWidth="2.4" />
        <circle cx="41.5" cy="35" r="1.1" fill="#334155" />
        <circle cx="46.5" cy="35" r="1.1" fill="#334155" />
        <path
          d="M42 38c1 1.2 3 1.2 4 0"
          stroke="#F43F5E"
          strokeWidth="1.6"
          strokeLinecap="round"
        />
        <motion.path
          d="M52 12l1.2 2.8L56 16l-2.8 1.2L52 20l-1.2-2.8L48 16l2.8-1.2L52 12Z"
          fill="#F59E0B"
          animate={{ scale: [0.8, 1.2, 0.8], opacity: [0.6, 1, 0.6] }}
          transition={{ duration: 2, repeat: Infinity }}
          style={{ transformOrigin: '52px 16px' }}
        />
      </motion.svg>
    );
  }

  if (kind === 1) {
    // Kawaii spiral notebook with twinkling stars
    return (
      <motion.svg
        width="56"
        height="56"
        viewBox="0 0 64 64"
        fill="none"
        animate={{ y: [0, -2.5, 0] }}
        transition={{ duration: 3.1, repeat: Infinity, ease: 'easeInOut' }}
        whileHover={{ rotate: [0, 5, -4, 0], scale: 1.08 }}
      >
        <rect
          x="16"
          y="12"
          width="34"
          height="42"
          rx="7"
          fill="#FFFFFF"
          stroke="#475569"
          strokeWidth="2.4"
        />
        <path
          d="M13 20h6M13 29h6M13 38h6M13 46h6"
          stroke="#475569"
          strokeWidth="2.4"
          strokeLinecap="round"
        />
        <circle cx="29" cy="29" r="1.4" fill="#334155" />
        <circle cx="39" cy="29" r="1.4" fill="#334155" />
        <path
          d="M31.5 33.5c1.5 1.5 3.5 1.5 5 0"
          stroke="#334155"
          strokeWidth="1.8"
          strokeLinecap="round"
        />
        <motion.path
          d="M49 9l1.5 3.5L54 14l-3.5 1.5L49 19l-1.5-3.5L44 14l3.5-1.5L49 9Z"
          fill="#FBBF24"
          animate={{ rotate: [0, 20, 0], scale: [0.9, 1.18, 0.9] }}
          transition={{ duration: 2.2, repeat: Infinity }}
          style={{ transformOrigin: '49px 14px' }}
        />
      </motion.svg>
    );
  }

  if (kind === 2) {
    // Friendly beating heart
    return (
      <motion.svg
        width="56"
        height="56"
        viewBox="0 0 64 64"
        fill="none"
        animate={{ scale: [1, 1.07, 1] }}
        transition={{ duration: 1.8, repeat: Infinity, ease: 'easeInOut' }}
      >
        <path
          d="M27 14v8M35 12l-2 10"
          stroke="#334155"
          strokeWidth="3"
          strokeLinecap="round"
        />
        <path
          d="M32 51s-16-9.5-16-22c0-6 4.5-10 9.5-10 2.8 0 5.1 1.4 6.5 3.4 1.4-2 3.7-3.4 6.5-3.4 5 0 9.5 4 9.5 10 0 12.5-16 22-16 22Z"
          fill="#FB7185"
          stroke="#334155"
          strokeWidth="2.4"
          strokeLinejoin="round"
        />
        <circle cx="27" cy="31" r="1.5" fill="#1E293B" />
        <circle cx="37" cy="31" r="1.5" fill="#1E293B" />
        <path
          d="M29.5 35c1.5 1.5 3.5 1.5 5 0"
          stroke="#1E293B"
          strokeWidth="1.8"
          strokeLinecap="round"
        />
      </motion.svg>
    );
  }

  if (kind === 3) {
    // Floating cute band-aid
    return (
      <motion.svg
        width="56"
        height="56"
        viewBox="0 0 64 64"
        fill="none"
        animate={{ y: [0, -2.5, 0], rotate: [-2, 2, -2] }}
        transition={{ duration: 3, repeat: Infinity, ease: 'easeInOut' }}
        whileHover={{ rotate: 10, scale: 1.08 }}
      >
        <g transform="rotate(-24 32 32)">
          <rect
            x="10"
            y="22"
            width="44"
            height="20"
            rx="10"
            fill="#FDBA74"
            stroke="#334155"
            strokeWidth="2.4"
          />
          <rect
            x="23"
            y="23.5"
            width="18"
            height="17"
            rx="3"
            fill="#FFF7ED"
            stroke="#334155"
            strokeWidth="1.8"
          />
          <path
            d="M32 35.5s-4-2.5-4-5a2.3 2.3 0 0 1 4-1.5 2.3 2.3 0 0 1 4 1.5c0 2.5-4 5-4 5Z"
            fill="#F43F5E"
          />
        </g>
      </motion.svg>
    );
  }

  // Bobbing cute pill capsule
  return (
    <motion.svg
      width="56"
      height="56"
      viewBox="0 0 64 64"
      fill="none"
      animate={{ y: [0, -3, 0], rotate: [0, -4, 0] }}
      transition={{ duration: 2.9, repeat: Infinity, ease: 'easeInOut' }}
      whileHover={{ rotate: -12, scale: 1.08 }}
    >
      <g transform="rotate(-32 32 32)">
        <rect
          x="14"
          y="22"
          width="36"
          height="20"
          rx="10"
          fill="#FFFFFF"
          stroke="#334155"
          strokeWidth="2.4"
        />
        <path
          d="M32 22h8a10 10 0 0 1 0 20h-8V22Z"
          fill="#FB7185"
          stroke="#334155"
          strokeWidth="2.4"
        />
        <circle cx="22.5" cy="30.5" r="1.3" fill="#334155" />
        <circle cx="27.5" cy="30.5" r="1.3" fill="#334155" />
        <path
          d="M23.5 34.5c1 1 2.2 1 3.2 0"
          stroke="#334155"
          strokeWidth="1.5"
          strokeLinecap="round"
        />
      </g>
    </motion.svg>
  );
}

export function EditorialHeartLineArt() {
  return (
    <motion.svg
      width="112"
      height="112"
      viewBox="0 0 120 120"
      fill="none"
      className="select-none pointer-events-none"
      initial={{ opacity: 0 }}
      animate={{ opacity: 0.55 }}
      transition={{ duration: 0.6 }}
    >
      <path
        d="M28 84c-8-14-6-30 5-41M28 84c-12-4-20-14-21-26M92 84c8-14 6-30-5-41M92 84c12-4 20-14 21-26"
        stroke="#B8AA9B"
        strokeWidth="1.3"
        strokeLinecap="round"
      />
      <path
        d="M23 54c-4-5-3-11 2-15 5 4 6 10 2 15M97 54c4-5 3-11-2-15-5 4-6 10-2 15"
        stroke="#B8AA9B"
        strokeWidth="1.2"
        strokeLinecap="round"
      />
      <motion.g
        animate={{ scale: [1, 1.03, 1] }}
        transition={{ duration: 2.6, repeat: Infinity, ease: 'easeInOut' }}
        style={{ transformOrigin: '60px 60px' }}
      >
        <path
          d="M52 24v12M62 20l-2 15M68 28l-4 10"
          stroke="#9F8E7E"
          strokeWidth="1.6"
          strokeLinecap="round"
        />
        <path
          d="M60 92C42 82 36 66 39 51c2-11 11-16 19-14 4 1 7 4 9 7 4-5 11-6 16-2 7 6 9 18 4 30-5 11-15 17-27 20Z"
          stroke="#9F8E7E"
          strokeWidth="1.6"
          strokeLinejoin="round"
        />
      </motion.g>
      <motion.path
        d="M24 102h24l4-7 6 14 5-7h33"
        stroke="#C2410C"
        strokeOpacity="0.65"
        strokeWidth="1.5"
        strokeLinecap="round"
        strokeLinejoin="round"
        initial={{ pathLength: 0 }}
        animate={{ pathLength: 1 }}
        transition={{ duration: 2, repeat: Infinity, repeatDelay: 1.4, ease: 'easeInOut' }}
      />
    </motion.svg>
  );
}
