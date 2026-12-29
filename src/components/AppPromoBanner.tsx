import { useState } from 'react';
import { HStack, Text, Link, CloseButton, Icon } from '@chakra-ui/react';
import { ExternalLinkIcon } from '@chakra-ui/icons';
import {
  APP_PROMO_COPY,
  APP_STORE_URL,
  browserStorage,
  currentAppPromoPlatform,
  isPromoDismissed,
  recordPromoDismissal,
  showsPromoBanner,
} from '../utils/appPromo';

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
 * Slim iPhone-only banner between the header and the map, so it shows even with the sheet collapsed.
 * A dismissal hides it for 30 days on this device.
 */
export default function AppPromoBanner() {
  const [eligible] = useState(() => showsPromoBanner(currentAppPromoPlatform()));
  const [dismissed, setDismissed] = useState(() => isPromoDismissed(browserStorage(), Date.now()));

  if (!eligible || dismissed) return null;

  const handleDismiss = () => {
    recordPromoDismissal(browserStorage(), Date.now());
    setDismissed(true);
  };

  return (
    <HStack
      as="aside"
      aria-label="SweepTracker iPhone app"
      data-testid="app-promo-banner"
      flexShrink={0}
      bg="orange.50"
      borderBottom="1px"
      borderColor="orange.100"
      pl={4}
      pr={2}
      py={1.5}
      spacing={2.5}
      align="center"
    >
      <SmartphoneIcon boxSize={4} color="orange.400" flexShrink={0} />
      <Text flex={1} minW={0} fontSize="xs" lineHeight="1.35" color="gray.700">
        <Text as="span" fontWeight="semibold" color="gray.800">
          {APP_PROMO_COPY.title}.
        </Text>{' '}
        {APP_PROMO_COPY.body}{' '}
        <Link href={APP_STORE_URL} isExternal fontWeight="semibold" color="blue.600" whiteSpace="nowrap">
          {APP_PROMO_COPY.link}
          <ExternalLinkIcon mx="3px" mb="2px" />
        </Link>
      </Text>
      <CloseButton size="sm" color="gray.500" aria-label="Dismiss for 30 days" onClick={handleDismiss} />
    </HStack>
  );
}
