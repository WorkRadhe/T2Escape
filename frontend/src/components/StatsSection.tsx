'use client';

import { TrendingUp, Users, MapPin, Bookmark } from 'lucide-react';

export default function StatsSection() {
  const stats = [
    {
      number: '10+',
      label: 'Partners',
      description:
        'We provide a personalized travel experience at the right quality and price and most importantly, saving time and energy for your trip.',
      icon: Users,
    },
    {
      number: '100+',
      label: 'Experiences',
      description:
        'We have more than 100 of partners working with us, so that we can give best services and best deal to our customers for their trip.',
      icon: TrendingUp,
    },
    {
      number: '300+',
      label: 'Destinations',
      description:
        'We have more than 300 destinations for your vacation, so that you can save money going online and spending hours to find the best deal.',
      icon: MapPin,
    },
    {
      number: '5k+',
      label: 'Bookings',
      description:
        'We are proud that we have crossed more than 5000 bookings. Importantly all our customers happy with our service.',
      icon: Bookmark,
    },
  ];

  return (
    <section className="py-16 md:py-20 bg-gradient-to-b from-primary-50 to-white">
      <div className="max-w-6xl mx-auto px-4">
        {/* Header */}
        <div className="text-center mb-12">
          <p className="text-primary-500 font-semibold text-lg mb-2">Why choose Ticket2Escape?</p>
          <h2 className="text-3xl md:text-4xl font-bold text-gray-900 mb-2">
            With Our Experience We Will Serve You
          </h2>
          <div className="w-20 h-1 bg-primary-500 mx-auto mt-4"></div>
        </div>

        {/* Stats Grid */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-8">
          {stats.map((stat, index) => {
            const IconComponent = stat.icon;
            return (
              <div key={index} className="text-center">
                {/* Icon */}
                <div className="flex justify-center mb-4">
                  <div className="p-3 bg-primary-100 rounded-lg">
                    <IconComponent className="w-8 h-8 text-primary-600" />
                  </div>
                </div>

                {/* Number */}
                <p className="text-4xl md:text-5xl font-bold text-primary-500 mb-2">{stat.number}</p>

                {/* Label */}
                <h3 className="text-xl font-semibold text-gray-900 mb-3">{stat.label}</h3>

                {/* Description */}
                <p className="text-gray-600 text-sm leading-relaxed">{stat.description}</p>
              </div>
            );
          })}
        </div>
      </div>
    </section>
  );
}
