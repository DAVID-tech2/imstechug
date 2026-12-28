import React, { useState } from 'react';
import { CheckCircle2, MessageCircle, ShieldCheck, Truck, Wrench } from 'lucide-react';
import { useCart } from '../context/CartContext.jsx';
import { useStore } from '../context/StoreContext.jsx';
import { buildWhatsAppLink, generateRepairTicketId } from '../utils/format.js';

export default function Repair() {
  const { settings, createRepairReport } = useStore();
  const { showToast } = useCart();

  const [deviceModel, setDeviceModel] = useState('');
  const [issueDescription, setIssueDescription] = useState('');
  const [deliveryNote, setDeliveryNote] = useState('Kampala drop-off / rider pickup');
  const [customerName, setCustomerName] = useState('');
  const [customerPhone, setCustomerPhone] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const [submittedTicket, setSubmittedTicket] = useState(null);

  async function handleSubmit(e) {
    e.preventDefault();
    if (!deviceModel.trim() || !issueDescription.trim()) return;

    setSubmitting(true);
    try {
      const ticketId = generateRepairTicketId();
      const message = [
        `Hello *IMSTECH Support*! I am submitting a device repair / issue report.`,
        ``,
        `*Ticket ID:* ${ticketId}`,
        `*Device / Model:* ${deviceModel.trim()}`,
        `*Issue / Fault:* ${issueDescription.trim()}`,
        `*Drop-off / Delivery:* ${deliveryNote.trim()}`,
        customerName.trim() ? `*Name:* ${customerName.trim()}` : '',
        customerPhone.trim() ? `*Phone:* ${customerPhone.trim()}` : ''
      ]
        .filter(Boolean)
        .join('\n');

      await createRepairReport({
        ticketId,
        deviceModel: deviceModel.trim(),
        issueDescription: issueDescription.trim(),
        deliveryNote: deliveryNote.trim(),
        customerName: customerName.trim(),
        customerPhone: customerPhone.trim()
      });

      const waUrl = buildWhatsAppLink(message, settings.whatsappDigits);
      setSubmittedTicket({ ticketId, waUrl, deviceModel: deviceModel.trim() });
      showToast(`Ticket ${ticketId} created! Opening WhatsApp...`);
      window.open(waUrl, '_blank', 'noopener,noreferrer');
    } catch (err) {
      showToast(err.message || 'Could not log repair report.', 'error');
    } finally {
      setSubmitting(false);
    }
  }

  return (
    <div>
      <section className="hero-mesh text-white py-12 px-4">
        <div className="max-w-5xl mx-auto">
          <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full glass-pill text-xs font-bold text-[#00D2FF] mb-3">
            <Wrench className="w-3.5 h-3.5" /> DEVICE SUPPORT &amp; DIAGNOSTICS
          </span>
          <h1 className="text-3xl sm:text-4xl font-extrabold">Repair &amp; Report</h1>
          <p className="text-sm sm:text-base text-white/80 mt-2 max-w-2xl">
            Submit a quick repair request or device fault report. We generate a tracking ticket ID, log it in our system, and hand you straight off to IMSTECH technicians on WhatsApp ({settings.phone}).
          </p>
        </div>
      </section>

      <div className="max-w-5xl mx-auto px-4 py-10 grid lg:grid-cols-12 gap-6">
        <div className="lg:col-span-7">
          {submittedTicket ? (
            <div className="bg-white rounded-3xl border border-slate-200 p-8 text-center space-y-5 shadow-sm">
              <div className="w-14 h-14 rounded-full bg-emerald-100 text-emerald-600 flex items-center justify-center mx-auto">
                <CheckCircle2 className="w-8 h-8" />
              </div>
              <div>
                <p className="text-xs font-bold uppercase tracking-widest text-[#0057FF]">Ticket Logged</p>
                <h2 className="text-3xl font-extrabold text-[#040E33] mt-1">{submittedTicket.ticketId}</h2>
                <p className="text-sm text-slate-600 mt-2">
                  Your report for <strong>{submittedTicket.deviceModel}</strong> has been logged.
                  Click below if WhatsApp didn&apos;t open automatically.
                </p>
              </div>
              <div className="flex flex-col sm:flex-row gap-3 justify-center">
                <a
                  href={submittedTicket.waUrl}
                  target="_blank"
                  rel="noreferrer"
                  className="inline-flex items-center justify-center gap-2 px-6 py-3 rounded-xl bg-emerald-500 hover:bg-emerald-600 text-white font-bold text-sm"
                >
                  <MessageCircle className="w-5 h-5" /> Send Report on WhatsApp
                </a>
                <button
                  type="button"
                  onClick={() => {
                    setSubmittedTicket(null);
                    setDeviceModel('');
                    setIssueDescription('');
                  }}
                  className="px-6 py-3 rounded-xl border border-slate-200 text-sm font-bold text-[#040E33] hover:bg-slate-50 cursor-pointer"
                >
                  Submit Another Report
                </button>
              </div>
            </div>
          ) : (
            <form onSubmit={handleSubmit} className="bg-white rounded-3xl border border-slate-200 p-6 sm:p-8 shadow-sm space-y-5">
              <h2 className="text-xl font-extrabold text-[#040E33]">Submit Repair / Issue Report</h2>

              <div>
                <label className="block text-xs font-bold text-slate-700 mb-1.5">Device Type / Model *</label>
                <input
                  required
                  value={deviceModel}
                  onChange={(e) => setDeviceModel(e.target.value)}
                  placeholder="e.g. iPhone 15 Pro, MacBook Air M2, PS5 Slim, JBL Charge 5"
                  className="w-full px-4 py-3 rounded-xl border border-slate-300 text-sm focus:outline-none focus:border-[#0057FF]"
                />
              </div>

              <div>
                <label className="block text-xs font-bold text-slate-700 mb-1.5">Issue / Fault Description *</label>
                <textarea
                  required
                  rows={4}
                  value={issueDescription}
                  onChange={(e) => setIssueDescription(e.target.value)}
                  placeholder="Describe the problem briefly (e.g. cracked screen, battery draining fast, not powering on, charging port loose)..."
                  className="w-full px-4 py-3 rounded-xl border border-slate-300 text-sm focus:outline-none focus:border-[#0057FF]"
                />
              </div>

              <div>
                <label className="block text-xs font-bold text-slate-700 mb-1.5">Delivery / Drop-off Note *</label>
                <select
                  value={deliveryNote}
                  onChange={(e) => setDeliveryNote(e.target.value)}
                  className="w-full px-4 py-3 rounded-xl border border-slate-300 text-sm font-medium focus:outline-none focus:border-[#0057FF]"
                >
                  <option value="Kampala drop-off / rider pickup">Kampala drop-off / rider pickup</option>
                  <option value="Greater Kampala (Wakiso / Entebbe / Mukono)">Greater Kampala (Wakiso / Entebbe / Mukono)</option>
                  <option value="Nationwide courier from upcountry Uganda">Nationwide courier from upcountry Uganda</option>
                  <option value="Need remote troubleshooting first">Need remote troubleshooting first</option>
                </select>
              </div>

              <div className="grid sm:grid-cols-2 gap-4 pt-1">
                <div>
                  <label className="block text-xs font-bold text-slate-600 mb-1">Your Name (optional)</label>
                  <input
                    value={customerName}
                    onChange={(e) => setCustomerName(e.target.value)}
                    placeholder="Full name"
                    className="w-full px-3.5 py-2.5 rounded-xl border border-slate-300 text-sm focus:outline-none focus:border-[#0057FF]"
                  />
                </div>
                <div>
                  <label className="block text-xs font-bold text-slate-600 mb-1">Phone Number (optional)</label>
                  <input
                    value={customerPhone}
                    onChange={(e) => setCustomerPhone(e.target.value)}
                    placeholder="+256 7XX XXX XXX"
                    className="w-full px-3.5 py-2.5 rounded-xl border border-slate-300 text-sm focus:outline-none focus:border-[#0057FF]"
                  />
                </div>
              </div>

              <button
                type="submit"
                disabled={submitting}
                className="w-full inline-flex items-center justify-center gap-2 py-3.5 rounded-xl bg-emerald-500 hover:bg-emerald-600 disabled:bg-slate-300 text-white font-bold text-sm shadow-lg shadow-emerald-900/15 transition cursor-pointer"
              >
                <MessageCircle className="w-5 h-5" />
                {submitting ? 'Generating Ticket...' : 'Generate Ticket & Open WhatsApp'}
              </button>
            </form>
          )}
        </div>

        <aside className="lg:col-span-5 space-y-4">
          <div className="bg-white rounded-3xl border border-slate-200 p-6 shadow-sm space-y-4">
            <h3 className="font-extrabold text-base text-[#040E33]">How It Works</h3>
            <div className="space-y-3 text-sm text-slate-600">
              <div className="flex gap-3">
                <span className="w-7 h-7 rounded-full bg-blue-100 text-[#0057FF] font-extrabold text-xs flex items-center justify-center shrink-0">1</span>
                <p>Tell us your device model and the issue using the short form.</p>
              </div>
              <div className="flex gap-3">
                <span className="w-7 h-7 rounded-full bg-blue-100 text-[#0057FF] font-extrabold text-xs flex items-center justify-center shrink-0">2</span>
                <p>Receive a unique IMSTECH ticket ID (e.g. <strong>RPR-8K2M9A</strong>) instantly.</p>
              </div>
              <div className="flex gap-3">
                <span className="w-7 h-7 rounded-full bg-blue-100 text-[#0057FF] font-extrabold text-xs flex items-center justify-center shrink-0">3</span>
                <p>Continue on WhatsApp with our Kampala tech desk for a quick quote and drop-off or courier instructions.</p>
              </div>
            </div>
          </div>

          <div className="bg-[#040E33] text-white rounded-3xl p-6 space-y-3">
            <div className="flex items-center gap-2 text-[#00D2FF] font-bold text-sm">
              <ShieldCheck className="w-5 h-5" /> Warranty &amp; Nationwide Pickup
            </div>
            <p className="text-xs text-white/75 leading-relaxed">
              Devices purchased from IMSTECH qualify for priority diagnostics. Upcountry customers can dispatch securely via courier to our Kampala hub.
            </p>
            <div className="flex items-center gap-2 text-xs text-white/85 pt-1">
              <Truck className="w-4 h-4 text-[#00D2FF]" /> {settings.location} · {settings.phone}
            </div>
          </div>
        </aside>
      </div>
    </div>
  );
}
