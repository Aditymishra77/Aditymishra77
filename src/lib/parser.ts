export interface ParsedLead {
  buyerName: string;
  email: string;
  phone: string;
  location: string;
  requirement: string;
  receivedAt: string;
  source: string;
}

export function parseEmail(text: string, date: string): ParsedLead {
  const buyerNameMatch = text.match(/Buyer Name\s*:\s*(.+)/i);
  const emailMatch = text.match(/Email\s*:\s*(.+)/i) || text.match(/Buyer Email\s*:\s*(.+)/i);
  const phoneMatch = text.match(/Mobile\s*:\s*(.+)/i) || text.match(/Phone\s*:\s*(.+)/i);
  const locationMatch = text.match(/Location\s*:\s*(.+)/i) || text.match(/City\s*:\s*(.+)/i);
  const requirementMatch = text.match(/Requirement\s*:\s*(.+)/i) || text.match(/Product\s*:\s*(.+)/i);

  return {
    buyerName: buyerNameMatch ? buyerNameMatch[1].trim() : 'Unknown',
    email: emailMatch ? emailMatch[1].trim() : 'Unknown',
    phone: phoneMatch ? phoneMatch[1].trim() : 'Unknown',
    location: locationMatch ? locationMatch[1].trim() : 'Unknown',
    requirement: requirementMatch ? requirementMatch[1].trim() : 'Unknown',
    receivedAt: date,
    source: 'IndiaMART',
  };
}
