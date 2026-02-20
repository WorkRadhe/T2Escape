'use client';

import Image from 'next/image';
import { Globe, Users, Sparkles } from 'lucide-react';

export default function CultureSection() {
  const culture = [
    {
      icon: Globe,
      title: 'Global Mindset',
      description:
        'We embrace diverse perspectives and cultures, bringing the world closer to our customers through curated travel experiences.',
    },
    {
      icon: Users,
      title: 'Customer First',
      description:
        'Every decision we make is guided by our commitment to customer satisfaction and creating unforgettable travel memories.',
    },
    {
      icon: Sparkles,
      title: 'Passion for Excellence',
      description:
        'We pursue excellence in every aspect of our work, from customer service to destination curation and travel planning.',
    },
  ];

  return (
    <section className="py-16 md:py-20 bg-white">
      <div className="max-w-6xl mx-auto px-4">
        {/* Header */}
        <div className="text-center mb-12">
          <h2 className="text-3xl md:text-4xl font-bold text-gray-900 mb-2">Our Culture & Values</h2>
          <p className="text-gray-600">What drives us every single day</p>
          <div className="w-20 h-1 bg-primary-500 mx-auto mt-4"></div>
        </div>

        {/* Culture Values Grid */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-8 mb-16">
          {culture.map((item, index) => {
            const IconComponent = item.icon;
            return (
              <div key={index} className="text-center p-6">
                <div className="flex justify-center mb-4">
                  <div className="p-4 bg-primary-100 rounded-full">
                    <IconComponent className="w-8 h-8 text-primary-600" />
                  </div>
                </div>
                <h3 className="text-xl font-semibold text-gray-900 mb-3">{item.title}</h3>
                <p className="text-gray-600 leading-relaxed">{item.description}</p>
              </div>
            );
          })}
        </div>

        {/* Team Culture Image */}
        <div className="rounded-lg overflow-hidden shadow-lg">
          <div className="relative h-96">
            <Image
              src="https://images.unsplash.com/photo-1552664730-d307ca884978?w=1200&h=400&fit=crop"
              alt="Ticket2Escape Team Culture"
              fill
              className="object-cover"
            />
            {/* Overlay */}
            <div className="absolute inset-0 bg-gradient-to-r from-primary-600/40 to-primary-500/40 flex items-end">
              <div className="p-8 w-full">
                <h3 className="text-2xl md:text-3xl font-bold text-white mb-2">Unified by Purpose</h3>
                <p className="text-white/90">
                  Our diverse team comes together with one shared mission: making travel accessible, enjoyable, and transformative for everyone.
                </p>
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
