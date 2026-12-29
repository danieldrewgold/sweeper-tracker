import { useLayoutEffect, useRef, useState } from 'react';
import { Box, Flex, Heading, Text, HStack, Link, Icon } from '@chakra-ui/react';
import { useSweepStore } from '../store';
import { useRoute } from '../hooks/useRoute';
import { useAppPromo } from '../hooks/useAppPromo';
import { trackEvent } from '../services/analytics';
import { SmartphoneIcon } from './AppPromoBanner';

const TIP_JAR_URL = 'https://buymeacoffee.com/danielgold';

function BroomIcon(props: React.ComponentProps<typeof Icon>) {
  return (
    <Icon viewBox="0 0 24 24" {...props}>
      {/* Angled broom - handle goes top-right to center, bristles sweep bottom-left */}
      {/* Handle */}
      <line x1="20" y1="2" x2="10" y2="12" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round"/>
      {/* Bristle collar */}
      <ellipse cx="9" cy="13" rx="4" ry="2" fill="currentColor" transform="rotate(-45 9 13)"/>
      {/* Bristles - fanning out */}
      <line x1="9" y1="13" x2="2" y2="20" stroke="currentColor" strokeWidth="2" strokeLinecap="round" opacity="0.8"/>
      <line x1="9" y1="13" x2="4" y2="22" stroke="currentColor" strokeWidth="2" strokeLinecap="round" opacity="0.7"/>
      <line x1="9" y1="13" x2="7" y2="22" stroke="currentColor" strokeWidth="2" strokeLinecap="round" opacity="0.6"/>
      <line x1="9" y1="13" x2="1" y2="17" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" opacity="0.5"/>
      <line x1="9" y1="13" x2="10" y2="21" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" opacity="0.5"/>
    </Icon>
  );
}

/**
 * A size that shrinks with the phone header's --hdr-scale (1 everywhere except phones too narrow for
 * the full-size row), so the logo and links keep their proportions on every screen.
 */
const scaled = (px: number) => `calc(${px}px * var(--hdr-scale, 1))`;

/** The logo, always on one line: 24px broom and 20px wordmark at full size. */
function Logo() {
  return (
    <>
      <BroomIcon boxSize={scaled(24)} color="orange.300" />
      <Heading size="md" fontSize={scaled(20)} fontWeight="bold" letterSpacing="-0.5px" color="orange.300">
        sweep
      </Heading>
      <Heading size="md" fontSize={scaled(20)} fontWeight="900" letterSpacing="-0.5px">
        TRACKER
      </Heading>
    </>
  );
}

// The iPhone App pill: the one outlined action.
const pillFace = {
  display: 'inline-flex',
  alignItems: 'center',
  h: scaled(32),
  px: scaled(12),
  border: '1.5px solid',
  borderColor: 'orange.300',
  borderRadius: 'full',
  color: 'orange.300',
  fontSize: scaled(13),
  fontWeight: 'semibold',
  whiteSpace: 'nowrap',
} as const;

/**
 * Phone layouts. The logo, Data, Tip jar and the "iPhone App" pill always share one 48px row:
 * - full: full size (fits Plus and Pro Max iPhones).
 * - tight: 12px side padding instead of 16px and 4px gaps instead of 8px and 6px, and the logo,
 *   link text and pill shrunk together just enough to fit. Tap targets stay 44px.
 * - wrap: links on a second row under the logo (70px), only if the row would have to shrink below
 *   MIN_SCALE (heavy zoom).
 */
type PhoneLayout = 'full' | 'tight' | 'wrap';
const MIN_SCALE = 0.6;

// Phone links: plain text, each tap target at least 44x44.
const phoneLink = {
  display: 'inline-flex',
  alignItems: 'center',
  justifyContent: 'center',
  h: '44px',
  minW: '44px',
  px: 1,
  fontSize: scaled(13),
  fontWeight: 'medium',
  whiteSpace: 'nowrap',
} as const;

