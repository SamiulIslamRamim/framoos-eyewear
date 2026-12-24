export const SITE = {
  name: "FRAMOOS",
  freeShippingThreshold: 5000,
  deliveryFee: { DHAKA: 70, OUTSIDE: 120 },
  email: "framoos.eyewear@gmail.com",
  whatsapp: "01890244551",
  whatsappIntl: "8801890244551", // for wa.me links
  address: "Dhaka, Bangladesh",
};

export function waLink(text: string) {
  return `https://wa.me/${SITE.whatsappIntl}?text=${encodeURIComponent(text)}`;
}