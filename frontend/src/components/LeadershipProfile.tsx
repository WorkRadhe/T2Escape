'use client';

import Image from 'next/image';

export default function LeadershipProfile() {
  return (
    <section className="bg-primary-50">
      <div className="px-0">
        {/* Header */}
        <div className="text-center mb-8">
          <h3 className="text-2xl font-bold text-gray-900 mb-2">Leadership Team</h3>
          <p className="text-sm text-gray-600">Meet the visionaries behind Ticket2Escape</p>
          <div className="w-16 h-1 bg-primary-500 mx-auto mt-3"></div>
        </div>

        {/* Leadership Profiles */}
        <div className="space-y-6 mb-8">
          {/* Ratiranjan Shah */}
          <div className="flex flex-col md:flex-row gap-8 items-start">
            {/* Image - 40% smaller */}
            <div className="flex-shrink-0">
              <div className="relative w-40 h-40 rounded-lg overflow-hidden border-4 border-primary-500 shadow-lg">
                <Image
                  src="https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?w=400&h=400&fit=crop"
                  alt="Ratiranjan Shah - Managing Director"
                  fill
                  className="object-cover"
                />
              </div>
            </div>

            {/* Profile Info */}
            <div className="flex-1">
              <h3 className="text-2xl font-bold text-gray-900 mb-1">
                <a
                  href="https://linkedin.com/in/ratiranjan-shah"
                  target="_blank"
                  rel="noopener noreferrer"
                  className="hover:text-primary-600 transition-colors"
                >
                  Ratiranjan Shah
                </a>
              </h3>
              <p className="text-primary-600 font-semibold text-lg mb-4">Managing Director</p>

              <p className="text-gray-600 leading-relaxed">
                Passionate travel leader with deep tourism expertise, Ratiranjan Shah revolutionizes customer experiences at
                Ticket2Escape. His customer-centric vision and innovative packages have established a trusted partner for thousands
                of travelers.
              </p>
            </div>
          </div>

          {/* Upasana Singh */}
          <div className="flex flex-col md:flex-row gap-8 items-start">
            {/* Image - 40% smaller */}
            <div className="flex-shrink-0">
              <div className="relative w-40 h-40 rounded-lg overflow-hidden border-4 border-primary-500 shadow-lg">
                <Image
                  src="https://images.unsplash.com/photo-1438761681033-6461ffad8d80?w=400&h=400&fit=crop"
                  alt="Upasana Singh - Managing Partner"
                  fill
                  className="object-cover"
                />
              </div>
            </div>

            {/* Profile Info */}
            <div className="flex-1">
              <h3 className="text-2xl font-bold text-gray-900 mb-1">
                <a
                  href="https://linkedin.com/in/upasana-singh"
                  target="_blank"
                  rel="noopener noreferrer"
                  className="hover:text-primary-600 transition-colors"
                >
                  Upasana Singh
                </a>
              </h3>
              <p className="text-primary-600 font-semibold text-lg mb-4">Managing Partner</p>

              <p className="text-gray-600 leading-relaxed">
                A travel enthusiast with creative expertise, Upasana curates unique experiences at Ticket2Escape. Her dedication
                to personalized service and passion for exploration drive the mission to make travel accessible and unforgettable
                for everyone.
              </p>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
