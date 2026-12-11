import React, { useEffect, useState } from 'react';
import {
  APIProvider,
  AdvancedMarker,
  InfoWindow,
  Map as GoogleMap,
  Pin,
  useAdvancedMarkerRef,
} from '@vis.gl/react-google-maps';
import { addDoc, collection, serverTimestamp } from 'firebase/firestore';
import { Clock, Instagram, MapPin, MessageCircle, Phone, CheckCircle2 } from 'lucide-react';
import { STUDIO_LOCATION } from '../data/studioCatalog';
import { OperationType, db, handleFirestoreError } from '../lib/firebase';
import { RevealBlock, MagneticButton } from './MotionPrimitives';

interface ContactSectionProps {
  preselectedInterest?: string;
}

function StudioMarker() {
  const [open, setOpen] = useState(true);
  const [markerRef, marker] = useAdvancedMarkerRef();

  return (
    <>
      <AdvancedMarker
        ref={markerRef}
        position={{ lat: STUDIO_LOCATION.lat, lng: STUDIO_LOCATION.lng }}
        onClick={() => setOpen((prev) => !prev)}
        title={STUDIO_LOCATION.name}
      >
        <Pin background="#344E41" borderColor="#28352B" glyphColor="#F5F1E8" scale={1.15} />
      </AdvancedMarker>
      {open && marker && (
        <InfoWindow
          anchor={marker}
          maxWidth={240}
          onCloseClick={() => setOpen(false)}
        >
          <div className="p-1 text-[#28352B]">
            <p className="font-semibold text-sm">{STUDIO_LOCATION.name}</p>
            <p className="text-xs text-[#28352B]/75 mt-1">{STUDIO_LOCATION.address}</p>
          </div>
        </InfoWindow>
      )}
    </>
  );
}

