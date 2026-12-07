import { ExerciseDefinition } from '../types'

interface Props {
  pose: ExerciseDefinition['pose']
  size?: number
}

/**
 * Original minimal geometric SVG demonstrations created for GYMSTART.
 * Shows start/end posture alignment and movement direction without external media dependencies.
 */
export function ExerciseDiagram({ pose, size = 120 }: Props) {
  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 120 120"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
      aria-label={`${pose} movement diagram`}
    >
      <rect width="120" height="120" rx="14" fill="#F4F6EE" />
      <line x1="18" y1="98" x2="102" y2="98" stroke="#D7DDD0" strokeWidth="3" strokeLinecap="round" />

      {pose === 'squat' && (
        <>
          <circle cx="58" cy="28" r="9" fill="#243328" />
          <path d="M58 38 L52 62 L38 74 L42 96" stroke="#243328" strokeWidth="6" strokeLinecap="round" strokeLinejoin="round" />
          <path d="M52 62 L70 74 L74 96" stroke="#4D664E" strokeWidth="6" strokeLinecap="round" strokeLinejoin="round" />
          <path d="M58 43 L74 49" stroke="#243328" strokeWidth="5" strokeLinecap="round" />
          <rect x="72" y="42" width="10" height="14" rx="3" fill="#9BD34B" />
          <path d="M26 48 L26 68 M22 64 L26 69 L30 64" stroke="#85B83E" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round" />
        </>
      )}

      {pose === 'press' && (
        <>
          <rect x="26" y="76" width="68" height="8" rx="4" fill="#C9D2C1" />
          <rect x="34" y="84" width="6" height="14" rx="2" fill="#B2BDA9" />
          <rect x="80" y="84" width="6" height="14" rx="2" fill="#B2BDA9" />
          <circle cx="34" cy="64" r="8" fill="#243328" />
          <path d="M42 68 L74 68 L84 94" stroke="#243328" strokeWidth="6" strokeLinecap="round" strokeLinejoin="round" />
          <path d="M55 68 L55 40" stroke="#4D664E" strokeWidth="5" strokeLinecap="round" />
          <rect x="46" y="34" width="18" height="7" rx="3" fill="#9BD34B" />
          <path d="M74 52 L74 34 M70 38 L74 33 L78 38" stroke="#85B83E" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round" />
        </>
      )}

      {pose === 'row' && (
        <>
          <circle cx="44" cy="34" r="8" fill="#243328" />
          <path d="M44 43 L44 74 L76 74 L84 94" stroke="#243328" strokeWidth="6" strokeLinecap="round" strokeLinejoin="round" />
          <path d="M44 50 L68 54" stroke="#4D664E" strokeWidth="5" strokeLinecap="round" />
          <line x1="70" y1="54" x2="96" y2="54" stroke="#9BD34B" strokeWidth="3" strokeDasharray="4 3" />
          <rect x="66" y="48" width="8" height="12" rx="3" fill="#9BD34B" />
          <path d="M74 38 L58 38 M62 34 L57 38 L62 42" stroke="#85B83E" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round" />
        </>
      )}

      {pose === 'hinge' && (
        <>
          <circle cx="72" cy="36" r="8" fill="#243328" />
          <path d="M68 43 L44 62 L46 96" stroke="#243328" strokeWidth="6" strokeLinecap="round" strokeLinejoin="round" />
          <path d="M63 48 L63 75" stroke="#4D664E" strokeWidth="5" strokeLinecap="round" />
          <rect x="57" y="75" width="12" height="8" rx="3" fill="#9BD34B" />
          <path d="M36 52 L24 52 M28 48 L23 52 L28 56" stroke="#85B83E" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round" />
        </>
      )}

      {pose === 'core' && (
        <>
          <circle cx="30" cy="78" r="7.5" fill="#243328" />
          <path d="M38 82 L68 82 L76 62 L92 62" stroke="#243328" strokeWidth="6" strokeLinecap="round" strokeLinejoin="round" />
          <path d="M48 82 L48 54" stroke="#4D664E" strokeWidth="5" strokeLinecap="round" />
          <path d="M76 46 L94 46 M90 42 L95 46 L90 50" stroke="#85B83E" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round" />
        </>
      )}

      {pose === 'pulldown' && (
        <>
          <circle cx="58" cy="38" r="8" fill="#243328" />
          <path d="M58 47 L58 76 L74 76 L74 96" stroke="#243328" strokeWidth="6" strokeLinecap="round" strokeLinejoin="round" />
          <path d="M40 24 L76 24" stroke="#9BD34B" strokeWidth="4" strokeLinecap="round" />
          <path d="M58 48 L44 26 M58 48 L72 26" stroke="#4D664E" strokeWidth="4.5" strokeLinecap="round" />
          <path d="M26 30 L26 48 M22 44 L26 49 L30 44" stroke="#85B83E" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round" />
        </>
      )}

      {pose === 'curl' && (
        <>
          <circle cx="56" cy="26" r="8" fill="#243328" />
          <path d="M56 35 L56 68 L52 96" stroke="#243328" strokeWidth="6" strokeLinecap="round" strokeLinejoin="round" />
          <path d="M56 42 L56 62 L74 48" stroke="#4D664E" strokeWidth="5" strokeLinecap="round" strokeLinejoin="round" />
          <rect x="71" y="40" width="9" height="12" rx="3" fill="#9BD34B" />
          <path d="M84 62 Q88 50 82 40" stroke="#85B83E" strokeWidth="2.5" strokeLinecap="round" />
        </>
      )}

      {pose === 'shoulder' && (
        <>
          <circle cx="58" cy="36" r="8" fill="#243328" />
          <path d="M58 45 L58 74 L72 74 L72 96" stroke="#243328" strokeWidth="6" strokeLinecap="round" strokeLinejoin="round" />
          <path d="M42 46 L42 26 M74 46 L74 26" stroke="#4D664E" strokeWidth="4.5" strokeLinecap="round" />
          <rect x="37" y="20" width="10" height="7" rx="2.5" fill="#9BD34B" />
          <rect x="69" y="20" width="10" height="7" rx="2.5" fill="#9BD34B" />
        </>
      )}
    </svg>
  )
}
