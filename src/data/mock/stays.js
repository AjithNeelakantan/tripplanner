import { slugify } from "../../utils/format.js";

const templates = [
  {
    name: "Canal Loft Kitchen Suites",
    propertyType: "studio",
    nightlyPrice: 168,
    neighborhood: "Jordaan",
    kitchen: true,
    laundry: true,
    wholeUnit: true,
    guests: 4,
    beds: 2,
    notes: "Compact, family-ready loft with easy tram access.",
  },
  {
    name: "De Pijp Family Aparthotel",
    propertyType: "aparthotel",
    nightlyPrice: 182,
    neighborhood: "De Pijp",
    kitchen: true,
    laundry: false,
    wholeUnit: true,
    guests: 4,
    beds: 3,
    notes: "Good food access and easy museum district reach.",
  },
  {
    name: "Oost Wash & Cook Residence",
    propertyType: "studio",
    nightlyPrice: 154,
    neighborhood: "Oost",
    kitchen: true,
    laundry: true,
    wholeUnit: true,
    guests: 5,
    beds: 3,
    notes: "Strong budget play when you can trade centrality for total savings.",
  },
  {
    name: "Museum Quarter Family Rooms",
    propertyType: "hotel",
    nightlyPrice: 214,
    neighborhood: "Museumkwartier",
    kitchen: false,
    laundry: true,
    wholeUnit: false,
    guests: 4,
    beds: 2,
    notes: "Better location, but family cooking flexibility is weaker.",
  },
];

export function buildMockStays(criteria) {
  return templates.map((template, index) => ({
    id: `mock-stay-${slugify(template.name)}`,
    source: "Mock feed",
    deeplinkUrl: "https://www.booking.com/",
    name: template.name,
    propertyType: template.propertyType,
    nightlyPrice: template.nightlyPrice,
    totalPrice: template.nightlyPrice * criteria.nights,
    currency: "EUR",
    neighborhood: template.neighborhood,
    kitchen: template.kitchen,
    laundry: template.laundry,
    wholeUnit: template.wholeUnit,
    guests: template.guests,
    beds: template.beds,
    notes:
      index === 2
        ? "Often wins on total savings when central neighborhoods spike."
        : template.notes,
  }));
}
