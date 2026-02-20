'use client';

import { Mail, Phone, MapPin, MessageCircle, Instagram, Facebook, Twitter, Send } from 'lucide-react';

export default function ContactCTA() {
  const socialLinks = [
    {
      name: 'Instagram',
      url: 'https://instagram.com/ticket2escape',
      icon: Instagram,
      color: 'hover:text-pink-600',
    },
    {
      name: 'Facebook',
      url: 'https://facebook.com/ticket2escape',
      icon: Facebook,
      color: 'hover:text-blue-600',
    },
    {
      name: 'Twitter',
      url: 'https://twitter.com/ticket2escape',
      icon: Twitter,
      color: 'hover:text-blue-400',
    },
    {
      name: 'Telegram',
      url: 'https://t.me/ticket2escape',
      icon: Send,
      color: 'hover:text-blue-500',
    },
  ];

  return (
    <section className="py-16 md:py-20 bg-gradient-to-br from-slate-950 via-slate-900 to-primary-900">
      <div className="max-w-6xl mx-auto px-4">
        {/* Header */}
        <div className="text-center mb-12">
          <h2 className="text-3xl md:text-4xl font-bold text-white mb-2">Ready to Start Your Journey?</h2>
          <p className="text-slate-300">Get in touch with us today and let's create your perfect travel story</p>
        </div>

        {/* CTA Buttons with Labels */}
        <div className="space-y-4 mb-12">
          {/* Button Labels */}
          <div className="grid grid-cols-1 md:grid-cols-4 gap-3">
            <div className="text-center">
              <p className="text-white text-sm font-semibold">Call Us</p>
            </div>
            <div className="text-center">
              <p className="text-white text-sm font-semibold">Email Us</p>
            </div>
            <div className="text-center">
              <p className="text-white text-sm font-semibold">Whatsapp Us</p>
            </div>
            <div className="text-center">
              <p className="text-white text-sm font-semibold">Visit Us</p>
            </div>
          </div>
          
          {/* Thin Buttons */}
          <div className="grid grid-cols-1 md:grid-cols-4 gap-3">
            {/* Phone Button */}
            <a
              href="tel:+918886691008"
              className="bg-primary-500 hover:bg-primary-600 text-white font-semibold py-2 px-3 rounded transition-colors duration-200 text-center flex flex-col items-center justify-center gap-1 text-xs"
            >
              <Phone className="w-5 h-5 mb-1" />
              <span>+91 88866 91008</span>
            </a>

            {/* Email Button */}
            <a
              href="mailto:ticket2escape@gmail.com?subject=Travel%20Inquiry"
              className="bg-primary-600 hover:bg-primary-700 text-white font-semibold py-2 px-3 rounded transition-colors duration-200 text-center flex flex-col items-center justify-center gap-1 text-xs"
            >
              <Mail className="w-5 h-5 mb-1" />
              <span>ticket2escape@gmail.com</span>
            </a>

            {/* WhatsApp Button */}
            <a
              href="https://wa.me/918886691008?text=Hi%20Ticket2Escape,%20I%20would%20like%20to%20know%20more%20about%20your%20packages"
              target="_blank"
              rel="noopener noreferrer"
              className="bg-green-500 hover:bg-green-600 text-white font-semibold py-2 px-3 rounded transition-colors duration-200 text-center flex flex-col items-center justify-center gap-1 text-xs"
            >
              <MessageCircle className="w-5 h-5 mb-1" />
              <span>+91 88866 91008</span>
            </a>

            {/* Visit Us Button */}
            <a
              href="https://www.google.com/maps/search/Upperpally+Hyderabad"
              target="_blank"
              rel="noopener noreferrer"
              className="bg-blue-500 hover:bg-blue-600 text-white font-semibold py-2 px-3 rounded transition-colors duration-200 text-center flex flex-col items-center justify-center gap-1 text-xs"
            >
              <MapPin className="w-5 h-5 mb-1" />
              <span>Upperpally, Hyderabad</span>
            </a>
          </div>
        </div>

        {/* Social Media & Footer Links */}
        <div className="border-t border-slate-700 pt-8 mt-8">
          <div className="mb-6">
            <p className="text-slate-400 text-sm text-center mb-4">Follow Us On</p>
            <div className="flex justify-center gap-6 flex-wrap">
              {socialLinks.map((social) => {
                const SocialIcon = social.icon;
                return (
                  <a
                    key={social.name}
                    href={social.url}
                    target="_blank"
                    rel="noopener noreferrer"
                    className={`text-slate-400 transition-colors duration-200 ${social.color}`}
                    title={social.name}
                  >
                    <SocialIcon className="w-8 h-8" />
                  </a>
                );
              })}
            </div>
          </div>

          {/* Footer Links */}
          <div className="text-center">
            <div className="flex justify-center gap-6 flex-wrap">
              <a href="/terms" className="text-slate-400 hover:text-primary-400 transition-colors text-sm">
                Terms & Conditions
              </a>
              <span className="text-slate-600">•</span>
              <a href="/help" className="text-slate-400 hover:text-primary-400 transition-colors text-sm">
                Need Help?
              </a>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
