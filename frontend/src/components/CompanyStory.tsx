'use client';

export default function CompanyStory() {
  return (
    <section className="bg-white">
      <div className="max-w-4xl mx-auto px-4">
        {/* Mission Section */}
        <div className="mb-12">
          <h2 className="text-3xl md:text-4xl font-bold text-gray-900 mb-6 pb-4 border-b-2 border-primary-500 inline-block">
            Our Story
          </h2>
          <p className="text-gray-600 text-lg leading-relaxed mb-6">
            <span className="font-semibold text-gray-900">Ticket 2 Escape</span> (Unit of{' '}
            <span className="font-semibold text-gray-900">Jaya Jayanti Holidays and Events Private Limited</span>) is a travel
            company with a mission to provide exceptional travel experiences to our customers. We are committed to ensuring
            you get a hassle-free, relaxed travel experience with outstanding value for money.
          </p>
          <p className="text-gray-600 text-lg leading-relaxed">
            Our packages are unique and greatly cherished by our customers. As a highly independent and progressive travel
            company, we aim to create a difference in everything we do—one journey at a time.
          </p>
        </div>

        {/* Unique Packages Section */}
        <div className="mb-12">
          <h3 className="text-2xl font-bold text-gray-900 mb-4">Our Unique Packages</h3>
          <p className="text-gray-600 text-lg leading-relaxed">
            We understand that every traveler is different, and we pride ourselves on crafting experiences that cater to
            individual preferences and budgets. Our carefully curated packages offer the perfect blend of adventure, comfort,
            and authentic experiences tailored just for you.
          </p>
        </div>

        {/* Vision Section */}
        <div className="mb-12">
          <h3 className="text-2xl font-bold text-gray-900 mb-4">Our Vision</h3>
          <p className="text-gray-600 text-lg leading-relaxed">
            We believe that travel is more than just a vacation—it's an opportunity to discover yourself, connect with others,
            and create memories that last a lifetime. Our vision is to be the most trusted travel partner in India, known for
            exceptional service, innovative packages, and unwavering commitment to customer satisfaction.
          </p>
        </div>
      </div>
    </section>
  );
}