export function ContactSection({ preselectedInterest = '' }: ContactSectionProps) {
  const mapsApiKey = import.meta.env.VITE_GOOGLE_MAPS_API_KEY as string | undefined;

  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [phone, setPhone] = useState('');
  const [interest, setInterest] = useState(preselectedInterest || 'Membership Tour');
  const [message, setMessage] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const [submitted, setSubmitted] = useState(false);
  const [errorMsg, setErrorMsg] = useState('');

  useEffect(() => {
    if (preselectedInterest) {
      setInterest(preselectedInterest);
    }
  }, [preselectedInterest]);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setErrorMsg('');

    const cleanName = name.trim().slice(0, 120);
    const cleanEmail = email.trim().toLowerCase().slice(0, 160);
    const cleanPhone = phone.trim().slice(0, 24);
    const cleanInterest = interest.trim().slice(0, 80) || 'General Inquiry';
    const cleanMsg = message.trim().slice(0, 1000);

    if (cleanName.length < 2 || !cleanEmail.includes('@') || cleanPhone.length < 6 || cleanMsg.length < 2) {
      setErrorMsg('Please complete your name, valid email, phone number, and message.');
      return;
    }

    setSubmitting(true);
    try {
      await addDoc(collection(db, 'inquiries'), {
        name: cleanName,
        email: cleanEmail,
        phone: cleanPhone,
        interest: cleanInterest,
        message: cleanMsg,
        status: 'new',
        createdAt: serverTimestamp(),
      });
      setSubmitted(true);
      setName('');
      setEmail('');
      setPhone('');
      setMessage('');
    } catch (err) {
      handleFirestoreError(err, OperationType.CREATE, 'inquiries');
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <section id="contact" className="bg-[#F5F1E8] text-[#28352B] py-24 lg:py-32 border-t border-[#DAD7CD]">
      <div className="mx-auto max-w-[1440px] px-6 lg:px-12 space-y-14">
        <RevealBlock className="flex flex-col md:flex-row md:items-end justify-between gap-6 border-b border-[#DAD7CD] pb-8">
          <div className="space-y-3 max-w-2xl">
            <p className="text-xs tracking-[0.2em] uppercase text-[#344E41] font-medium">
              06 · Visit The Sanctuary
            </p>
            <h2 className="font-display text-4xl sm:text-5xl text-[#28352B] text-balance">
              Begin with a private{' '}
              <span className="italic font-normal text-[#344E41]">club tour.</span>
            </h2>
          </div>
          <p className="text-sm text-[#28352B]/75 max-w-sm">
            Reach our concierge team by phone, WhatsApp, or schedule an in-person walkthrough of
            the training suites.
          </p>
        </RevealBlock>

        <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 items-stretch">
          {/* Left Column: Studio Info + Interactive Google Map */}
          <RevealBlock className="lg:col-span-6 flex flex-col justify-between space-y-6">
            <div className="rounded-2xl bg-white border border-[#DAD7CD] p-7 grid grid-cols-1 sm:grid-cols-2 gap-6">
              <div className="space-y-1.5">
                <div className="flex items-center gap-2 text-xs uppercase tracking-wider text-[#344E41]">
                  <MapPin className="h-3.5 w-3.5" />
                  <span>Studio Address</span>
                </div>
                <p className="text-sm text-[#28352B] leading-relaxed">{STUDIO_LOCATION.address}</p>
              </div>

              <div className="space-y-1.5">
                <div className="flex items-center gap-2 text-xs uppercase tracking-wider text-[#344E41]">
                  <Clock className="h-3.5 w-3.5" />
                  <span>Opening Hours</span>
                </div>
                <p className="text-sm text-[#28352B]">Mon–Fri: {STUDIO_LOCATION.hoursWeekday}</p>
                <p className="text-sm text-[#28352B]/75">Sat–Sun: {STUDIO_LOCATION.hoursWeekend}</p>
              </div>

              <div className="space-y-1.5">
                <div className="flex items-center gap-2 text-xs uppercase tracking-wider text-[#344E41]">
                  <Phone className="h-3.5 w-3.5" />
                  <span>Direct Line</span>
                </div>
                <a
                  href={`tel:${STUDIO_LOCATION.phone.replace(/\s+/g, '')}`}
                  className="text-sm font-medium text-[#28352B] hover:text-[#344E41] underline underline-offset-4"
                >
                  {STUDIO_LOCATION.phone}
                </a>
              </div>

              <div className="space-y-2">
                <div className="flex items-center gap-2 text-xs uppercase tracking-wider text-[#344E41]">
                  <span>Connect</span>
                </div>
                <div className="flex flex-wrap items-center gap-3">
                  <a
                    href={`https://wa.me/${STUDIO_LOCATION.whatsappNumber}?text=${encodeURIComponent(
                      'Hello STUDIO SHAKTI, I would like to book a private sanctuary tour.'
                    )}`}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex items-center gap-1.5 rounded-full bg-[#344E41] px-4 py-2 text-xs font-medium text-[#F5F1E8] hover:bg-[#28352B] transition-colors"
                  >
                    <MessageCircle className="h-3.5 w-3.5" />
                    <span>WhatsApp</span>
                  </a>
                  <a
                    href={STUDIO_LOCATION.instagramUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex items-center gap-1.5 rounded-full border border-[#DAD7CD] bg-[#F5F1E8] px-4 py-2 text-xs font-medium text-[#28352B] hover:border-[#344E41] transition-colors"
                  >
                    <Instagram className="h-3.5 w-3.5" />
                    <span>{STUDIO_LOCATION.instagramHandle}</span>
                  </a>
                </div>
              </div>
            </div>

            {/* Interactive Google Map */}
            <div className="rounded-2xl overflow-hidden border border-[#DAD7CD] bg-white h-[340px] w-full relative">
              {mapsApiKey ? (
                <APIProvider apiKey={mapsApiKey} libraries={['marker']}>
                  <GoogleMap
                    mapId="DEMO_MAP_ID"
                    defaultCenter={{ lat: STUDIO_LOCATION.lat, lng: STUDIO_LOCATION.lng }}
                    defaultZoom={15}
                    gestureHandling="cooperative"
                    disableDefaultUI={false}
                    internalUsageAttributionIds={['gmp_mcp_codeassist_v1_aistudio']}
                    style={{ width: '100%', height: '100%' }}
                  >
                    <StudioMarker />
                  </GoogleMap>
                </APIProvider>
              ) : (
                <div className="h-full w-full flex flex-col items-center justify-center p-6 text-center bg-[#DAD7CD]/40">
                  <MapPin className="h-6 w-6 text-[#344E41] mb-2" />
                  <p className="font-display text-2xl text-[#28352B]">{STUDIO_LOCATION.name}</p>
                  <p className="text-sm text-[#28352B]/75 mt-1">{STUDIO_LOCATION.address}</p>
                </div>
              )}
            </div>
          </RevealBlock>

          {/* Right Column: Live Firestore Contact Form */}
          <RevealBlock delay={0.08} className="lg:col-span-6">
            <div className="h-full rounded-2xl bg-white border border-[#DAD7CD] p-7 sm:p-9 flex flex-col justify-between">
              <div>
                <h3 className="font-display text-3xl text-[#28352B]">Request a Consultation</h3>
                <p className="text-sm text-[#28352B]/70 mt-1.5">
                  Inquiries are delivered directly to our membership concierge team.
                </p>

                {submitted ? (
                  <div className="mt-8 rounded-2xl bg-[#F5F1E8] border border-[#A3B18A] p-7 space-y-3">
                    <div className="flex items-center gap-2.5 text-[#344E41]">
                      <CheckCircle2 className="h-5 w-5" />
                      <span className="font-medium text-sm">Inquiry Received</span>
                    </div>
                    <p className="font-display text-2xl text-[#28352B]">
                      Thank you for reaching out to STUDIO SHAKTI.
                    </p>
                    <p className="text-sm text-[#28352B]/75">
                      Our concierge will contact you within 2 business hours to confirm your visit.
                    </p>
                    <button
                      type="button"
                      onClick={() => setSubmitted(false)}
                      className="mt-2 text-xs font-medium text-[#344E41] underline underline-offset-4 cursor-pointer"
                    >
                      Send another inquiry
                    </button>
                  </div>
                ) : (
                  <form onSubmit={handleSubmit} className="mt-7 space-y-5">
                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-5">
                      <div>
                        <label htmlFor="contact-name" className="block text-xs font-medium text-[#28352B]/80 mb-1.5">
                          Full Name
                        </label>
                        <input
                          id="contact-name"
                          type="text"
                          required
                          maxLength={120}
                          value={name}
                          onChange={(e) => setName(e.target.value)}
                          placeholder="Ananya Verma"
                          className="w-full rounded-xl border border-[#DAD7CD] bg-[#F5F1E8]/50 px-4 py-3 text-sm text-[#28352B] focus:border-[#344E41] focus:bg-white focus:outline-none"
                        />
                      </div>

                      <div>
                        <label htmlFor="contact-phone" className="block text-xs font-medium text-[#28352B]/80 mb-1.5">
                          Phone / WhatsApp
                        </label>
                        <input
                          id="contact-phone"
                          type="tel"
                          required
                          maxLength={24}
                          value={phone}
                          onChange={(e) => setPhone(e.target.value)}
                          placeholder="+91 98110 00000"
                          className="w-full rounded-xl border border-[#DAD7CD] bg-[#F5F1E8]/50 px-4 py-3 text-sm text-[#28352B] focus:border-[#344E41] focus:bg-white focus:outline-none"
                        />
                      </div>
                    </div>

                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-5">
                      <div>
                        <label htmlFor="contact-email" className="block text-xs font-medium text-[#28352B]/80 mb-1.5">
                          Email Address
                        </label>
                        <input
                          id="contact-email"
                          type="email"
                          required
                          maxLength={160}
                          value={email}
                          onChange={(e) => setEmail(e.target.value)}
                          placeholder="ananya@example.com"
                          className="w-full rounded-xl border border-[#DAD7CD] bg-[#F5F1E8]/50 px-4 py-3 text-sm text-[#28352B] focus:border-[#344E41] focus:bg-white focus:outline-none"
                        />
                      </div>

                      <div>
                        <label htmlFor="contact-interest" className="block text-xs font-medium text-[#28352B]/80 mb-1.5">
                          Primary Interest
                        </label>
                        <select
                          id="contact-interest"
                          value={interest}
                          onChange={(e) => setInterest(e.target.value)}
                          className="w-full rounded-xl border border-[#DAD7CD] bg-[#F5F1E8]/50 px-4 py-3 text-sm text-[#28352B] focus:border-[#344E41] focus:bg-white focus:outline-none"
                        >
                          <option value="Membership Tour">Membership Tour</option>
                          <option value="Personal Training">Personal Training</option>
                          <option value="Weight Loss Programs">Weight Loss Programs</option>
                          <option value="Muscle Building Programs">Muscle Building Programs</option>
                          <option value="Strength Training">Strength Training</option>
                          <option value="Diet and Nutrition Guidance">Diet and Nutrition Guidance</option>
                          <option value="Fitness Assessment">Fitness Assessment</option>
                        </select>
                      </div>
                    </div>

                    <div>
                      <label htmlFor="contact-message" className="block text-xs font-medium text-[#28352B]/80 mb-1.5">
                        Goals &amp; Preferred Timing
                      </label>
                      <textarea
                        id="contact-message"
                        rows={4}
                        required
                        maxLength={1000}
                        value={message}
                        onChange={(e) => setMessage(e.target.value)}
                        placeholder="Share your training background, fitness goals, or preferred time to visit."
                        className="w-full rounded-xl border border-[#DAD7CD] bg-[#F5F1E8]/50 px-4 py-3 text-sm text-[#28352B] focus:border-[#344E41] focus:bg-white focus:outline-none"
                      />
                    </div>

                    {errorMsg && (
                      <p className="text-xs text-red-700 font-medium">{errorMsg}</p>
                    )}

                    <MagneticButton
                      type="submit"
                      disabled={submitting}
                      className="w-full rounded-full bg-[#344E41] py-3.5 px-6 text-sm font-medium text-[#F5F1E8] hover:bg-[#28352B] disabled:opacity-60 transition-colors"
                    >
                      {submitting ? 'Sending Inquiry...' : 'Schedule Sanctuary Tour'}
                    </MagneticButton>
                  </form>
                )}
              </div>
            </div>
          </RevealBlock>
        </div>
      </div>
    </section>
  );
}
