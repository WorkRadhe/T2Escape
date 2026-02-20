import AboutHero from '@/components/AboutHero';
import CompanyStory from '@/components/CompanyStory';
import StatsSection from '@/components/StatsSection';
import LeadershipProfile from '@/components/LeadershipProfile';
import CultureSection from '@/components/CultureSection';

export const metadata = {
  title: 'About Ticket2Escape - Your Trusted Travel Partner',
  description:
    'Learn about Ticket2Escape, a unit of Jaya Jayanti Holidays and Events Private Limited. Discover our mission, values, and commitment to exceptional travel experiences.',
  keywords: 'about ticket2escape, travel company, holidays, tourism',
};

export default function AboutPage() {
  return (
    <div>
      <AboutHero />
      
      {/* Three-Column Layout */}
      <section className="py-12 md:py-16 bg-slate-50">
        <div className="max-w-full mx-auto px-6 lg:px-8">
          <div className="grid grid-cols-1 lg:grid-cols-3 gap-8 lg:gap-12">
            {/* Left Column: Leadership */}
            <div className="flex flex-col justify-start">
              <LeadershipProfile />
              {/* Expert Guidance Card Below Leadership */}
              <div className="p-6 mt-6 rounded-lg bg-white border border-primary-100 hover:shadow-md transition-shadow">
                <div className="inline-flex p-3 bg-primary-100 rounded-lg mb-4">
                  <svg className="w-7 h-7 text-primary-600" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9.663 17h4.673M12 3v1m6.364 1.636l-.707.707M21 12a9 9 0 11-18 0 9 9 0 0118 0z" /></svg>
                </div>
                <h4 className="font-bold text-lg text-slate-900 mb-3">Expert Guidance When You Need It</h4>
                <p className="text-base text-slate-600 leading-relaxed">We are aware that you have plenty of travel information right at your fingertips. However, it’s our expertise and personalized service that truly sets us apart from the competition. Sometimes you may know exactly where you want to go and what you want to do. Other times, you may need an expert to guide you through the planning process. No matter what stage of travel planning you’re in, we’re here for you, ready to turn your travel dreams into reality.</p>
              </div>
            </div>

            {/* Center Column: Company Story */}
            <div className="flex flex-col justify-start">
              <CompanyStory />
            </div>

            {/* Right Column: Differentiators */}
            <div className="flex flex-col justify-start">
              <h3 className="text-2xl font-bold text-slate-900 mb-3">What Makes Us Different?</h3>
              <div className="w-16 h-1 bg-primary-500 mb-6"></div>
              <p className="text-sm text-slate-600 mb-8">As a highly independent and progressive travel company, we aim to create a difference in everything we do.</p>
              <div className="space-y-4">
                {/* Personalized Service */}
                <div className="p-5 rounded-lg bg-white border border-primary-100 hover:shadow-md transition-shadow">
                  <div className="inline-flex p-2.5 bg-primary-100 rounded-lg mb-3">
                    <svg className="w-6 h-6 text-primary-600" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4.318 6.318a4.5 4.5 0 000 6.364L12 20.364l7.682-7.682a4.5 4.5 0 00-6.364-6.364L12 7.636l-1.318-1.318a4.5 4.5 0 00-6.364 0z" /></svg>
                  </div>
                  <h4 className="font-bold text-base text-slate-900 mb-2">Personalized Service</h4>
                  <p className="text-sm text-slate-600 leading-relaxed">We understand that every traveler is unique. We tailor our services to match your preferences, budget, and travel style.</p>
                </div>
                
                {/* Hassle-Free */}
                <div className="p-5 rounded-lg bg-white border border-primary-100 hover:shadow-md transition-shadow">
                  <div className="inline-flex p-2.5 bg-primary-100 rounded-lg mb-3">
                    <svg className="w-6 h-6 text-primary-600" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 12l2 2 4-4m6 2a9 9 0 11-18 0 9 9 0 0118 0z" /></svg>
                  </div>
                  <h4 className="font-bold text-base text-slate-900 mb-2">Hassle-Free Experience</h4>
                  <p className="text-sm text-slate-600 leading-relaxed">We handle all the details so you can relax. Enjoy a stress-free, seamless travel experience from booking to return.</p>
                </div>
                
                {/* Value for Money */}
                <div className="p-5 rounded-lg bg-white border border-primary-100 hover:shadow-md transition-shadow">
                  <div className="inline-flex p-2.5 bg-primary-100 rounded-lg mb-3">
                    <svg className="w-6 h-6 text-primary-600" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M13 10V3L4 14h7v7l9-11h-7z" /></svg>
                  </div>
                  <h4 className="font-bold text-base text-slate-900 mb-2">Value for Money</h4>
                  <p className="text-sm text-slate-600 leading-relaxed">Get the best deals without compromising on quality. We leverage our extensive partnerships to offer unbeatable prices.</p>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>
      
      <StatsSection />
      <CultureSection />
    </div>
  );
}