export default function Header() {
  const clearUserBlock = useSweepStore((s) => s.clearUserBlock);
  const [route, navigate] = useRoute();
  // iPhone, iPad and desktop, at all times. Android and iOS below 15: never.
  const { showNavLink: showAppLink, appStoreLink } = useAppPromo();

  const headerRef = useRef<HTMLDivElement>(null);
  const phoneLinksRef = useRef<HTMLDivElement>(null);
  const pillRef = useRef<HTMLAnchorElement>(null);
  const logoMeasureRef = useRef<HTMLDivElement>(null);
  const dataMeasureRef = useRef<HTMLDivElement>(null);
  const tipJarMeasureRef = useRef<HTMLDivElement>(null);
  const pillMeasureRef = useRef<HTMLDivElement>(null);
  const [fit, setFit] = useState<{ layout: PhoneLayout; scale: number }>({ layout: 'full', scale: 1 });
  const { layout, scale } = fit;

  // Fit the logo, Data, Tip jar and the pill on one row, measured at full size with the fonts this
  // device actually renders. Rechecked on resize and rotation.
  useLayoutEffect(() => {
    const header = headerRef.current;
    const links = phoneLinksRef.current;
    const logo = logoMeasureRef.current;
    const data = dataMeasureRef.current;
    const tipJar = tipJarMeasureRef.current;
    const pillFaceMeasure = pillMeasureRef.current;
    if (!header || !links || !logo || !data || !tipJar || !pillFaceMeasure) return;
    const width = (el: Element) => el.getBoundingClientRect().width;
    const show = (next: PhoneLayout, nextScale = 1) =>
      setFit((prev) => (prev.layout === next && prev.scale === nextScale ? prev : { layout: next, scale: nextScale }));
    const update = () => {
      if (width(links) === 0) {
        show('full'); // wide screens, where these links are hidden
        return;
      }
      const rem = parseFloat(getComputedStyle(document.documentElement).fontSize) || 16;
      const hasPill = pillRef.current !== null; // no App Store link on Android
      // All measured at full size, from hidden copies, so the answer never depends on the layout shown.
      // The logo and pill shrink in proportion; Data and Tip jar keep their 44px tap widths, so they
      // are counted at full width, which they never exceed.
      const shrinkable = width(logo) + (hasPill ? width(pillFaceMeasure) : 0);
      const fixedLinks = width(data) + width(tipJar);
      // Side padding, logo-to-links gap and the space before the pill, in each layout.
      const fullSpacing = 2 * rem + 0.5 * rem + (hasPill ? 0.375 * rem : 0);
      const tightSpacing = 1.5 * rem + 0.25 * rem + (hasPill ? 0.125 * rem : 0);
      const available = header.clientWidth;
      if (shrinkable + fixedLinks + fullSpacing <= available) {
        show('full');
        return;
      }
      const fitScale = Math.min(1, Math.floor(((available - tightSpacing - fixedLinks) / shrinkable) * 1000) / 1000);
      if (fitScale >= MIN_SCALE) show('tight', fitScale);
      else show('wrap');
    };
    // Nothing measured here changes size with the layout, so switching layouts can't flip it back and forth.
    update();
    if (typeof ResizeObserver === 'undefined') return;
    const observer = new ResizeObserver(update);
    [header, links, logo, data, tipJar, pillFaceMeasure].forEach((el) => observer.observe(el));
    return () => observer.disconnect();
  }, []);

  const handleLogoClick = () => {
    clearUserBlock();
    navigate('map');
    // Remove address param from URL
    const url = new URL(window.location.href);
    if (url.searchParams.has('address')) {
      url.searchParams.delete('address');
      window.history.replaceState({}, '', url.toString());
    }
  };

  return (
    <Box
      ref={headerRef}
      position="relative"
      bg="gray.800"
      color="white"
      sx={{ '--hdr-scale': String(scale) }}
      px={{ base: layout === 'tight' ? 3 : 4, md: 4 }}
      // Phones, one row: 2px + 44px tap targets + 2px = 48px. Two rows: 1px + 24px logo + 44px + 1px = 70px.
      py={{ base: layout === 'wrap' ? '1px' : '2px', md: 3 }}
    >
      <Flex
        justify="space-between"
        align="center"
        columnGap={{ base: layout === 'tight' ? 1 : 2, md: 2 }}
        flexWrap={{ base: 'wrap', md: 'nowrap' }}
      >
        <HStack spacing={scaled(8)} cursor="pointer" onClick={handleLogoClick} _hover={{ opacity: 0.8 }} data-testid="header-logo">
          <Logo />
        </HStack>

        {/* Phones: plain Data and Tip jar links, with iPhone App as the one outlined action */}
        <Flex ref={phoneLinksRef} display={{ base: 'flex', md: 'none' }} align="center" ml="auto" flexShrink={0}>
          <Box
            as="button"
            {...phoneLink}
            color={route === 'data' ? 'white' : 'gray.400'}
            aria-current={route === 'data' ? 'page' : undefined}
            _hover={{ color: 'white' }}
            onClick={() => navigate('data')}
          >
            Data
          </Box>
          <Link
            href={TIP_JAR_URL}
            isExternal
            onClick={() => trackEvent({ name: 'coffee_click' })}
            {...phoneLink}
            color="gray.400"
            _hover={{ color: 'white', textDecoration: 'none' }}
          >
            Tip jar
          </Link>
          {showAppLink && (
            // The link is the 44px-tall tap target; the visible outlined pill inside it is 32px.
            <Link
              ref={pillRef}
              {...appStoreLink}
              aria-label="SweepTracker iPhone app on the App Store"
              data-testid="app-promo-nav-phone"
              role="group"
              display="inline-flex"
              alignItems="center"
              h="44px"
              minW="44px"
              pl={layout === 'tight' ? 0.5 : 1.5}
              _hover={{ textDecoration: 'none' }}
            >
              <Box as="span" {...pillFace} _groupHover={{ bg: 'whiteAlpha.100' }}>
                iPhone App
              </Box>
            </Link>
          )}
        </Flex>

        {/* Wide screens: same outlined pills as before, with the phone labels */}
        <HStack spacing={3} display={{ base: 'none', md: 'flex' }}>
          <Box
            as="button"
            color={route === 'data' ? 'orange.300' : 'gray.400'}
            border="1px"
            borderColor={route === 'data' ? 'orange.300' : 'gray.600'}
            px={3}
            py={1}
            borderRadius="full"
            fontSize="xs"
            fontWeight="medium"
            _hover={{ color: 'orange.300', borderColor: 'orange.300' }}
            onClick={() => navigate('data')}
          >
            Data
          </Box>
          <Link
            href={TIP_JAR_URL}
            isExternal
            onClick={() => trackEvent({ name: 'coffee_click' })}
            color="gray.400"
            border="1px"
            borderColor="gray.600"
            px={3}
            py={1}
            borderRadius="full"
            fontSize="xs"
            fontWeight="medium"
            _hover={{ color: 'orange.300', borderColor: 'orange.300', textDecoration: 'none' }}
          >
            Tip jar
          </Link>
          {showAppLink && (
            <Link
              {...appStoreLink}
              aria-label="SweepTracker iPhone app on the App Store"
              data-testid="app-promo-nav"
              display="inline-flex"
              alignItems="center"
              gap={1}
              color="gray.400"
              border="1px"
              borderColor="gray.600"
              px={3}
              py={1}
              borderRadius="full"
              fontSize="xs"
              fontWeight="medium"
              _hover={{ color: 'orange.300', borderColor: 'orange.300', textDecoration: 'none' }}
            >
              <SmartphoneIcon boxSize={3} />
              iPhone app
            </Link>
          )}
          <Box
            as="button"
            color={route === 'privacy' ? 'orange.300' : 'gray.400'}
            fontSize="xs"
            _hover={{ color: 'orange.300' }}
            onClick={() => navigate('privacy')}
          >
            Privacy
          </Box>
          <Text fontSize="xs" opacity={0.7}>
            NYC Street Sweeper ETA
          </Text>
        </HStack>
      </Flex>

      {/* Hidden full-size copies of the phone row's pieces, measured to fit the row to the screen */}
      <Box
        position="absolute"
        top={0}
        left={0}
        w="max-content"
        visibility="hidden"
        pointerEvents="none"
        aria-hidden="true"
        sx={{ '--hdr-scale': '1' }}
      >
        <HStack ref={logoMeasureRef} spacing={scaled(8)} w="max-content">
          <Logo />
        </HStack>
        <Box as="span" ref={dataMeasureRef} {...phoneLink}>
          Data
        </Box>
        <Box as="span" ref={tipJarMeasureRef} {...phoneLink}>
          Tip jar
        </Box>
        <Box as="span" ref={pillMeasureRef} {...pillFace}>
          iPhone App
        </Box>
      </Box>
    </Box>
  );
}
