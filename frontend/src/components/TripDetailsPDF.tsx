'use client';

import jsPDF from 'jspdf';
import html2canvas from 'html2canvas';

interface TripConfig {
  pax: number;
  category: string;
  rooms: number;
  nights: number;
  extraBeds: number;
  childrenNoBed: number;
  includeTransport: boolean;
}

interface TripData {
  tour?: {
    id: string;
    name: string;
    description: string;
    nights: number;
  };
  destination?: {
    name: string;
  };
  breakdown: {
    accommodation: string;
    transport: string;
    total: string;
    per_person: string;
  };
  shared_by?: string;
  shared_at?: string;
}

export async function generateTripPDF(trip: TripData, config: TripConfig, userName: string) {
  const element = document.createElement('div');
  element.id = 'pdf-content';
  element.style.width = '210mm';
  element.style.padding = '20px';
  element.style.backgroundColor = 'white';
  element.style.fontFamily = 'Arial, sans-serif';
  element.innerHTML = getPDFHTML(trip, config, userName);

  document.body.appendChild(element);

  try {
    const canvas = await html2canvas(element, {
      scale: 2,
      backgroundColor: '#ffffff',
    });

    const imgData = canvas.toDataURL('image/png');
    const pdf = new jsPDF({
      orientation: 'portrait',
      unit: 'mm',
      format: 'a4',
    });

    const imgWidth = 210;
    const imgHeight = (canvas.height * imgWidth) / canvas.width;
    let heightLeft = imgHeight;
    let position = 0;

    pdf.addImage(imgData, 'PNG', 0, position, imgWidth, imgHeight);
    heightLeft -= pdf.internal.pageSize.getHeight();

    while (heightLeft >= 0) {
      position = heightLeft - imgHeight;
      pdf.addPage();
      pdf.addImage(imgData, 'PNG', 0, position, imgWidth, imgHeight);
      heightLeft -= pdf.internal.pageSize.getHeight();
    }

    pdf.save(`${trip.tour?.name || 'trip-itinerary'}.pdf`);
  } finally {
    document.body.removeChild(element);
  }
}

