// Shop contact details used in the footer. Fill these in; empty values show a placeholder link.
export const CONTACT = {
  whatsapp: '', // international format without + or spaces, e.g. '8801712345678'
  phone: '', // e.g. '+8801712345678'
  hours: 'Sat to Thu, 10am to 8pm',
  city: 'Dhaka, Bangladesh',
  social: {
    instagram: '',
    facebook: '',
    tiktok: '',
    youtube: '',
  },
};

export const whatsappUrl = (text = 'Hi AnfiSkin! I have a question.') =>
  CONTACT.whatsapp ? `https://wa.me/${CONTACT.whatsapp}?text=${encodeURIComponent(text)}` : '#footer';
export const phoneUrl = () => (CONTACT.phone ? `tel:${CONTACT.phone}` : '#footer');
