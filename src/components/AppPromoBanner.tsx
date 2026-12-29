import { Box, HStack, Text, Link, CloseButton, Icon } from '@chakra-ui/react';
import { keyframes } from '@emotion/react';
import { ExternalLinkIcon } from '@chakra-ui/icons';
import { APP_PROMO_COPY } from '../utils/appPromo';
import { useAppPromo } from '../hooks/useAppPromo';

/** Simple phone outline, drawn like the header's broom icon. */
export function SmartphoneIcon(props: React.ComponentProps<typeof Icon>) {
  return (
    <Icon viewBox="0 0 24 24" {...props}>
      <rect x="6" y="2" width="12" height="20" rx="2.5" fill="none" stroke="currentColor" strokeWidth="2" />
      <line x1="10.5" y1="18" x2="13.5" y2="18" stroke="currentColor" strokeWidth="2" strokeLinecap="round" />
    </Icon>
  );
}

/**
 * The SweepTracker app icon (radar over the street grid), from docs/brand/icon-60.svg: the brand's
 * small-size variant of the App Store icon, which leaves out the two faintest dashes. Decorative only.
 */
function SweepTrackerAppIcon() {
  return (
    <svg viewBox="0 0 100 100" width="100%" height="100%" aria-hidden="true" focusable="false" style={{ display: 'block' }}>
      <rect width="100" height="100" fill="#182032" />
      <g stroke="#2E3854" strokeWidth="2.2" fill="none">
        <circle cx="50" cy="50" r="32" />
        <path d="M34 22.29V77.71M66 22.29V77.71M22.29 34H77.71M22.29 66H77.71" />
      </g>
      <path d="M50 50 L50 18 A32 32 0 0 1 66 22.29 Z" fill="#E9A35A" fillOpacity="0.25" />
      <path d="M50 50 L66 22.29 A32 32 0 0 1 77.71 34 Z" fill="#E9A35A" fillOpacity="0.5" />
      <g stroke="#F3EEE6" strokeWidth="3.4" strokeLinecap="round">
        <path d="M66 28.2V33.8" />
        <path d="M34 55.2V60.8" strokeOpacity="0.4" />
      </g>
      <path d="M50 50 L77.71 34" stroke="#E9A35A" strokeWidth="4.6" strokeLinecap="round" />
      <circle cx="50" cy="50" r="3.6" fill="#E9A35A" />
    </svg>
  );
}

const slideIn = keyframes`
  from { opacity: 0; transform: translateY(-6px); }
  to { opacity: 1; transform: none; }
`;

/**
 * Slim banner between the header and the map, on iPhone and desktop browsers (never Android or iPad),
 * so on phones it shows even with the sheet collapsed.
 * A dismissal hides it for 30 days on this device; the header's iPhone App link stays either way.
 */
export default function AppPromoBanner() {
  const { showBanner, dismissBanner, appStoreLink } = useAppPromo();

  if (!showBanner) return null;

  return (
    <HStack
      as="aside"
      aria-label="SweepTracker iPhone app"
      data-testid="app-promo-banner"
      flexShrink={0}
      // Warm cream with an amber edge, matching the approved mockup
      bg="#FEF7EC"
      borderBottom="1px"
      borderColor="orange.300"
      pl={3}
      pr={1.5}
      pt={1.5}
      // One-line banner on wide (landscape) screens: 4px more at the bottom so the 44px tap area fits inside it
      pb={{ base: 1.5, md: '10px' }}
      spacing={2.5}
      align="center"
      animation={`${slideIn} 260ms ease-out`}
      sx={{ '@media (prefers-reduced-motion: reduce)': { animation: 'none' } }}
    >
      {/* The app's own icon, same 28px tile as before, with iOS-style corners (22.5% of the size) */}
      <Box
        flexShrink={0}
        boxSize={7}
        borderRadius="22.5%"
        overflow="hidden"
        boxShadow="0 1px 2px rgba(26, 32, 44, 0.25)"
      >
        <SweepTrackerAppIcon />
      </Box>
      {/* pr keeps the words clear of the close button's enlarged tap area */}
      <Text flex={1} minW={0} pr={1} fontSize="xs" lineHeight="1.4" color="gray.800">
        <Text as="span" fontWeight="bold" color="gray.900">
          {APP_PROMO_COPY.title}.
        </Text>{' '}
        {APP_PROMO_COPY.body}{' '}
        {/* Amber button in the logo's color. 2px taller than the text pill it replaced, with 2px less top margin, so the banner height is unchanged. */}
        <Link
          {...appStoreLink}
          display="inline-flex"
          alignItems="center"
          gap={1}
          mt="1px"
          px={2.5}
          py="2px"
          borderRadius="full"
          bg="orange.300"
          color="gray.900"
          fontWeight="bold"
          whiteSpace="nowrap"
          _hover={{ bg: 'orange.400', textDecoration: 'none' }}
          _active={{ bg: 'orange.500' }}
        >
          {APP_PROMO_COPY.link}
          <ExternalLinkIcon boxSize="10px" />
        </Link>
      </Text>
      {/*
        The visible button stays 24x24. An invisible layer around it makes the tap area 44x44:
        14px to the left (into the 10px gap plus the text's 4px padding), 6px to the right
        (the banner's right padding, so it ends at the screen edge), 8px above and 12px below
        (the button sits at least 8px below the banner's top edge, so the area never reaches the header).
      */}
      <CloseButton
        size="sm"
        position="relative"
        flexShrink={0}
        color="gray.600"
        _hover={{ bg: 'orange.100' }}
        _before={{ content: '""', position: 'absolute', top: '-8px', bottom: '-12px', left: '-14px', right: '-6px' }}
        aria-label="Dismiss for 30 days"
        onClick={dismissBanner}
      />
    </HStack>
  );
}
