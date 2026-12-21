/**
 * Icons from Tabler Icons (https://tabler.io/icons, MIT licence), via @tabler/icons-react.
 * Decorative: always aria-hidden, colour inherited from the text.
 */
import {
  IconAirConditioning,
  IconArrowRight,
  IconBatteryCharging,
  IconBlender,
  IconBolt,
  IconBrandWhatsapp,
  IconBuildingStore,
  IconDeviceLaptop,
  IconDeviceMobile,
  IconDeviceTablet,
  IconDeviceTv,
  IconDeviceWatch,
  IconFridge,
  IconHeadphones,
  IconHome,
  IconPackage,
  IconPropeller,
  IconShieldCheck,
  IconSnowflake,
  IconTruckDelivery,
  IconUsers,
  IconWashMachine,
  type Icon,
} from "@tabler/icons-react";
import type { CategoryId } from "@/data/products";

type P = { className?: string };
const wrap = (I: Icon, size = "size-6") =>
  function TablerIcon({ className = size }: P) {
    return <I aria-hidden="true" className={className} stroke={1.75} />;
  };

export const TruckIcon = wrap(IconTruckDelivery);
export const ShieldIcon = wrap(IconShieldCheck);
export const BoxIcon = wrap(IconPackage);
export const StoreIcon = wrap(IconBuildingStore);
export const PeopleIcon = wrap(IconUsers);
export const RoomIcon = wrap(IconHome);
export const BoltIcon = wrap(IconBolt);
export const ArrowIcon = wrap(IconArrowRight, "size-5");
export const WhatsAppIcon = wrap(IconBrandWhatsapp, "size-5");

const byCategory: Record<CategoryId, Icon> = {
  fridges: IconFridge,
  freezers: IconSnowflake,
  tvs: IconDeviceTv,
  "washing-machines": IconWashMachine,
  "air-conditioners": IconAirConditioning,
  fans: IconPropeller,
  "small-kitchen": IconBlender,
  power: IconBolt,
  phones: IconDeviceMobile,
  laptops: IconDeviceLaptop,
  tablets: IconDeviceTablet,
  audio: IconHeadphones,
  wearables: IconDeviceWatch,
  accessories: IconBatteryCharging,
};

/** Category icon for chips and cards. */
export function CategoryIcon({ category, className = "size-5" }: { category: CategoryId; className?: string }) {
  const I = byCategory[category];
  return <I aria-hidden="true" className={className} stroke={1.75} />;
}
