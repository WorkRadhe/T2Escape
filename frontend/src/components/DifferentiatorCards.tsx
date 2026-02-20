'use client';

import { Lightbulb, Zap, CheckCircle, Heart } from 'lucide-react';

export default function DifferentiatorCards() {
  const differentiators = [
    {
      icon: Lightbulb,
      title: 'Expert Guidance',
      description:
        "We're there for you at every stage of travel planning. Our expertise and personalized service separate us from others in the industry.",
    },
    {
      icon: Heart,
      title: 'Personalized Service',
      description:
        'We understand that every traveler is unique. We tailor our services to match your preferences, budget, and travel style.',
    },
    {
      icon: CheckCircle,
      title: 'Hassle-Free Experience',
      description:
        'We handle all the details so you can relax. Enjoy a stress-free, seamless travel experience from booking to return.',
    },
    {
      icon: Zap,
      title: 'Value for Money',
      description:
        'Get the best deals without compromising on quality. We leverage our extensive partnerships to offer unbeatable prices.',
    },
  ];

  return (
    <section className="py-16 md:py-20 bg-white">
      <div className="max-w-6xl mx-auto px-4">
        {/* Header */}
        <div className="text-center mb-12">
          <h2 className="text-3xl md:text-4xl font-bold text-gray-900 mb-2">What Makes Us Different?</h2>
          <p className="text-gray-600 max-w-2xl mx-auto">
            As a highly independent and progressive travel company, we aim to create a difference in everything we do.
          </p>
          <div className="w-20 h-1 bg-primary-500 mx-auto mt-4"></div>
        </div>

        {/* Cards Grid */}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
          {differentiators.map((item, index) => {
            const IconComponent = item.icon;
            return (
              <div
                key={index}
                className="p-6 rounded-lg border border-primary-200 bg-white hover:shadow-lg transition-shadow duration-300"
              >
                {/* Icon */}
                <div className="mb-4">
                  <div className="inline-flex p-3 bg-primary-100 rounded-lg">
                    <IconComponent className="w-6 h-6 text-primary-600" />
                  </div>
                </div>

                {/* Title */}
                <h3 className="text-xl font-semibold text-gray-900 mb-3">{item.title}</h3>

                {/* Description */}
                <p className="text-gray-600 leading-relaxed">{item.description}</p>
              </div>
            );
          })}
        </div>
      </div>
    </section>
  );
}
