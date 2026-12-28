import { useState } from 'react';
import { Box, HStack, Text, Link, CloseButton, Icon } from '@chakra-ui/react';
import { ExternalLinkIcon } from '@chakra-ui/icons';
import { useSweepStore } from '../store';
import {
  APP_PROMO_COPY,
  APP_STORE_URL,
  browserStorage,
  currentAppPromoPlatform,
  isPromoDismissed,
  recordPromoDismissal,
  showsPromoRow,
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
 * Compact, dismissible iPhone app row shown between the block card and the ASP schedule.
 * iPhone and iPad only (the app runs on both); a dismissal hides it for 30 days on this device.
 */
export default function AppPromoRow() {
  const userPhysicalId = useSweepStore((s) => s.userPhysicalId);
  const [eligible] = useState(() => showsPromoRow(currentAppPromoPlatform()));
  const [dismissed, setDismissed] = useState(() => isPromoDismissed(browserStorage(), Date.now()));

  if (!eligible || dismissed || !userPhysicalId) return null;

  const handleDismiss = () => {
    recordPromoDismissal(browserStorage(), Date.now());
    setDismissed(true);
  };

  return (
    <HStack
      as="aside"
      aria-label="SweepTracker iPhone app"
      data-testid="app-promo-row"
      bg="white"
      borderRadius="lg"
      boxShadow="sm"
      px={3}
      py={2}
      spacing={3}
      align="start"
    >
      <SmartphoneIcon boxSize={5} color="orange.400" mt="2px" flexShrink={0} />
      <Box flex={1} minW={0}>
        <Text fontSize="sm" fontWeight="semibold" color="gray.800">
          {APP_PROMO_COPY.title}
        </Text>
        <Text fontSize="xs" color="gray.600" lineHeight="short" mt="1px">
          {APP_PROMO_COPY.body}
        </Text>
        <Link
          href={APP_STORE_URL}
          isExternal
          display="inline-block"
          mt={1}
          fontSize="xs"
          fontWeight="semibold"
          color="blue.600"
        >
          {APP_PROMO_COPY.link}
          <ExternalLinkIcon mx="3px" mb="2px" />
        </Link>
      </Box>
      <CloseButton size="sm" color="gray.400" aria-label="Dismiss for 30 days" onClick={handleDismiss} />
    </HStack>
  );
}