function getPDFHTML(trip: TripData, config: TripConfig, userName: string): string {
  const today = new Date().toLocaleDateString('en-IN', {
    year: 'numeric',
    month: 'long',
    day: 'numeric',
  });

  return `
    <div style="font-family: Arial, sans-serif; color: #333;">
      <!-- Header -->
      <div style="text-align: center; border-bottom: 3px solid #f43f5e; padding-bottom: 15px; margin-bottom: 20px;">
        <h1 style="margin: 0; color: #f43f5e; font-size: 28px;">TICKET2ESCAPE</h1>
        <p style="margin: 5px 0 0 0; color: #666; font-size: 12px;">Your Trusted Travel Partner</p>
        <p style="margin: 3px 0 0 0; color: #999; font-size: 11px;">Your Journey, Our Passion</p>
      </div>

      <!-- Title -->
      <div style="margin-bottom: 20px;">
        <h2 style="margin: 0 0 5px 0; color: #1e293b; font-size: 18px;">TRIP ITINERARY</h2>
        <p style="margin: 0; color: #666; font-size: 13px;">${today}</p>
      </div>

      <!-- Trip Overview -->
      <table style="width: 100%; margin-bottom: 20px; border-collapse: collapse;">
        <tr style="background-color: #f1f5f9; border-bottom: 2px solid #e2e8f0;">
          <td style="padding: 12px; width: 25%; border-right: 1px solid #e2e8f0; font-weight: bold; color: #1e293b;">Tour Name</td>
          <td style="padding: 12px; color: #475569;">${trip.tour?.name || 'Custom Trip'}</td>
        </tr>
        <tr style="border-bottom: 1px solid #e2e8f0;">
          <td style="padding: 12px; border-right: 1px solid #e2e8f0; font-weight: bold; color: #1e293b;">Destination</td>
          <td style="padding: 12px; color: #475569;">${trip.destination?.name || 'N/A'}</td>
        </tr>
        <tr style="background-color: #f1f5f9; border-bottom: 1px solid #e2e8f0;">
          <td style="padding: 12px; border-right: 1px solid #e2e8f0; font-weight: bold; color: #1e293b;">Duration</td>
          <td style="padding: 12px; color: #475569;">${config.nights} Nights, ${config.nights + 1} Days</td>
        </tr>
        <tr style="border-bottom: 1px solid #e2e8f0;">
          <td style="padding: 12px; border-right: 1px solid #e2e8f0; font-weight: bold; color: #1e293b;">Room Category</td>
          <td style="padding: 12px; color: #475569;">${config.category}</td>
        </tr>
      </table>

      <!-- Participants Information -->
      <div style="margin-bottom: 20px; background-color: #fef2f2; padding: 15px; border-radius: 5px; border-left: 4px solid #f43f5e;">
        <h3 style="margin: 0 0 10px 0; color: #1e293b; font-size: 14px; font-weight: bold;">PARTICIPANT INFORMATION</h3>
        <table style="width: 100%; border-collapse: collapse; font-size: 12px;">
          <tr>
            <td style="padding: 6px 0; width: 50%;"><strong>Number of Travelers:</strong> ${config.pax}</td>
            <td style="padding: 6px 0; width: 50%;"><strong>Number of Rooms:</strong> ${config.rooms}</td>
          </tr>
          <tr>
            <td style="padding: 6px 0;"><strong>Extra Beds:</strong> ${config.extraBeds}</td>
            <td style="padding: 6px 0;"><strong>Children (No Bed):</strong> ${config.childrenNoBed}</td>
          </tr>
          <tr>
            <td style="padding: 6px 0;" colspan="2"><strong>Transport Included:</strong> ${config.includeTransport ? 'Yes' : 'No'}</td>
          </tr>
        </table>
      </div>

      <!-- Cost Breakdown -->
      <div style="margin-bottom: 20px;">
        <h3 style="margin: 0 0 15px 0; color: #1e293b; font-size: 14px; font-weight: bold; border-bottom: 2px solid #f43f5e; padding-bottom: 8px;">COST BREAKDOWN</h3>
        
        <table style="width: 100%; border-collapse: collapse; margin-bottom: 15px;">
          <tr style="background-color: #f1f5f9; border-bottom: 2px solid #e2e8f0;">
            <td style="padding: 10px 15px; font-weight: bold; color: #1e293b; text-align: left;">Description</td>
            <td style="padding: 10px 15px; font-weight: bold; color: #1e293b; text-align: right; width: 30%;">Amount</td>
          </tr>
          <tr style="border-bottom: 1px solid #e2e8f0;">
            <td style="padding: 10px 15px; color: #475569;">Accommodation (${config.category})</td>
            <td style="padding: 10px 15px; color: #475569; text-align: right;">${trip.breakdown.accommodation}</td>
          </tr>
          ${config.includeTransport ? `
          <tr style="border-bottom: 1px solid #e2e8f0; background-color: #f9fafb;">
            <td style="padding: 10px 15px; color: #475569;">Transportation</td>
            <td style="padding: 10px 15px; color: #475569; text-align: right;">${trip.breakdown.transport}</td>
          </tr>
          ` : ''}
          <tr style="background-color: #f0f9ff; border-top: 2px solid #f43f5e; border-bottom: 2px solid #f43f5e;">
            <td style="padding: 12px 15px; font-weight: bold; color: #1e293b; font-size: 14px;">TOTAL AMOUNT</td>
            <td style="padding: 12px 15px; font-weight: bold; color: #f43f5e; text-align: right; font-size: 16px;">${trip.breakdown.total}</td>
          </tr>
          <tr style="background-color: #f9fafb;">
            <td style="padding: 10px 15px; font-weight: bold; color: #1e293b;">Per Person Cost</td>
            <td style="padding: 10px 15px; font-weight: bold; color: #475569; text-align: right;">${trip.breakdown.per_person} (${config.pax} travelers)</td>
          </tr>
        </table>
      </div>

      <!-- Inclusions -->
      <div style="margin-bottom: 20px;">
        <h3 style="margin: 0 0 12px 0; color: #1e293b; font-size: 14px; font-weight: bold; border-bottom: 2px solid #f43f5e; padding-bottom: 8px;">INCLUSIONS</h3>
        <ul style="margin: 0; padding-left: 20px; color: #475569; font-size: 12px;">
          <li style="margin-bottom: 6px;">Accommodation in ${config.category} category hotels</li>
          <li style="margin-bottom: 6px;">Daily breakfast (as per itinerary)</li>
          ${config.includeTransport ? '<li style="margin-bottom: 6px;">Transportation (as specified)</li>' : ''}
          <li style="margin-bottom: 6px;">Welcome & departure arrangements</li>
          <li style="margin-bottom: 6px;">24/7 customer support</li>
          <li>All applicable taxes and service charges</li>
        </ul>
      </div>

      <!-- Exclusions -->
      <div style="margin-bottom: 20px;">
        <h3 style="margin: 0 0 12px 0; color: #1e293b; font-size: 14px; font-weight: bold; border-bottom: 2px solid #f43f5e; padding-bottom: 8px;">EXCLUSIONS</h3>
        <ul style="margin: 0; padding-left: 20px; color: #475569; font-size: 12px;">
          <li style="margin-bottom: 6px;">International/Domestic flights (unless specified)</li>
          <li style="margin-bottom: 6px;">Personal expenses (shopping, tips, etc.)</li>
          <li style="margin-bottom: 6px;">Travel insurance</li>
          <li style="margin-bottom: 6px;">Meals not mentioned in itinerary</li>
          <li style="margin-bottom: 6px;">Optional activities and sightseeing tours</li>
          <li>Any other items not listed in inclusions</li>
        </ul>
      </div>

      <!-- Terms & Conditions -->
      <div style="margin-bottom: 20px; background-color: #f1f5f9; padding: 15px; border-radius: 5px; font-size: 11px; color: #475569;">
        <h4 style="margin: 0 0 10px 0; color: #1e293b;">IMPORTANT NOTES:</h4>
        <ul style="margin: 0; padding-left: 20px;">
          <li style="margin-bottom: 4px;">Rates are subject to availability and may change without notice</li>
          <li style="margin-bottom: 4px;">Cancellation policy applies as per company terms</li>
          <li style="margin-bottom: 4px;">Passport validity should be at least 6 months from travel date</li>
          <li style="margin-bottom: 4px;">This is a quotation and not a confirmed booking</li>
          <li>For booking and further details, contact us immediately</li>
        </ul>
      </div>

      <!-- Footer -->
      <div style="border-top: 2px solid #e2e8f0; padding-top: 15px; margin-top: 20px; text-align: center; font-size: 11px; color: #666;">
        <p style="margin: 0 0 10px 0; font-weight: bold;">TICKET2ESCAPE</p>
        <p style="margin: 0 0 5px 0;">Unit of Jaya Jayanti Holidays and Events Private Limited</p>
        <p style="margin: 0 0 5px 0;">📧 Email: ticket2escape@gmail.com | 📞 Phone: +91 88866 91008</p>
        <p style="margin: 0 0 5px 0;">🌐 www.ticket2escape.in</p>
        <p style="margin: 10px 0 0 0; color: #999; font-size: 10px;">
          Generated by: ${userName} | Generated on: ${today}<br/>
          This is an automated itinerary. For confirmation, please contact our office.
        </p>
      </div>
    </div>
  `;
}
