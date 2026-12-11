// Countries a customer can deliver to, by the name the shop stores (the
// server compares names, so "Nigeria" here must match the shop's country)
export const COUNTRIES = [
  'Nigeria', 'Ghana', 'Kenya', 'South Africa', 'Egypt', 'Morocco', 'Senegal', "Côte d'Ivoire", 'Cameroon', 'Rwanda', 'Uganda', 'Tanzania', 'Ethiopia', 'Benin', 'Togo',
  'United States', 'Canada', 'Mexico', 'Brazil', 'Argentina', 'Colombia', 'Chile', 'Jamaica', 'Trinidad and Tobago',
  'United Kingdom', 'Ireland', 'France', 'Germany', 'Netherlands', 'Belgium', 'Luxembourg', 'Spain', 'Portugal', 'Italy', 'Switzerland', 'Austria',
  'Sweden', 'Norway', 'Denmark', 'Finland', 'Iceland', 'Poland', 'Czechia', 'Hungary', 'Romania', 'Greece', 'Croatia', 'Slovakia', 'Slovenia', 'Bulgaria',
  'Estonia', 'Latvia', 'Lithuania', 'Malta', 'Cyprus', 'Turkey',
  'United Arab Emirates', 'Saudi Arabia', 'Qatar', 'Kuwait', 'Israel',
  'India', 'Pakistan', 'China', 'Japan', 'South Korea', 'Singapore', 'Malaysia', 'Indonesia', 'Philippines', 'Thailand', 'Vietnam',
  'Australia', 'New Zealand',
]

export const NIGERIAN_STATES = [
  'Abia', 'Adamawa', 'Akwa Ibom', 'Anambra', 'Bauchi', 'Bayelsa', 'Benue', 'Borno', 'Cross River', 'Delta', 'Ebonyi', 'Edo', 'Ekiti', 'Enugu',
  'Federal Capital Territory', 'Gombe', 'Imo', 'Jigawa', 'Kaduna', 'Kano', 'Katsina', 'Kebbi', 'Kogi', 'Kwara', 'Lagos', 'Nasarawa', 'Niger',
  'Ogun', 'Ondo', 'Osun', 'Oyo', 'Plateau', 'Rivers', 'Sokoto', 'Taraba', 'Yobe', 'Zamfara',
]

const same = (a, b) => String(a || '').trim().toLowerCase() === String(b || '').trim().toLowerCase()
export const isAbroad = (country, home) => Boolean(country) && !same(country, home)

// The shop's own country first, then the rest
export function countryChoices(home) {
  const h = String(home || 'Nigeria').trim()
  return [h, ...COUNTRIES.filter((c) => !same(c, h))]
}
