import type { StaticImageData } from "next/image";
import type { CategoryId, Product } from "./products";

import accessories from "@/assets/photos/accessories.webp";
import airConditioners from "@/assets/photos/air-conditioners.webp";
import audio from "@/assets/photos/audio.webp";
import fans from "@/assets/photos/fans.webp";
import freezers from "@/assets/photos/freezers.webp";
import fridges from "@/assets/photos/fridges.webp";
import laptops from "@/assets/photos/laptops.webp";
import phones from "@/assets/photos/phones.webp";
import powerStation from "@/assets/photos/power-alt.webp";
import generator from "@/assets/photos/power.webp";
import blender from "@/assets/photos/small-kitchen.webp";
import speaker from "@/assets/photos/speaker.webp";
import tablets from "@/assets/photos/tablets-alt.webp";
import tvs from "@/assets/photos/tvs.webp";
import washingMachines from "@/assets/photos/washing-machines.webp";
import wearables from "@/assets/photos/wearables.webp";

import cutAccessories from "@/assets/cutouts/accessories.webp";
import cutAirConditioners from "@/assets/cutouts/air-conditioners.webp";
import cutAudio from "@/assets/cutouts/audio.webp";
import cutLaptops from "@/assets/cutouts/laptops.webp";
import cutPhones from "@/assets/cutouts/phones.webp";
import cutPowerStation from "@/assets/cutouts/power-station.webp";
import cutGenerator from "@/assets/cutouts/power.webp";
import cutBlender from "@/assets/cutouts/small-kitchen.webp";
import cutSpeaker from "@/assets/cutouts/speaker.webp";
import cutTablets from "@/assets/cutouts/tablets.webp";
import cutWashingMachines from "@/assets/cutouts/washing-machines.webp";
import cutWearables from "@/assets/cutouts/wearables.webp";

/**
 * Sample photos from Wikimedia Commons, one per category, until the client
 * supplies their own product photos. They show the kind of item, not the
 * exact model being sold, so every photo slot is labelled "[sample photo]".
 *
 * CC BY and CC BY-SA photos need credit: the /credits page lists every entry
 * here with its author, licence and source.
 */
export type Photo = {
  src: StaticImageData;
  /** What the photo shows; product pages pass their own alt text instead. */
  subject: string;
  author: string;
  licence: "CC0" | "Public domain" | "CC BY-SA 3.0" | "CC BY-SA 4.0";
  /** Commons file page. */
  source: string;
};

const commons = (file: string) => `https://commons.wikimedia.org/wiki/File:${file}`;

export const photos = {
  fridges: { src: fridges, subject: "A double-door fridge in a kitchen", author: "Richard Chris 29", licence: "CC0", source: commons("Refrigeradora_en_casa.jpg") },
  freezers: { src: freezers, subject: "An open chest freezer filled with food", author: "Tiefkuehlfan", licence: "CC BY-SA 3.0", source: commons("Gefriertruhe.JPG") },
  tvs: { src: tvs, subject: "A 43-inch flat-screen TV on its stand", author: "HASEEB ARPK", licence: "CC BY-SA 4.0", source: commons("TV_43.jpg") },
  "washing-machines": { src: washingMachines, subject: "A top-loading washing machine", author: "DiwangPingkian", licence: "CC BY-SA 3.0", source: commons("LG_washing_machine.jpg") },
  "air-conditioners": { src: airConditioners, subject: "A split air conditioner mounted on a wall", author: "sakamoto.takaichi", licence: "CC BY-SA 3.0", source: commons("ダイキンエアコン.jpg") },
  fans: { src: fans, subject: "A standing fan, close up", author: "Waloowal16", licence: "CC BY-SA 4.0", source: commons("Old_fan_2.jpg") },
  "small-kitchen": { src: blender, subject: "A glass-jar blender", author: "Raimond Spekking", licence: "CC BY-SA 4.0", source: commons("WMF_Kult_X_Standmixer-4157.jpg") },
  power: { src: generator, subject: "A petrol generator", author: "Kid Keen 47", licence: "CC BY-SA 4.0", source: commons("A_Generator.jpg") },
  "power-station": { src: powerStation, subject: "A portable power station with sockets and USB ports", author: "TaurusEmerald", licence: "CC BY-SA 4.0", source: commons("DJI_Power_500_Power_Station.jpg") },
  phones: { src: phones, subject: "An Android smartphone, front view", author: "Acabashi", licence: "CC BY-SA 4.0", source: commons("Blackview_A60_Smartphone_Android_mobile_phone_front_face_logged_in_screen.jpg") },
  laptops: { src: laptops, subject: "An open laptop by a window", author: "Batorry", licence: "CC0", source: commons("Samsung_QX-511_(2).JPG") },
  tablets: { src: tablets, subject: "Two tablets side by side", author: "Dylan240", licence: "CC0", source: commons("12.9_iPad_Pro_1st_Gen_And_Galaxy_Tab_S8_Ultra_Size_Comparison.jpg") },
  audio: { src: audio, subject: "Over-ear headphones", author: "MKFI", licence: "Public domain", source: commons("Bluedio_Turbine_headset.JPG") },
  speaker: { src: speaker, subject: "A portable Bluetooth speaker", author: "TaurusEmerald", licence: "CC BY-SA 4.0", source: commons("Ultimate_Ears_Megaboom_4_SE.jpg") },
  wearables: { src: wearables, subject: "Three smartwatches", author: "Ka Kit Pang", licence: "CC BY-SA 4.0", source: commons("Smartwatches.jpg") },
  accessories: { src: accessories, subject: "A phone charging from a power bank", author: "Mk2010", licence: "CC BY-SA 4.0", source: commons("Charging_a_smartphone_with_a_USB_power_bank.jpg") },
} satisfies Record<CategoryId | "power-station" | "speaker", Photo>;

export type PhotoKey = keyof typeof photos;

export const licenceUrl: Record<Photo["licence"], string | null> = {
  CC0: "https://creativecommons.org/publicdomain/zero/1.0/",
  "Public domain": null,
  "CC BY-SA 3.0": "https://creativecommons.org/licenses/by-sa/3.0/",
  "CC BY-SA 4.0": "https://creativecommons.org/licenses/by-sa/4.0/",
};

/**
 * Style 3 shows products cut out on pale panels. These are the same Commons
 * photos with the background removed (rembg, isnet-general-use model). Photos
 * that did not cut cleanly (fridge, freezer, fan, TV) have no entry and show
 * the normal photo instead.
 */
export const cutouts: Partial<Record<PhotoKey, StaticImageData>> = {
  accessories: cutAccessories,
  "air-conditioners": cutAirConditioners,
  audio: cutAudio,
  laptops: cutLaptops,
  phones: cutPhones,
  "power-station": cutPowerStation,
  power: cutGenerator,
  "small-kitchen": cutBlender,
  speaker: cutSpeaker,
  tablets: cutTablets,
  "washing-machines": cutWashingMachines,
  wearables: cutWearables,
};

/** The closest sample photo for a product: by category, with a few swaps where the category photo shows a different kind of item. */
export function photoKeyFor(p: Pick<Product, "category" | "name">): PhotoKey {
  const n = p.name.toLowerCase();
  if (p.category === "power" && (n.includes("inverter") || n.includes("stabiliser"))) return "power-station";
  if (p.category === "audio" && n.includes("speaker")) return "speaker";
  return p.category;
}
