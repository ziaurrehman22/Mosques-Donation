import { useState } from 'react';
import { ChevronDown, ShieldCheck, Landmark, FileCheck2, Eye } from 'lucide-react';
import Hero from '../../components/home/Hero';
import FeaturedRequirements from '../../components/home/FeaturedRequirements';
import FeaturedMosques from '../../components/home/FeaturedMosques';
import HowItWorksSection from '../../components/home/HowItWorksSection';
import WhyChooseUs from '../../components/home/WhyChooseUs';
import OpinionsSection from '../../components/home/OpinionsSection';
import CallToAction from '../../components/home/CallToAction';
import { useMosques } from '../../hooks/useMosques';
import { useDonations } from '../../hooks/useDonations';
import { formatDate, formatPKR, isDonationConfirmed } from '../../utils/currency';

const FAQS = [
  {
    q: 'How are Donor and Mosque Committee accounts different?',
    a: 'Donor accounts are activated immediately so you can browse and donate right away. Mosque Committee accounts require Admin approval and can manage their own mosque and campaigns — committee accounts cannot submit donations.',
  },
  {
    q: 'How does the donation request & WhatsApp confirmation work?',
    a: 'Donors submit a donation request with their amount and WhatsApp number. Our Admin team approves the request and sends verified payment details via WhatsApp. Once payment is received, either Admin or the Mosque Committee confirms it and the remaining campaign balance updates automatically.',
  },
  {
    q: 'How are mosques verified?',
    a: 'Committees submit full mosque details, registration information, bank account details, and the account holder’s registered mobile number for Admin review before receiving a Verified badge.',
  },
  {
    q: 'Can I download or print a donation receipt?',
    a: 'Yes. Donors can open and print or save a PDF receipt for every donation directly from My Donations inside the Donor Dashboard.',
  },
];

export default function Home() {
  const { mosques, requirements } = useMosques();
  const { donations, totalDonatedAll, totalExpensesAll, totalDistributedAll } = useDonations();
  const [openFaq, setOpenFaq] = useState(0);

  const verifiedMosques = mosques.filter((m) => m.verified).length;
  const activeCampaigns = requirements.filter((r) => r.status === 'Active').length;
  const completedCampaigns = requirements.filter((r) => r.status === 'Completed').length;
  const recentApproved = donations.filter((d) => isDonationConfirmed(d.status)).slice(0, 5);
  const availableBalance = Math.max(0, totalDonatedAll - totalExpensesAll);

  return (
    <>
      <Hero
        stats={{
          verifiedMosques,
          activeCampaigns,
          totalRaised: totalDonatedAll,
          completedCampaigns,
        }}
      />

      <FeaturedRequirements requirements={requirements} mosques={mosques} />
      <FeaturedMosques mosques={mosques} requirements={requirements} />

      {/* Financial Transparency (Real Database Figures Only) */}
      <section className="section islamic-pattern-bg">
        <div className="container">
          <div className="section-header centered">
            <span className="section-eyebrow">Financial Transparency</span>
            <h2 className="section-title">Every Rupee Accounted For</h2>
            <p className="section-subtitle">
              Live totals calculated strictly from verified Firestore records.
            </p>
          </div>

          <div className="transparency-card">
            <div className="grid-4 stats-grid-mobile">
              <div className="dash-stat" style={{ background: 'var(--color-bg)' }}>
                <div>
                  <div className="dash-stat-label">Verified Donations</div>
                  <div className="dash-stat-value">{formatPKR(totalDonatedAll)}</div>
                </div>
                <div className="dash-stat-icon"><ShieldCheck size={20} /></div>
              </div>
              <div className="dash-stat" style={{ background: 'var(--color-bg)' }}>
                <div>
                  <div className="dash-stat-label">Approved Payouts</div>
                  <div className="dash-stat-value">{formatPKR(totalDistributedAll)}</div>
                </div>
                <div className="dash-stat-icon"><Landmark size={20} /></div>
              </div>
              <div className="dash-stat" style={{ background: 'var(--color-bg)' }}>
                <div>
                  <div className="dash-stat-label">Recorded Expenses</div>
                  <div className="dash-stat-value">{formatPKR(totalExpensesAll)}</div>
                </div>
                <div className="dash-stat-icon"><FileCheck2 size={20} /></div>
              </div>
              <div className="dash-stat" style={{ background: 'var(--color-bg)' }}>
                <div>
                  <div className="dash-stat-label">Available Balance</div>
                  <div className="dash-stat-value">{formatPKR(availableBalance)}</div>
                </div>
                <div className="dash-stat-icon"><Eye size={20} /></div>
              </div>
            </div>

            {recentApproved.length > 0 && (
              <div style={{ marginTop: 28, paddingTop: 22, borderTop: '1px solid var(--color-border)' }}>
                <h3 style={{ fontSize: '1.05rem', marginBottom: 10 }}>Recent Verified Activity</h3>
                <div className="activity-list">
                  {recentApproved.map((d) => (
                    <div key={d.id} className="activity-item">
                      <div style={{ flex: 1 }}>
                        <div className="text-sm font-medium">{d.donorName}</div>
                        <div className="text-xs text-secondary">
                          {mosques.find((m) => m.id === d.mosqueId)?.name || 'Mosque'} • {formatDate(d.date)}
                        </div>
                      </div>
                      <strong className="text-sm text-primary">{formatPKR(d.amount)}</strong>
                    </div>
                  ))}
                </div>
              </div>
            )}
          </div>
        </div>
      </section>

      <HowItWorksSection />
      <WhyChooseUs />

      {/* Community Opinions / Comment Section */}
      <OpinionsSection />

      {/* FAQ Accordion */}
      <section className="section">
        <div className="container" style={{ maxWidth: 780 }}>
          <div className="section-header centered">
            <span className="section-eyebrow">Questions</span>
            <h2 className="section-title">Frequently Asked Questions</h2>
          </div>
          <div className="flex-col gap-3">
            {FAQS.map((item, idx) => {
              const isOpen = openFaq === idx;
              return (
                <div key={item.q} className="faq-item">
                  <button
                    type="button"
                    className="faq-trigger"
                    onClick={() => setOpenFaq(isOpen ? -1 : idx)}
                    aria-expanded={isOpen}
                  >
                    <span>{item.q}</span>
                    <ChevronDown
                      size={18}
                      style={{
                        flexShrink: 0,
                        transform: isOpen ? 'rotate(180deg)' : 'none',
                        transition: 'transform 180ms ease',
                      }}
                    />
                  </button>
                  {isOpen && <div className="faq-body">{item.a}</div>}
                </div>
              );
            })}
          </div>
        </div>
      </section>

      <CallToAction />
    </>
  );
}
