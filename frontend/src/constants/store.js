export const storeContact = {
  phoneDisplay: "0345 9811716",
  whatsappNumber: "923459811716",
  email: "waziraman321@gmail.com",
};

export function whatsappLink(message = "Assalam-o-Alaikum, I would like to ask about your building materials.") {
  return `https://wa.me/${storeContact.whatsappNumber}?text=${encodeURIComponent(message)}`;
}
