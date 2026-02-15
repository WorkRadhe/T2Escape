export default function ContactPage() {
  return (
    <div className="max-w-2xl mx-auto px-4 py-12">
      <h1 className="text-3xl font-bold mb-6">Contact Us</h1>
      <div className="space-y-6">
        <div>
          <h3 className="font-semibold text-gray-900">Call Us</h3>
          <a href="tel:+918886691008" className="text-primary-600 hover:underline">+91 88866 91008</a>
        </div>
        <div>
          <h3 className="font-semibold text-gray-900">Email</h3>
          <a href="mailto:ticket2escape@gmail.com" className="text-primary-600 hover:underline">ticket2escape@gmail.com</a>
        </div>
        <div>
          <h3 className="font-semibold text-gray-900">WhatsApp</h3>
          <a
            href="https://wa.me/918886691008"
            target="_blank"
            rel="noopener noreferrer"
            className="text-primary-600 hover:underline"
          >
            Chat on WhatsApp
          </a>
        </div>
      </div>
    </div>
  );
}
