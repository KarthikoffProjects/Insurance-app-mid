import jsPDF from "jspdf";
import "jspdf-autotable";

export const generateMotorPolicyPDF = (policyData,policy) => {
  const doc = new jsPDF();

  // Title
  doc.setFontSize(18);
  doc.text("Motor Insurance Policy", 70, 20);

  // Basic Info
  doc.setFontSize(12);
  doc.text(`Policy ID: ${policyData.policyId}`, 20, 30);
  doc.text(`Policy Holder: ${policyData.ownername}`, 20, 40);
  doc.text(`Email: ${policyData.email}`, 20, 50);
  doc.text(`Phone: ${policyData.phone}`, 20, 60);
  doc.text(`Vehicle Number: ${policyData.vehicle_number}`, 20, 70);
  doc.text(`Brand: ${policyData.brand}`, 20, 80);
  doc.text(`Model: ${policyData.model}`, 20, 90);
  doc.text(`Fuel Type: ${policyData.fuel_type}`, 20, 100);
  doc.text(`Registration Date: ${policyData.registration_date}`, 20, 110);

  // Plan and Amount
  doc.text(`Selected Plan: ${policyData.plan_selected}`, 20, 130);
  doc.text(`Benefits: ${policyData.benefits}`, 20, 140);
  doc.text(`Amount Paid: ₹${policyData.amount}`, 20, 150);

  // Footer
  doc.setFontSize(10);
  doc.text("Thank you for choosing our service!", 60, 280);

  // Save the PDF
  doc.save(`Motor_Insurance_${policyData.vehicle_number}.pdf`);
};
