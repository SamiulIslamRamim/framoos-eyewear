import { SITE } from "./config";

export type PageDoc = { title: string; updated: string; intro?: string; sections: { h: string; p: string[] }[] };

export const PAGES: Record<string, PageDoc> = {
  guarantee: {
    title: "30-Day Money-Back Guarantee",
    updated: "December 2026",
    intro: "Buy with confidence. If your frames aren't right, we'll make it right.",
    sections: [
      { h: "What's covered", p: ["Frames (without prescription lenses) can be returned or exchanged within 30 days of delivery if they are unworn, undamaged and in their original packaging.", "Frames with a manufacturing defect are covered by our 1-year warranty for frame damage not caused by misuse."] },
      { h: "Prescription lenses", p: ["Custom prescription lenses are made to order and can't be returned or refunded, except for manufacturing defects or an error on our part. If your lenses don't match your prescription, contact us and we'll fix or remake them."] },
      { h: "How to return", p: [`Contact us at ${SITE.email} or via the contact form with your order number. We'll arrange a pickup or tell you where to send the item.`, "Refunds are issued to the method you choose (bank or mobile wallet) within 7 working days of us receiving the item."] },
      { h: "Return delivery cost", p: ["If the return is due to our error or a defect, we cover the delivery cost. Otherwise the customer pays the return delivery cost."] },
    ],
  },
  "prescription-guide": {
    title: "Prescription Guide",
    updated: "December 2026",
    intro: "Everything you need to send us your prescription and get an accurate lens quote.",
    sections: [
      { h: "How to order lenses", p: ["Open the frame you like and scroll to “Upload Power Card / Prescription”. Upload a clear photo of your prescription, or enter your power manually, and add your WhatsApp number and email.", "Our optical specialist will contact you with the final lens quote before anything is made. You pay nothing until you confirm."] },
      { h: "Reading your prescription", p: [
    "SPH (sphere): the main power. A minus (−) means short-sighted, a plus (+) means long-sighted.",
    "CYL (cylinder) and AXIS: correct astigmatism. They always appear together.",
    "ADD (addition): extra magnifying power added for reading or close-up work, commonly used in bifocals or progressive lenses.",
  ], },
      { h: "Lens types", p: ["White Lens: clear standard lens.", "BlueCut: filters blue light from screens to reduce eye fatigue.", "Photochromic: darkens in sunlight and clears indoors.", "Photo + BlueCut: both features in one lens.", "Single Vision, Bifocal and Progressive refer to how your power is arranged. Your prescription tells you which you need. The price guide on each product page shows estimates."] },
      { h: "Your data", p: ["Prescription images are stored privately and are only visible to our optical team. See our Privacy Policy."] },
    ],
  },
  privacy: {
    title: "Privacy Policy",
    updated: "December 2026",
    intro: `This policy explains what ${SITE.name} collects when you use our website, and how we use it.`,
    sections: [
      { h: "What we collect", p: ["Order details: your name, mobile number, optional email, delivery address, area and any order note.", "Prescription details: the image or values you submit, with your WhatsApp number and email.", "Messages you send through the contact form, and your email if you join our newsletter."] },
      { h: "How we use it", p: ["To process and deliver your order, contact you about it, prepare your lenses, answer your questions and, if you subscribed, tell you about new drops. We do not sell your data."] },
      { h: "Prescription data", p: ["Prescription images are stored in private storage and are only opened by our authorized staff through short-lived secure links."] },
      { h: "Your device", p: ["Your bag and favorites are saved in your own browser (local storage) so they are still there when you return. We don't use advertising trackers."] },
      { h: "Service providers", p: ["We use trusted providers to run the store: hosting, database and image storage. They process data only to provide those services."] },
      { h: "Retention and your choices", p: [`Order records are kept as long as needed for service, warranty and legal reasons. To ask us to correct or delete your information, or to unsubscribe, email ${SITE.email}.`] },
      { h: "Contact", p: [`${SITE.name} Eyewear, ${SITE.address}. ${SITE.email}.`] },
    ],
  },
  terms: {
    title: "Terms of Service",
    updated: "December 2026",
    sections: [
      { h: "Orders", p: ["When you place an order you are making an offer to buy. We confirm it by calling or messaging you. We may cancel an order if an item is out of stock, a price was shown in error, or we cannot reach you."] },
      { h: "Prices and payment", p: ["All prices are in Bangladeshi Taka (৳). Payment is cash on delivery unless we tell you otherwise. The delivery fee is shown at checkout, and delivery is free above the free-delivery threshold shown in your bag."] },
      { h: "Delivery", p: ["We deliver nationwide. Estimated delivery is 2–3 days after confirmation. Prescription orders take longer because lenses are made to order. We will tell you the timing when we confirm."] },
      { 
        h: "Returns and warranty",
        p: [
    "Check your order in front of the delivery man upon arrival. If you don't like it, it doesn't fit, or you notice any issue, you can return it on the spot by paying only the delivery charge.",
  ], },
      { h: "Prescriptions", p: ["You are responsible for the accuracy of the prescription you provide. We make lenses to the prescription supplied."] },
      { h: "Product information", p: ["We try to show colors and sizes accurately, but screens vary. Frame measurements on each product page are the best guide to fit."] },
      { h: "Changes", p: ["We may update these terms. The version on this page applies to orders placed after the update date."] },
    ],
  },
};