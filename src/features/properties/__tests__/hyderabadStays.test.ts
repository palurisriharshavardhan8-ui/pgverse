import { describe, expect, it } from 'vitest';
import {
  addHyderabadStay,
  calculateStayMonthlyRentPaise,
  filterHyderabadStays,
  HYDERABAD_STAYS,
  loadHyderabadStays,
} from '@/features/properties/home/hyderabadStays';
import {
  buildMailtoEnquiryUrl,
  buildWhatsAppEnquiryUrl,
  getOwnerEmail,
  getOwnerWhatsAppNumber,
  loadLeads,
  saveLead,
  updateLeadStatus,
} from '@/features/leads/enquiryStore';

describe('Hyderabad stays filtering, publishing & WhatsApp enquiry store', () => {
  it('filters Hyderabad stays by area, landmark, and pill', () => {
    expect(filterHyderabadStays(HYDERABAD_STAYS, 'Madhapur').length).toBe(2);
    expect(filterHyderabadStays(HYDERABAD_STAYS, 'Gachibowli', 'Women').length).toBe(1);
    expect(filterHyderabadStays(HYDERABAD_STAYS, '', 'Beds free').every((s) => s.freeBeds > 0)).toBe(
      true,
    );
  });

  it('calculates distinct monthly prices for 1/2/3/4-sharing, Food, and AC', () => {
    const stay = HYDERABAD_STAYS[0]!; // Madhapur: 1-share 12500, 2-share 8500, 3-share 7000, 4-share 6000; +2000 food, +1500 AC
    expect(
      calculateStayMonthlyRentPaise(stay, { sharing: '1-Sharing', withFood: false, withAc: false }),
    ).toBe(1250000);
    expect(
      calculateStayMonthlyRentPaise(stay, { sharing: '2-Sharing', withFood: true, withAc: false }),
    ).toBe(1050000);
    expect(
      calculateStayMonthlyRentPaise(stay, { sharing: '3-Sharing', withFood: false, withAc: true }),
    ).toBe(850000);
    expect(
      calculateStayMonthlyRentPaise(stay, { sharing: '4-Sharing', withFood: true, withAc: true }),
    ).toBe(950000);
  });

  it('publishes new Hyderabad listings to the discovery catalog', () => {
    const added = addHyderabadStay({
      name: 'Jubilee Hills Residency',
      area: 'Banjara Hills',
      landmark: '500m from Jubilee Hills Checkpost Metro',
      genderPolicy: 'co_ed',
      sharingOptions: ['1-Sharing', '2-Sharing', '3-Sharing', '4-Sharing'],
      sharingBaseRentPaise: {
        '1-Sharing': 1400000,
        '2-Sharing': 1000000,
        '3-Sharing': 850000,
        '4-Sharing': 700000,
      },
      foodAddonPaise: 200000,
      acAddonPaise: 150000,
      depositPaise: 1800000,
      freeBeds: 5,
      image: '/images/pg-room-executive.png',
      amenities: { food: true, ac: true, wifi: true, double: true },
      houseRules: ['Biometric gate'],
    });
    expect(loadHyderabadStays().some((s) => s.id === added.id)).toBe(true);
  });

  it('persists new enquiries, builds WhatsApp link, and updates stage', () => {
    const created = saveLead({
      propertyId: 'hyd-1',
      propertyName: 'Sri Sai Executive Co-Living',
      area: 'Madhapur',
      fullName: 'Vikram Rao',
      phoneE164: '+919988776655',
      moveInDate: '2027-01-15',
      budgetPaise: 950000,
      sharingPreference: 'Double',
      message: 'Need room near Durgam Cheruvu Metro',
      consentCaptured: true,
    });

    const loaded = loadLeads();
    expect(loaded.some((l) => l.id === created.id && l.status === 'new')).toBe(true);

    const mailUrl = buildMailtoEnquiryUrl(created, getOwnerEmail());
    expect(mailUrl).toContain('mailto:vishnuvardhanpaluri88@gmail.com?subject=');
    expect(mailUrl).toContain(encodeURIComponent(created.referenceCode));

    const waUrl = buildWhatsAppEnquiryUrl(created, getOwnerWhatsAppNumber());
    expect(waUrl).toContain('https://wa.me/918790307739?text=');
    expect(waUrl).toContain(encodeURIComponent(created.referenceCode));

    const updated = updateLeadStatus(created.id, 'visit_scheduled');
    expect(updated.find((l) => l.id === created.id)?.status).toBe('visit_scheduled');
  });
});
