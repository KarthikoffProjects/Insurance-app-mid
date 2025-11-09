import jsPDF from "jspdf";

export function generateSimplePDF(formData, selectedPlan, amount, benefits,policyId) {
  const doc = new jsPDF();
  const now = new Date();
  const timestamp = now.toISOString().slice(0, 16).replace('T', '_').replace(':', '-');

  // Header
  doc.setFontSize(20);
  doc.setFont("helvetica", "bold");
  doc.text("Travel Insurance Policy Details", 20, 20);

  // Policy Information Section
  doc.setFontSize(12);
  doc.setFont("helvetica", "bolditalic");
  let y = 40;

  doc.text("Policy Information", 20, y);
  doc.setLineWidth(0.1);
  doc.line(20, y + 2, 190, y + 2); // underline
  y += 10;
  doc.text(`Policy Number: ${policyId}`, 20, y); y += 10;
  doc.text(`Policy Type: ${formData.policyType}`, 20, y); y += 10;
  doc.text(`Destination: ${formData.destination}`, 20, y); y += 10;
  doc.text(`Departure Date: ${formData.departureDate}`, 20, y); y += 10;
  doc.text(`Arrival Date: ${formData.arrivalDate}`, 20, y); y += 10;
  doc.text(`Plan Selected: ${selectedPlan}`, 20, y); y += 10;
  doc.text(`Policy Amount: Rs. ${amount}`, 20, y); y += 15;

  // Primary Contact Section
  if (formData.primaryContact) {
    doc.text("Primary Contact", 20, y);
    doc.setFontSize(12);
    doc.setFont("helvetica", "bolditalic");
    doc.line(20, y + 2, 190, y + 2); // underline
    y += 10;

    doc.text(`Name: ${formData.primaryContact.name}`, 20, y); y += 10;
    doc.text(`Email: ${formData.primaryContact.email}`, 20, y); y += 10;
    doc.text(`Phone: ${formData.primaryContact.phone}`, 20, y); y += 15;
  }
  
  // //travelersdata
  // if (formData.travelers) {
  //   doc.text("Travellers", 20, y);
  //   doc.setFontSize(12);
  //   doc.setFont("helvetica", "bolditalic");
  //   doc.line(20, y + 2, 190, y + 2); // underline
  //   y += 10;

  //   doc.text(`Name: ${formData.travelers.name}`, 20, y); y += 10;
  //   doc.text(`Relation: ${formData.travelers.relation}`, 20, y); y += 10;
  //   doc.text(`PassportNo: ${formData.travelers.passport}`, 20, y); y += 15;
  // }

  // Benefits Section
  doc.text("Benefits Coverage", 20, y);
  doc.setFontSize(12);
  doc.setFont("helvetica", "bolditalic");
  doc.line(20, y + 2, 190, y + 2); // underline
  y += 10;

  const benefitsArray = benefits.split(',').map(b => b.trim());
  benefitsArray.forEach((benefit, index) => {
    doc.text(`• ${benefit}`, 25, y);
    y += 8;
  });

  // Set footer font and style
    doc.setFontSize(10);
    doc.setFont("helvetica", "italic");
    doc.setTextColor(100); // subtle gray color

  // Get page width to center the text
    const pageWidth = doc.internal.pageSize.getWidth();
    const footerText = "Thank you for choosing us!";
    const textWidth = doc.getTextWidth(footerText);
    const x = (pageWidth - textWidth) / 2;

  // Position it near bottom of page (A4 is ~297mm tall, so around 280 is good)
    doc.text(footerText, x, 280);

  doc.save(`Travel_Insurance_Policy_${timestamp}.pdf`);
}
